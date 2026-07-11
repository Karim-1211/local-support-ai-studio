from app.api.deps import get_current_user
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models import ChatFolder, Conversation
from app.schemas.organization import FolderCreate, FolderUpdate

router = APIRouter(prefix="/folders", tags=["Chat Folders"], dependencies=[Depends(get_current_user)])


@router.get("")
def list_folders(db: Session = Depends(get_db)):
    statement = (
        select(
            ChatFolder,
            func.count(Conversation.id).label("conversation_count"),
        )
        .outerjoin(Conversation, Conversation.folder_id == ChatFolder.id)
        .group_by(ChatFolder.id)
        .order_by(ChatFolder.created_at.asc())
    )

    return [
        {
            "id": folder.id,
            "name": folder.name,
            "created_at": folder.created_at,
            "conversation_count": int(conversation_count),
        }
        for folder, conversation_count in db.execute(statement).all()
    ]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_folder(
    payload: FolderCreate,
    db: Session = Depends(get_db),
):
    name = payload.name.strip()

    existing = db.scalar(
        select(ChatFolder).where(func.lower(ChatFolder.name) == name.lower())
    )

    if existing is not None:
        raise HTTPException(
            status_code=409,
            detail="A folder with this name already exists.",
        )

    folder = ChatFolder(name=name)
    db.add(folder)
    db.commit()
    db.refresh(folder)

    return {
        "id": folder.id,
        "name": folder.name,
        "created_at": folder.created_at,
        "conversation_count": 0,
    }


@router.patch("/{folder_id}")
def rename_folder(
    folder_id: UUID,
    payload: FolderUpdate,
    db: Session = Depends(get_db),
):
    folder = db.get(ChatFolder, folder_id)

    if folder is None:
        raise HTTPException(status_code=404, detail="Folder not found.")

    name = payload.name.strip()
    duplicate = db.scalar(
        select(ChatFolder).where(
            func.lower(ChatFolder.name) == name.lower(),
            ChatFolder.id != folder_id,
        )
    )

    if duplicate is not None:
        raise HTTPException(
            status_code=409,
            detail="A folder with this name already exists.",
        )

    folder.name = name
    db.add(folder)
    db.commit()
    db.refresh(folder)

    return {
        "id": folder.id,
        "name": folder.name,
        "created_at": folder.created_at,
    }


@router.delete("/{folder_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_folder(
    folder_id: UUID,
    db: Session = Depends(get_db),
):
    folder = db.get(ChatFolder, folder_id)

    if folder is None:
        raise HTTPException(status_code=404, detail="Folder not found.")

    conversations = db.scalars(
        select(Conversation).where(Conversation.folder_id == folder_id)
    ).all()

    for conversation in conversations:
        conversation.folder_id = None
        db.add(conversation)

    db.delete(folder)
    db.commit()
    return None
