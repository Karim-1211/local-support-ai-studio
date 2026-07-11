from typing import Any
from uuid import UUID
from pydantic import BaseModel, Field

class ChatRequest(BaseModel):
    message: str = Field(min_length=2, max_length=4000)
    conversation_id: UUID | None = None

class CitationItem(BaseModel):
    source_id: UUID
    source_name: str
    source_type: str
    page_number: int | None
    section_title: str | None
    similarity: float
    excerpt: str

class ChatResponse(BaseModel):
    conversation_id: UUID
    user_message_id: UUID
    assistant_message_id: UUID
    answer: str
    blocked: bool
    grounded: bool
    confidence: float
    citations: list[CitationItem]
    debug: dict[str, Any] | None = None
