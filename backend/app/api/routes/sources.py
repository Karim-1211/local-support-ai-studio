from app.api.deps import get_current_user
from pathlib import Path
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import PROJECT_ROOT, settings
from app.database.session import get_db
from app.models import KnowledgeSource
from app.schemas.source import (
    SourceResponse,
    SourceToggleRequest,
    WebsiteSourceCreate,
)
from app.services.ingestion import (
    IngestionError,
    ingest_file_source,
    ingest_website_source,
    reindex_source,
)

router = APIRouter(prefix="/sources", tags=["Knowledge Sources"], dependencies=[Depends(get_current_user)])

UPLOAD_DIR = PROJECT_ROOT / "knowledge_base" / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def _allowed_extensions() -> set[str]:
    return {
        f".{item.strip().lower().lstrip('.')}"
        for item in settings.allowed_file_types.split(",")
        if item.strip()
    }


@router.get("", response_model=list[SourceResponse])
def list_sources(db: Session = Depends(get_db)):
    statement = select(KnowledgeSource).order_by(
        KnowledgeSource.created_at.desc()
    )
    return list(db.scalars(statement).all())


@router.post(
    "/upload",
    response_model=SourceResponse,
    status_code=status.HTTP_201_CREATED,
)
def upload_source(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    filename = Path(file.filename or "upload").name
    extension = Path(filename).suffix.lower()

    if extension not in _allowed_extensions():
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported file type: {extension or 'unknown'}",
        )

    duplicate = db.scalar(
        select(KnowledgeSource).where(
            func.lower(KnowledgeSource.original_filename) == filename.lower(),
            KnowledgeSource.status.in_(["ready", "processing"]),
        )
    )

    if duplicate is not None:
        raise HTTPException(
            status_code=409,
            detail=(
                "This file has already been indexed. Delete the existing "
                "source or use Re-index instead."
            ),
        )

    unique_name = f"{uuid4().hex}{extension}"
    saved_path = UPLOAD_DIR / unique_name
    maximum_bytes = settings.max_upload_mb * 1024 * 1024

    try:
        with saved_path.open("wb") as destination:
            copied = 0

            while chunk := file.file.read(1024 * 1024):
                copied += len(chunk)

                if copied > maximum_bytes:
                    raise HTTPException(
                        status_code=413,
                        detail=(
                            f"File exceeds the {settings.max_upload_mb} MB limit."
                        ),
                    )

                destination.write(chunk)
    except HTTPException:
        saved_path.unlink(missing_ok=True)
        raise
    except OSError as exc:
        saved_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=500,
            detail="The uploaded file could not be saved.",
        ) from exc
    finally:
        file.file.close()

    source = KnowledgeSource(
        name=filename,
        source_type=extension.lstrip("."),
        source_uri=str(saved_path),
        original_filename=filename,
        status="processing",
        is_enabled=True,
        metadata_json={"size_bytes": saved_path.stat().st_size},
    )
    db.add(source)
    db.commit()
    db.refresh(source)

    try:
        return ingest_file_source(db, source, saved_path)
    except IngestionError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post(
    "/website",
    response_model=SourceResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_website(
    payload: WebsiteSourceCreate,
    db: Session = Depends(get_db),
):
    url = str(payload.url)

    duplicate = db.scalar(
        select(KnowledgeSource).where(
            KnowledgeSource.source_uri == url,
            KnowledgeSource.status.in_(["ready", "processing"]),
        )
    )

    if duplicate is not None:
        raise HTTPException(
            status_code=409,
            detail=(
                "This website has already been indexed. Delete the existing "
                "source or use Re-index instead."
            ),
        )

    source = KnowledgeSource(
        name=payload.name or url,
        source_type="website",
        source_uri=url,
        status="processing",
        is_enabled=True,
        metadata_json={"url": url},
    )
    db.add(source)
    db.commit()
    db.refresh(source)

    try:
        return ingest_website_source(db, source, url)
    except IngestionError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.patch("/{source_id}/toggle", response_model=SourceResponse)
def toggle_source(
    source_id: UUID,
    payload: SourceToggleRequest,
    db: Session = Depends(get_db),
):
    source = db.get(KnowledgeSource, source_id)

    if source is None:
        raise HTTPException(status_code=404, detail="Knowledge source not found.")

    source.is_enabled = payload.is_enabled
    db.add(source)
    db.commit()
    db.refresh(source)
    return source


@router.post("/{source_id}/reindex", response_model=SourceResponse)
def reindex(
    source_id: UUID,
    db: Session = Depends(get_db),
):
    try:
        return reindex_source(db, source_id)
    except IngestionError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.delete("/{source_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_source(
    source_id: UUID,
    db: Session = Depends(get_db),
):
    source = db.get(KnowledgeSource, source_id)

    if source is None:
        raise HTTPException(status_code=404, detail="Knowledge source not found.")

    stored_path = (
        Path(source.source_uri)
        if source.source_uri and source.source_type != "website"
        else None
    )

    db.delete(source)
    db.commit()

    if stored_path and stored_path.exists():
        stored_path.unlink(missing_ok=True)

    return None
