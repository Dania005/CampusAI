from typing import List, Optional
from fastapi import APIRouter, Depends, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.user import User
from app.schemas.document import DocumentOut, DocumentDetailOut, DocumentUpdate, DocumentUploadResponse
from app.services.auth_service import get_current_user, get_current_admin
from app.services.document_service import DocumentService

router = APIRouter(prefix="/documents", tags=["Documents"])

@router.post("", response_model=DocumentUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    title: Optional[str] = Form(None),
    category: Optional[str] = Form("General"),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Upload and process a document (PDF, TXT, MD) into the RAG knowledge base. (Admin only)"""
    doc = DocumentService.upload_and_process(
        db=db,
        file=file,
        title=title,
        category=category,
        uploader=current_admin
    )
    return DocumentUploadResponse(
        message=f"Document '{doc.title}' processed successfully with {doc.chunk_count} chunks indexed.",
        document=DocumentOut.model_validate(doc),
        chunks_created=doc.chunk_count
    )

@router.get("", response_model=List[DocumentOut])
def list_documents(
    category: Optional[str] = None,
    search: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List all available documents in the knowledge base."""
    docs = DocumentService.list_documents(db, category=category, search=search)
    return [DocumentOut.model_validate(d) for d in docs]

@router.get("/{doc_id}", response_model=DocumentDetailOut)
def get_document(
    doc_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get document details along with chunk inspector items."""
    doc = DocumentService.get_document_by_id(db, doc_id)
    return DocumentDetailOut.model_validate(doc)

@router.put("/{doc_id}", response_model=DocumentOut)
def update_document_metadata(
    doc_id: str,
    payload: DocumentUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Update document title or category. (Admin only)"""
    doc = DocumentService.update_document(db, doc_id, title=payload.title, category=payload.category)
    return DocumentOut.model_validate(doc)

@router.delete("/{doc_id}", status_code=status.HTTP_200_OK)
def delete_document(
    doc_id: str,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Delete a document and its embeddings from the vector knowledge base. (Admin only)"""
    DocumentService.delete_document(db, doc_id)
    return {"message": "Document deleted successfully from knowledge base and vector store."}
