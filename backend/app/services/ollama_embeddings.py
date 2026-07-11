from collections.abc import Sequence

import httpx

from app.core.config import settings


class OllamaEmbeddingError(RuntimeError):
    """Raised when Ollama cannot generate embeddings."""


def create_embeddings(texts: Sequence[str]) -> list[list[float]]:
    clean_texts = [text.strip() for text in texts if text and text.strip()]

    if not clean_texts:
        return []

    try:
        response = httpx.post(
            f"{settings.ollama_base_url}/api/embed",
            json={
                "model": settings.ollama_embedding_model,
                "input": clean_texts,
                "truncate": True,
            },
            timeout=120,
        )
        response.raise_for_status()
    except httpx.HTTPError as exc:
        raise OllamaEmbeddingError(
            "Ollama embedding request failed. Confirm that Ollama is running "
            f"and that '{settings.ollama_embedding_model}' is installed."
        ) from exc

    payload = response.json()
    embeddings = payload.get("embeddings")

    if not isinstance(embeddings, list) or len(embeddings) != len(clean_texts):
        raise OllamaEmbeddingError("Ollama returned an invalid embedding response.")

    return embeddings


def create_embedding(text: str) -> list[float]:
    embeddings = create_embeddings([text])

    if not embeddings:
        raise OllamaEmbeddingError("The input text did not produce an embedding.")

    return embeddings[0]
