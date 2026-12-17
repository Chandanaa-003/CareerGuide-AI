from typing import List
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, ChatSession, ChatMessage
from app.schemas import ChatMessageRequest, ChatSessionOut, ChatSessionSummary, ChatMessageOut
from app.auth import get_current_user
from app.services.ai_service import generate_chat_reply

router = APIRouter(prefix="/api/chat", tags=["AI Career Chatbot"])


@router.get("/sessions", response_model=List[ChatSessionSummary])
def list_sessions(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    sessions = (
        db.query(ChatSession)
        .filter(ChatSession.user_id == current_user.id)
        .order_by(ChatSession.updated_at.desc())
        .all()
    )
    results = []
    for s in sessions:
        last_msg = s.messages[-1].content[:100] if s.messages else None
        results.append(
            ChatSessionSummary(
                id=s.id,
                title=s.title,
                created_at=s.created_at,
                updated_at=s.updated_at,
                last_message=last_msg,
            )
        )
    return results


@router.get("/sessions/{session_id}", response_model=ChatSessionOut)
def get_session(session_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    session = (
        db.query(ChatSession)
        .filter(ChatSession.id == session_id, ChatSession.user_id == current_user.id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="Chat session not found.")
    return ChatSessionOut.model_validate(session)


@router.delete("/sessions/{session_id}")
def delete_session(session_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    session = (
        db.query(ChatSession)
        .filter(ChatSession.id == session_id, ChatSession.user_id == current_user.id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="Chat session not found.")
    db.delete(session)
    db.commit()
    return {"message": "Session deleted."}


@router.post("/message")
def send_message(
    payload: ChatMessageRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.session_id:
        session = (
            db.query(ChatSession)
            .filter(ChatSession.id == payload.session_id, ChatSession.user_id == current_user.id)
            .first()
        )
        if not session:
            raise HTTPException(status_code=404, detail="Chat session not found.")
    else:
        title = payload.message.strip()[:55] + ("..." if len(payload.message.strip()) > 55 else "")
        session = ChatSession(user_id=current_user.id, title=title or "Career Guidance")
        db.add(session)
        db.commit()
        db.refresh(session)

    history = [{"role": m.role, "content": m.content} for m in session.messages]

    user_msg = ChatMessage(session_id=session.id, role="user", content=payload.message.strip())
    db.add(user_msg)
    db.commit()
    db.refresh(user_msg)

    user_profile = {
        "full_name": current_user.full_name,
        "education_level": current_user.education_level,
        "field_of_study": current_user.field_of_study,
        "target_role": current_user.target_role,
        "skills": current_user.skills or [],
        "interests": current_user.interests or [],
    }
    reply_text = generate_chat_reply(user_profile, history, payload.message.strip())

    assistant_msg = ChatMessage(session_id=session.id, role="assistant", content=reply_text)
    session.updated_at = datetime.now(timezone.utc)
    db.add(assistant_msg)
    db.commit()
    db.refresh(assistant_msg)

    return {
        "session_id": session.id,
        "title": session.title,
        "user_message": ChatMessageOut.model_validate(user_msg),
        "assistant_message": ChatMessageOut.model_validate(assistant_msg),
    }
