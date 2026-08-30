import os
import uuid
import shutil
from typing import List, Optional
from fastapi import UploadFile, HTTPException, status
from sqlalchemy.orm import Session
from app.models.document import Document, DocumentChunk
from app.models.user import User
from app.rag.loader import DocumentLoader
from app.rag.chunker import TextChunker
from app.rag.vector_store import vector_store

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

class DocumentService:
    @classmethod
    def upload_and_process(
        cls,
        db: Session,
        file: UploadFile,
        title: Optional[str] = None,
        category: Optional[str] = "General",
        uploader: Optional[User] = None
    ) -> Document:
        filename = file.filename
        ext = os.path.splitext(filename)[1].lower()

        if ext not in [".pdf", ".txt", ".md"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported file format '{ext}'. Only .pdf, .txt, and .md files are supported."
            )

        doc_id = str(uuid.uuid4())
        doc_title = title or os.path.splitext(filename)[0].replace("_", " ").title()
        safe_filename = f"{doc_id}_{filename}"
        saved_file_path = os.path.join(UPLOAD_DIR, safe_filename)

        # 1. Save uploaded file to disk
        try:
            with open(saved_file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            file_size = os.path.getsize(saved_file_path)
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to save file: {str(e)}"
            )

        # 2. Extract text & pages
        try:
            pages = DocumentLoader.load_file(saved_file_path)
        except Exception as e:
            if os.path.exists(saved_file_path):
                os.remove(saved_file_path)
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Failed to extract text from document: {str(e)}"
            )

        # 3. Create Document DB record
        doc_record = Document(
            id=doc_id,
            title=doc_title,
            filename=filename,
            category=category or "General",
            file_url=f"/uploads/{safe_filename}",
            file_size=file_size,
            page_count=len(pages),
            chunk_count=0,
            uploaded_by=uploader.id if uploader else None
        )
        db.add(doc_record)
        db.commit()

        # 4. Chunk document pages
        chunker = TextChunker()
        chunks_data = chunker.chunk_pages(
            pages=pages,
            document_id=doc_id,
            document_title=doc_title,
            category=category or "General"
        )

        # 5. Embed and store in Vector DB
        vector_store.add_chunks(chunks_data)

        # 6. Save chunk records in DB
        db_chunks = []
        for c in chunks_data:
            chunk_record = DocumentChunk(
                id=str(uuid.uuid4()),
                document_id=doc_id,
                content=c["content"],
                page_number=c["page_number"],
                chunk_index=c["chunk_index"],
                embedding_id=f"{doc_id}_{c['chunk_index']}"
            )
            db_chunks.append(chunk_record)

        db.add_all(db_chunks)
        doc_record.chunk_count = len(db_chunks)
        db.commit()
        db.refresh(doc_record)

        return doc_record

    @classmethod
    def process_raw_text(
        cls,
        db: Session,
        title: str,
        content: str,
        category: str = "General",
        filename: str = "document.txt",
        uploader: Optional[User] = None
    ) -> Document:
        """Process raw text or seed file directly."""
        doc_id = str(uuid.uuid4())
        safe_filename = f"{doc_id}_{filename}"
        saved_file_path = os.path.join(UPLOAD_DIR, safe_filename)

        with open(saved_file_path, "w", encoding="utf-8") as f:
            f.write(content)
        file_size = len(content.encode("utf-8"))

        pages = DocumentLoader.load_file(saved_file_path)

        doc_record = Document(
            id=doc_id,
            title=title,
            filename=filename,
            category=category,
            file_url=f"/uploads/{safe_filename}",
            file_size=file_size,
            page_count=len(pages),
            chunk_count=0,
            uploaded_by=uploader.id if uploader else None
        )
        db.add(doc_record)
        db.commit()

        chunker = TextChunker()
        chunks_data = chunker.chunk_pages(
            pages=pages,
            document_id=doc_id,
            document_title=title,
            category=category
        )

        vector_store.add_chunks(chunks_data)

        db_chunks = [
            DocumentChunk(
                id=str(uuid.uuid4()),
                document_id=doc_id,
                content=c["content"],
                page_number=c["page_number"],
                chunk_index=c["chunk_index"],
                embedding_id=f"{doc_id}_{c['chunk_index']}"
            )
            for c in chunks_data
        ]
        db.add_all(db_chunks)
        doc_record.chunk_count = len(db_chunks)
        db.commit()
        db.refresh(doc_record)

        return doc_record

    @classmethod
    def list_documents(cls, db: Session, category: Optional[str] = None, search: Optional[str] = None) -> List[Document]:
        query = db.query(Document)
        if category:
            query = query.filter(Document.category == category)
        if search:
            query = query.filter(Document.title.ilike(f"%{search}%"))
        return query.order_by(Document.created_at.desc()).all()

    @classmethod
    def get_document_by_id(cls, db: Session, doc_id: str) -> Document:
        doc = db.query(Document).filter(Document.id == doc_id).first()
        if not doc:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found.")
        return doc

    @classmethod
    def update_document(cls, db: Session, doc_id: str, title: Optional[str], category: Optional[str]) -> Document:
        doc = cls.get_document_by_id(db, doc_id)
        if title:
            doc.title = title
        if category:
            doc.category = category
        db.commit()
        db.refresh(doc)
        return doc

    @classmethod
    def delete_document(cls, db: Session, doc_id: str) -> bool:
        doc = cls.get_document_by_id(db, doc_id)

        # 1. Delete from Vector Store
        vector_store.delete_document_chunks(doc_id)

        # 2. Delete file on disk if exists
        try:
            rel_path = doc.file_url.replace("/uploads/", "")
            full_path = os.path.join(UPLOAD_DIR, rel_path)
            if os.path.exists(full_path):
                os.remove(full_path)
        except Exception as e:
            print(f"Notice: Failed to delete file on disk: {e}")

        # 3. Delete from DB (cascades to chunks)
        db.delete(doc)
        db.commit()
        return True
