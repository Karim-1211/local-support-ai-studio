from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import require_admin
from app.database.session import get_db
from app.models import Conversation, DocumentChunk, KnowledgeSource, Message, User
from app.schemas.auth import UserAdminUpdate, UserResponse

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/overview")
def overview(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    return {
        "users": db.scalar(select(func.count()).select_from(User)) or 0,
        "active_users": db.scalar(select(func.count()).select_from(User).where(User.is_active.is_(True))) or 0,
        "admins": db.scalar(select(func.count()).select_from(User).where(User.role == "admin")) or 0,
        "conversations": db.scalar(select(func.count()).select_from(Conversation)) or 0,
        "messages": db.scalar(select(func.count()).select_from(Message)) or 0,
        "sources": db.scalar(select(func.count()).select_from(KnowledgeSource)) or 0,
        "enabled_sources": db.scalar(select(func.count()).select_from(KnowledgeSource).where(KnowledgeSource.is_enabled.is_(True))) or 0,
        "chunks": db.scalar(select(func.count()).select_from(DocumentChunk)) or 0,
    }


@router.get("/users", response_model=list[UserResponse])
def list_users(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    return list(db.scalars(select(User).order_by(User.created_at.desc())).all())


@router.patch("/users/{user_id}", response_model=UserResponse)
def update_user(
    user_id: str,
    payload: UserAdminUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    try:
        parsed_user_id = UUID(user_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid user ID.")
    user = db.get(User, parsed_user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found.")
    if str(user.id) == str(admin.id) and payload.is_active is False:
        raise HTTPException(status_code=400, detail="You cannot disable your own account.")

    if payload.role is not None:
        user.role = payload.role
    if payload.is_active is not None:
        user.is_active = payload.is_active

    db.add(user)
    db.commit()
    db.refresh(user)
    return user
