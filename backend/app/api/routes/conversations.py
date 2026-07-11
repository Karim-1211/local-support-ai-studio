from app.api.deps import get_current_user
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models import ChatFolder, Conversation, Message
from app.schemas.organization import ConversationUpdate

router = APIRouter(prefix="/conversations", tags=["Conversations"], dependencies=[Depends(get_current_user)])


@router.get("")
def list_conversations(
    search: str | None = Query(default=None, max_length=200),
    folder_id: UUID | None = None,
    db: Session = Depends(get_db),
):
    statement = select(Conversation)

    if search:
        pattern = f"%{search.strip()}%"
        statement = statement.where(Conversation.title.ilike(pattern))

    if folder_id is not None:
        statement = statement.where(Conversation.folder_id == folder_id)

    statement = statement.order_by(
        Conversation.is_pinned.desc(),
        Conversation.updated_at.desc(),
        Conversation.created_at.desc(),
    )

    conversations = db.scalars(statement).all()

    return [
        {
            "id": item.id,
            "folder_id": item.folder_id,
            "title": item.title,
            "is_pinned": item.is_pinned,
            "created_at": item.created_at,
            "updated_at": item.updated_at,
        }
        for item in conversations
    ]


@router.get("/{conversation_id}")
def get_conversation(
    conversation_id: UUID,
    db: Session = Depends(get_db),
):
    conversation = db.get(Conversation, conversation_id)

    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    statement = (
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.asc())
    )
    messages = db.scalars(statement).all()

    return {
        "id": conversation.id,
        "folder_id": conversation.folder_id,
        "title": conversation.title,
        "is_pinned": conversation.is_pinned,
        "created_at": conversation.created_at,
        "updated_at": conversation.updated_at,
        "messages": [
            {
                "id": message.id,
                "role": message.role,
                "content": message.content,
                "citations": message.citations,
                "created_at": message.created_at,
            }
            for message in messages
        ],
    }


@router.patch("/{conversation_id}")
def update_conversation(
    conversation_id: UUID,
    payload: ConversationUpdate,
    db: Session = Depends(get_db),
):
    conversation = db.get(Conversation, conversation_id)

    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    if payload.title is not None:
        conversation.title = payload.title.strip()

    if "folder_id" in payload.model_fields_set:
        if payload.folder_id is not None:
            folder = db.get(ChatFolder, payload.folder_id)
            if folder is None:
                raise HTTPException(status_code=404, detail="Folder not found.")

        conversation.folder_id = payload.folder_id

    db.add(conversation)
    db.commit()
    db.refresh(conversation)

    return {
        "id": conversation.id,
        "folder_id": conversation.folder_id,
        "title": conversation.title,
        "is_pinned": conversation.is_pinned,
        "created_at": conversation.created_at,
        "updated_at": conversation.updated_at,
    }


@router.patch("/{conversation_id}/pin")
def toggle_pin(
    conversation_id: UUID,
    db: Session = Depends(get_db),
):
    conversation = db.get(Conversation, conversation_id)

    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    conversation.is_pinned = not conversation.is_pinned
    db.add(conversation)
    db.commit()
    db.refresh(conversation)

    return {
        "id": conversation.id,
        "is_pinned": conversation.is_pinned,
    }


@router.delete(
    "/{conversation_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_conversation(
    conversation_id: UUID,
    db: Session = Depends(get_db),
):
    conversation = db.get(Conversation, conversation_id)

    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    db.delete(conversation)
    db.commit()
    return None
