from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.user import User
from app.schemas.chat import AskRequest, AskResponse, ConversationOut, ConversationDetailOut, FeedbackRequest
from app.services.auth_service import get_current_user
from app.services.chat_service import ChatService

router = APIRouter(prefix="/chat", tags=["Chat"])

@router.post("/ask", response_model=AskResponse)
def ask_question(
    req: AskRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Ask a question and receive a RAG-grounded answer with source citations."""
    return ChatService.ask(db, current_user, req)

@router.get("/conversations", response_model=List[ConversationOut])
def get_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List all previous conversations for the current student."""
    convs = ChatService.list_conversations(db, current_user)
    return [
        ConversationOut(
            id=c.id,
            title=c.title,
            created_at=c.created_at,
            updated_at=c.updated_at,
            message_count=len(c.messages)
        )
        for c in convs
    ]

@router.get("/conversations/{conv_id}", response_model=ConversationDetailOut)
def get_conversation_history(
    conv_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Fetch full chat history with messages and sources for a conversation."""
    return ChatService.get_conversation_detail(db, current_user, conv_id)

@router.delete("/conversations/{conv_id}", status_code=status.HTTP_200_OK)
def delete_conversation(
    conv_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a conversation thread."""
    ChatService.delete_conversation(db, current_user, conv_id)
    return {"message": "Conversation deleted successfully."}

@router.post("/messages/{message_id}/feedback")
def submit_feedback(
    message_id: str,
    feedback_in: FeedbackRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Submit thumbs up / down feedback on an AI answer."""
    ChatService.update_feedback(db, current_user, message_id, feedback_in.feedback)
    return {"message": "Feedback submitted successfully."}
