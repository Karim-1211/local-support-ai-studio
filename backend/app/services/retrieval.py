from dataclasses import dataclass

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models import DocumentChunk, KnowledgeSource
from app.services.ollama_embeddings import create_embedding


@dataclass(slots=True)
class SearchMatch:
    chunk_id: object
    source_id: object
    source_name: str
    source_type: str
    content: str
    page_number: int | None
    section_title: str | None
    similarity: float


def retrieve_relevant_chunks(
    db: Session,
    query: str,
    top_k: int | None = None,
) -> list[SearchMatch]:
    query_embedding = create_embedding(query)
    limit = top_k or settings.retrieval_top_k

    distance = DocumentChunk.embedding.cosine_distance(query_embedding)

    statement = (
        select(
            DocumentChunk,
            KnowledgeSource,
            distance.label("distance"),
        )
        .join(
            KnowledgeSource,
            KnowledgeSource.id == DocumentChunk.source_id,
        )
        .where(
            KnowledgeSource.is_enabled.is_(True),
            KnowledgeSource.status == "ready",
            DocumentChunk.embedding.is_not(None),
        )
        .order_by(distance)
        .limit(limit)
    )

    rows = db.execute(statement).all()
    matches: list[SearchMatch] = []

    for chunk, source, cosine_distance in rows:
        similarity = max(0.0, min(1.0, 1.0 - float(cosine_distance)))

        if similarity < settings.min_similarity_score:
            continue

        matches.append(
            SearchMatch(
                chunk_id=chunk.id,
                source_id=source.id,
                source_name=source.name,
                source_type=source.source_type,
                content=chunk.content,
                page_number=chunk.page_number,
                section_title=chunk.section_title,
                similarity=round(similarity, 4),
            )
        )

    return matches
