from dataclasses import dataclass
from statistics import mean

from sqlalchemy.orm import Session

from app.services.retrieval import SearchMatch, retrieve_relevant_chunks


@dataclass(slots=True)
class RankedMatch:
    match: SearchMatch
    rank: int
    score: float
    label: str


def _norm(text: str) -> str:
    return " ".join(text.lower().split())


def _overlap(query: str, content: str) -> float:
    query_words = {
        word
        for word in _norm(query).split()
        if len(word) > 2
    }
    content_words = set(_norm(content).split())

    return (
        len(query_words & content_words) / len(query_words)
        if query_words
        else 0.0
    )


def rank_retrieval_results(
    db: Session,
    query: str,
    top_k: int = 5,
) -> list[RankedMatch]:
    raw = retrieve_relevant_chunks(
        db,
        query,
        top_k=max(10, top_k * 3),
    )

    seen: set[str] = set()
    rescored: list[tuple[SearchMatch, float]] = []

    for match in raw:
        fingerprint = _norm(match.content)[:360]

        if fingerprint in seen:
            continue

        seen.add(fingerprint)

        semantic = max(0.0, min(1.0, float(match.similarity)))
        lexical = _overlap(query, match.content)

        score = min(
            1.0,
            semantic * 0.78 + lexical * 0.22,
        )
        rescored.append((match, score))

    rescored.sort(key=lambda item: item[1], reverse=True)

    labels = ["Primary", "Secondary"]

    return [
        RankedMatch(
            match=match,
            rank=index + 1,
            score=round(score, 4),
            label=labels[index] if index < 2 else "Reference",
        )
        for index, (match, score) in enumerate(rescored[:top_k])
    ]


def calculate_confidence(ranked: list[RankedMatch]) -> dict:
    """
    Estimate retrieval support, not guaranteed factual correctness.

    Signals:
    - strongest evidence
    - top-three evidence average
    - agreement among top evidence
    - number of supporting sources
    - number of useful chunks
    """
    if not ranked:
        return {
            "score": 0.0,
            "label": "Low",
            "reason": (
                "No sufficiently relevant technical knowledge was retrieved."
            ),
        }

    scores = [item.score for item in ranked]
    top_score = scores[0]
    top_three = scores[:3]
    top_three_average = mean(top_three)

    unique_sources = len(
        {str(item.match.source_id) for item in ranked}
    )
    useful_chunks = sum(score >= 0.48 for score in scores)

    spread = max(top_three) - min(top_three)
    agreement = max(0.0, 1.0 - spread)

    # Local embedding similarities are commonly moderate even for strong
    # semantic matches. Calibrate their useful 0.34-0.77 range without
    # cosmetically forcing every answer above 90%.
    retrieval_support = max(
        0.0,
        min(1.0, (top_three_average - 0.34) / 0.43),
    )
    top_support = max(
        0.0,
        min(1.0, (top_score - 0.35) / 0.42),
    )
    source_support = min(unique_sources, 3) / 3
    chunk_support = min(useful_chunks, 5) / 5

    calibrated = (
        retrieval_support * 0.46
        + top_support * 0.22
        + agreement * 0.12
        + source_support * 0.12
        + chunk_support * 0.08
    )

    score = round(max(0.0, min(0.97, calibrated)), 4)

    if score >= 0.82:
        label = "High"
    elif score >= 0.62:
        label = "Medium"
    else:
        label = "Low"

    reason = (
        f"{len(ranked)} ranked chunks from {unique_sources} source"
        f"{'' if unique_sources == 1 else 's'}; "
        f"top match {round(top_score * 100)}%, "
        f"top-three average {round(top_three_average * 100)}%, "
        f"evidence agreement {round(agreement * 100)}%. "
        "The score measures retrieval support, not guaranteed correctness."
    )

    return {
        "score": score,
        "label": label,
        "reason": reason,
    }
