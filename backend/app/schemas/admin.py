from pydantic import BaseModel
from typing import List, Dict, Any
from app.schemas.document import DocumentOut
from app.schemas.auth import UserResponse

class SystemStats(BaseModel):
    total_documents: int
    total_chunks: int
    total_users: int
    total_students: int
    total_conversations: int
    total_messages: int
    ai_provider: str
    vector_store_status: str

class AdminStatsResponse(BaseModel):
    stats: SystemStats
    recent_documents: List[DocumentOut]
    category_distribution: Dict[str, int]
