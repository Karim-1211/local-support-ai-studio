import httpx
from fastapi import APIRouter
from sqlalchemy import text

from app.core.config import settings
from app.database.session import engine

router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check() -> dict:
    database_status = "unavailable"
    ollama_status = "unavailable"

    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        database_status = "available"
    except Exception:
        database_status = "unavailable"

    try:
        response = httpx.get(
            f"{settings.ollama_base_url}/api/tags",
            timeout=3,
        )
        if response.status_code == 200:
            ollama_status = "available"
    except httpx.HTTPError:
        ollama_status = "unavailable"

    overall_status = (
        "ok"
        if database_status == "available"
        and ollama_status == "available"
        else "degraded"
    )

    return {
        "status": overall_status,
        "service": settings.app_name,
        "database": database_status,
        "ollama": ollama_status,
        "chat_model": settings.ollama_chat_model,
        "embedding_model": settings.ollama_embedding_model,
    }
