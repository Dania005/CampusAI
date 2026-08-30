# Software Design Specification (SDS) - CampusAI

## 1. System Overview
CampusAI is an enterprise-grade full-stack Retrieval-Augmented Generation (RAG) platform tailored for higher education institutions. It enables students and administrators to query and interact with official college documents through a natural conversational interface with cited source verifications and zero hallucination policies.

---

## 2. Architectural Design

```
[ Frontend (React + Vite + Tailwind CSS) ]
                   │  HTTPS / REST (JWT Auth Bearer)
                   ▼
       [ FastAPI Application Server ]
        │         │              │
        ▼         ▼              ▼
[ SQLAlchemy ] [ ChromaDB ] [ LLM Synthesizer ]
  (SQLite/Pg)   (Vectors)   (Gemini/OpenAI/Local)
```

### 2.1 Backend Layers
1. **API Routing Layer (`app/api/`)**:
   - `auth.py`: Token issue, validation, session management.
   - `chat.py`: Natural language query pipeline, history streams.
   - `documents.py`: File upload, deletion, chunk listing.
   - `admin.py`: High-level institutional metrics, document seeding.

2. **RAG Pipeline Engine (`app/rag/`)**:
   - `loader.py`: Text extraction for PDF, TXT, MD with per-page tracking.
   - `chunker.py`: Recursive character chunking (600 characters / 100 character overlap).
   - `embeddings.py`: Generates 256-dimensional semantic feature vectors.
   - `vector_store.py`: ChromaDB persistent collection with top-k cosine similarity retrieval.
   - `generator.py`: Grounded prompt synthesis with anti-hallucination guardrails (FR-10).

3. **Database Layer (`app/database/`, `app/models/`)**:
   - Models for `User`, `Document`, `DocumentChunk`, `Conversation`, and `Message`.

---

## 3. Database Schema Specification

### 3.1 Users (`users`)
- `id` (VARCHAR 36, PK): UUID
- `name` (VARCHAR 100): Full Name
- `email` (VARCHAR 150, UNIQUE): User email address
- `password_hash` (VARCHAR 255): bcrypt salted hash
- `role` (ENUM): `STUDENT`, `ADMIN`
- `created_at` (DATETIME): Account creation timestamp

### 3.2 Documents (`documents`)
- `id` (VARCHAR 36, PK): UUID
- `title` (VARCHAR 255): Document title
- `filename` (VARCHAR 255): Original filename
- `category` (VARCHAR 100): College category (Admissions, Academics, Hostel, etc.)
- `file_url` (VARCHAR 500): Local storage / uploads path
- `file_size` (INTEGER): File size in bytes
- `page_count` (INTEGER): Number of pages in document
- `chunk_count` (INTEGER): Number of vector chunks indexed
- `uploaded_by` (VARCHAR 36, FK -> `users.id`): Administrator ID
- `created_at` (DATETIME): Upload timestamp
- `updated_at` (DATETIME): Last updated timestamp

### 3.3 Document Chunks (`document_chunks`)
- `id` (VARCHAR 36, PK): UUID
- `document_id` (VARCHAR 36, FK -> `documents.id`, CASCADE): Document reference
- `content` (TEXT): Chunk raw text
- `page_number` (INTEGER): Page number in source document
- `chunk_index` (INTEGER): Index of chunk within document
- `embedding_id` (VARCHAR 100): ChromaDB vector index key
- `created_at` (DATETIME): Index timestamp

### 3.4 Conversations (`conversations`)
- `id` (VARCHAR 36, PK): UUID
- `user_id` (VARCHAR 36, FK -> `users.id`, CASCADE): Student owner
- `title` (VARCHAR 255): Conversation headline
- `created_at` (DATETIME): Thread creation timestamp
- `updated_at` (DATETIME): Last message timestamp

### 3.5 Messages (`messages`)
- `id` (VARCHAR 36, PK): UUID
- `conversation_id` (VARCHAR 36, FK -> `conversations.id`, CASCADE): Conversation reference
- `role` (ENUM): `USER`, `ASSISTANT`, `SYSTEM`
- `content` (TEXT): Message body
- `sources_json` (TEXT, NULLABLE): JSON stringified array of cited sources
- `feedback` (VARCHAR 20, NULLABLE): `up`, `down`, or null
- `created_at` (DATETIME): Message timestamp

---

## 4. Verification & Testing

Automated testing is maintained in `backend/tests/`:
1. `test_rag.py`: Unit tests for text chunker, embedding generation, vector store retrieval, and anti-hallucination handling.
2. `test_api.py`: Integration tests for authentication flow, student chat querying, source citations, and conversation history.

Run all tests:
```bash
cd backend
python -m pytest tests -v
```
