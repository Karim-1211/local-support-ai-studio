from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, Field, HttpUrl


class WebsiteSourceCreate(BaseModel):
    url: HttpUrl
    name: str | None = Field(default=None, max_length=255)


class SourceResponse(BaseModel):
    id: UUID
    name: str
    source_type: str
    source_uri: str | None
    original_filename: str | None
    status: str
    is_enabled: bool
    chunk_count: int
    metadata_json: dict[str, Any] | None
    created_at: datetime

    model_config = {"from_attributes": True}


class SourceToggleRequest(BaseModel):
    is_enabled: bool


class RetrievalRequest(BaseModel):
    query: str = Field(min_length=2, max_length=2000)
    top_k: int | None = Field(default=None, ge=1, le=10)


class RetrievedChunk(BaseModel):
    chunk_id: UUID
    source_id: UUID
    source_name: str
    source_type: str
    content: str
    page_number: int | None
    section_title: str | None
    similarity: float


class RetrievalResponse(BaseModel):
    query: str
    matches: list[RetrievedChunk]
