from pathlib import Path
from uuid import UUID

from sqlalchemy import delete
from sqlalchemy.orm import Session

from app.models import DocumentChunk, KnowledgeSource
from app.services.document_loader import (
    DocumentLoadError,
    load_local_document,
    load_website,
)
from app.services.ollama_embeddings import (
    OllamaEmbeddingError,
    create_embeddings,
)
from app.services.text_chunker import split_pages


class IngestionError(RuntimeError):
    """Raised when source ingestion cannot be completed."""


def _replace_chunks(
    db: Session,
    source: KnowledgeSource,
    prepared_chunks,
) -> KnowledgeSource:
    if not prepared_chunks:
        raise IngestionError("The source did not produce any usable text chunks.")

    texts = [chunk.content for chunk in prepared_chunks]

    try:
        embeddings = create_embeddings(texts)
    except OllamaEmbeddingError as exc:
        raise IngestionError(str(exc)) from exc

    db.execute(
        delete(DocumentChunk).where(DocumentChunk.source_id == source.id)
    )

    for index, (chunk, embedding) in enumerate(
        zip(prepared_chunks, embeddings, strict=True)
    ):
        if len(embedding) != 768:
            raise IngestionError(
                "The embedding dimension does not match Vector(768). "
                f"Received {len(embedding)} dimensions."
            )

        db.add(
            DocumentChunk(
                source_id=source.id,
                chunk_index=index,
                content=chunk.content,
                page_number=chunk.page_number,
                section_title=chunk.section_title,
                metadata_json=chunk.metadata,
                embedding=embedding,
            )
        )

    source.chunk_count = len(prepared_chunks)
    source.status = "ready"
    db.add(source)
    db.commit()
    db.refresh(source)
    return source


def ingest_file_source(
    db: Session,
    source: KnowledgeSource,
    saved_path: Path,
) -> KnowledgeSource:
    try:
        pages = load_local_document(saved_path)
        prepared_chunks = split_pages(pages)
        return _replace_chunks(db, source, prepared_chunks)
    except (DocumentLoadError, IngestionError) as exc:
        db.rollback()
        source.status = "failed"
        source.metadata_json = {
            **(source.metadata_json or {}),
            "error": str(exc),
        }
        db.add(source)
        db.commit()
        raise IngestionError(str(exc)) from exc


def ingest_website_source(
    db: Session,
    source: KnowledgeSource,
    url: str,
) -> KnowledgeSource:
    try:
        detected_title, pages = load_website(url)
        if not source.name:
            source.name = detected_title
        prepared_chunks = split_pages(pages)
        return _replace_chunks(db, source, prepared_chunks)
    except (DocumentLoadError, IngestionError) as exc:
        db.rollback()
        source.status = "failed"
        source.metadata_json = {
            **(source.metadata_json or {}),
            "error": str(exc),
        }
        db.add(source)
        db.commit()
        raise IngestionError(str(exc)) from exc


def reindex_source(db: Session, source_id: UUID) -> KnowledgeSource:
    source = db.get(KnowledgeSource, source_id)

    if source is None:
        raise IngestionError("Knowledge source not found.")

    if source.source_type == "website" and source.source_uri:
        return ingest_website_source(db, source, source.source_uri)

    if source.source_uri:
        return ingest_file_source(db, source, Path(source.source_uri))

    raise IngestionError("The source has no valid location for re-indexing.")
