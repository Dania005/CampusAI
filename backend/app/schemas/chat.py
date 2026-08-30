from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime
from app.models.message import MessageRole

class SourceItem(BaseModel):
    document: str
    document_id: Optional[str] = None
    page: int
    category: Optional[str] = "General"
    snippet: Optional[str] = None
    similarity: Optional[float] = None

class AskRequest(BaseModel):
    conversation_id: Optional[str] = None
    question: str

class AskResponse(BaseModel):
    conversation_id: str
    message_id: str
    answer: str
    sources: List[SourceItem] = []
    is_unknown: bool = False

class MessageOut(BaseModel):
    id: str
    role: MessageRole
    content: str
    sources: Optional[List[SourceItem]] = []
    feedback: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class ConversationOut(BaseModel):
    id: str
    title: str
    created_at: datetime
    updated_at: datetime
    message_count: Optional[int] = 0

    model_config = ConfigDict(from_attributes=True)

class ConversationDetailOut(ConversationOut):
    messages: List[MessageOut] = []

class FeedbackRequest(BaseModel):
    feedback: str  # "up" or "down"
