from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime

class DocumentChunkOut(BaseModel):
    id: str
    page_number: int
    chunk_index: int
    content: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class DocumentOut(BaseModel):
    id: str
    title: str
    filename: str
    category: str
    file_url: str
    file_size: int
    page_count: int
    chunk_count: int
    uploaded_by: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class DocumentDetailOut(DocumentOut):
    chunks: List[DocumentChunkOut] = []

class DocumentUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None

class DocumentUploadResponse(BaseModel):
    message: str
    document: DocumentOut
    chunks_created: int
