from app.api.deps import get_current_user
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.source import (
    RetrievalRequest,
    RetrievalResponse,
    RetrievedChunk,
)
from app.services.ollama_embeddings import OllamaEmbeddingError
from app.services.retrieval import retrieve_relevant_chunks

router = APIRouter(prefix="/retrieval", tags=["RAG Retrieval"], dependencies=[Depends(get_current_user)])


@router.post("/search", response_model=RetrievalResponse)
def search_knowledge(
    payload: RetrievalRequest,
    db: Session = Depends(get_db),
):
    try:
        matches = retrieve_relevant_chunks(
            db,
            payload.query,
            payload.top_k,
        )
    except OllamaEmbeddingError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    return RetrievalResponse(
        query=payload.query,
        matches=[
            RetrievedChunk(
                chunk_id=match.chunk_id,
                source_id=match.source_id,
                source_name=match.source_name,
                source_type=match.source_type,
                content=match.content,
                page_number=match.page_number,
                section_title=match.section_title,
                similarity=match.similarity,
            )
            for match in matches
        ],
    )
