from typing import List, Dict
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.user import User, UserRole
from app.models.document import Document, DocumentChunk
from app.models.conversation import Conversation
from app.models.message import Message
from app.schemas.admin import AdminStatsResponse, SystemStats
from app.schemas.document import DocumentOut
from app.schemas.auth import UserResponse
from app.services.auth_service import get_current_admin
from app.services.document_service import DocumentService
from app.rag.vector_store import vector_store
from app.config import settings

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/statistics", response_model=AdminStatsResponse)
def get_statistics(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Retrieve full system metrics, counts, and category distributions."""
    total_docs = db.query(Document).count()
    total_chunks = db.query(DocumentChunk).count()
    total_users = db.query(User).count()
    total_students = db.query(User).filter(User.role == UserRole.STUDENT).count()
    total_conversations = db.query(Conversation).count()
    total_messages = db.query(Message).count()

    # Category distribution
    categories: Dict[str, int] = {}
    docs = db.query(Document).all()
    for d in docs:
        cat = d.category or "General"
        categories[cat] = categories.get(cat, 0) + 1

    recent_docs = db.query(Document).order_by(Document.created_at.desc()).limit(5).all()

    vs_stats = vector_store.get_stats()

    stats = SystemStats(
        total_documents=total_docs,
        total_chunks=total_chunks,
        total_users=total_users,
        total_students=total_students,
        total_conversations=total_conversations,
        total_messages=total_messages,
        ai_provider=settings.AI_PROVIDER,
        vector_store_status=f"{vs_stats.get('engine', 'Active')} ({vs_stats.get('total_chunks', 0)} chunks)"
    )

    return AdminStatsResponse(
        stats=stats,
        recent_documents=[DocumentOut.model_validate(d) for d in recent_docs],
        category_distribution=categories
    )

@router.get("/users", response_model=List[UserResponse])
def get_users(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """List registered users."""
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [UserResponse.model_validate(u) for u in users]

@router.post("/seed-sample-docs")
def seed_sample_docs(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Seed comprehensive sample college documents into knowledge base."""
    from seed_data import seed_college_documents
    seeded = seed_college_documents(db, current_admin)
    return {
        "message": f"Successfully seeded {len(seeded)} official college guideline documents into knowledge base.",
        "documents": seeded
    }
