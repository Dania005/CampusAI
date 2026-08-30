Project: CampusAI – RAG-Based College Information Assistant

Version: 1.0
Project Type: AI-powered Web Application
Difficulty: Medium
Architecture: Full-Stack + RAG
Primary Users: Students and College Administrators

1. Introduction
1.1 Purpose

CampusAI is an AI-powered college information assistant designed to help students obtain accurate information about their college.

Instead of manually searching through multiple PDFs, notices, circulars, FAQs, and college documents, students can ask questions using a conversational interface.

The system uses Retrieval-Augmented Generation (RAG) to retrieve relevant information from the college's document knowledge base before generating an answer.

The system will also display the source document used to generate the answer.

The project therefore goes beyond a conventional LLM chatbot and implements the required pipeline:

College Documents → Text Extraction → Chunking → Embeddings → Vector Database → Similarity Search → Relevant Context → LLM → Final Answer

2. Problem Statement

Students often need information about:

Admissions
Courses
Departments
Fees
Examinations
Academic calendar
Hostel
Library
Placements
Scholarships
College policies
Events
Other college services

This information may be distributed across multiple documents and notices.

Finding the correct information manually can be time-consuming.

A normal chatbot also has a major problem: it may generate information that does not exist in the college's official documents.

Proposed solution

CampusAI creates a centralized college knowledge base from official documents and uses RAG to answer student questions based on that knowledge base.

3. Objectives

The main objectives are:

Provide an easy-to-use college information chatbot.
Allow administrators to upload college documents.
Extract and process document content automatically.
Convert document chunks into embeddings.
Store embeddings in a vector database.
Retrieve relevant information using semantic search.
Generate answers using an LLM.
Display sources for generated answers.
Handle questions for which information is unavailable.
Maintain conversation history.
Provide secure authentication.
Deploy the complete application online.
4. Scope
4.1 In Scope

The system will provide:

Student registration
Student login/logout
Admin authentication
Chat interface
Question answering
PDF/document upload
Document processing
Text extraction
Text chunking
Embedding generation
Vector storage
Semantic search
RAG pipeline
Source references
Unknown-question handling
Chat history
Admin document management
Database storage
REST APIs
Responsive frontend
Deployment
4.2 Optional Scope

The following can be implemented as advanced features:

Multilingual chatbot
Voice input/output
Hybrid search
Document re-ranking
Document summarization
OCR
Suggested questions
Answer feedback
Admin analytics
AI-generated FAQs
Streaming responses
Document version management
5. User Roles
5.1 Student

A student can:

Create an account
Login
Ask questions
Receive AI-generated answers
View sources
Continue conversations
View previous conversations
Provide answer feedback
5.2 Administrator

An administrator can:

Login
Access admin dashboard
Upload documents
View documents
Update document metadata
Delete documents
Organize documents
Monitor knowledge-base information
View system statistics
6. Functional Requirements
FR-01: User Registration

The system shall allow students to create an account using:

Name
Email
Password

The password must be securely hashed before storage.

FR-02: User Login

The system shall authenticate users and provide secure access to protected resources.

The system shall distinguish between:

Student
Admin
FR-03: Chat Interface

Students shall be able to enter questions through a conversational interface.

Example:

What are the eligibility requirements for B.Tech CSE?

The system shall send the question to the backend RAG pipeline.

FR-04: Document Upload

Administrators shall be able to upload supported documents.

Example:

Admission_Guidelines_2026.pdf
Academic_Calendar_2026.pdf
Hostel_Rules.pdf
Scholarship_Guidelines.pdf
FR-05: Document Processing

Uploaded documents shall be processed automatically.

Processing:

Upload
   ↓
Text Extraction
   ↓
Cleaning
   ↓
Chunking
   ↓
Embedding Generation
   ↓
Vector Database
FR-06: Embedding Generation

Each document chunk shall be converted into a numerical vector using an embedding model.

Example:

"Admission eligibility..."

        ↓

[0.12, -0.43, 0.72, 0.18, ...]
FR-07: Semantic Search

When a student asks a question, the system shall generate an embedding for the question and search the vector database for semantically relevant document chunks.

FR-08: RAG Pipeline

The system shall retrieve relevant chunks and provide them as context to the LLM.

User Question
      ↓
Question Embedding
      ↓
Vector Search
      ↓
Top Relevant Chunks
      ↓
Context
      ↓
LLM
      ↓
Answer
FR-09: Source Display

The system shall display the source documents used for generating the answer.

Example:

Answer:
Candidates must have...

Sources:
📄 Admission_Guidelines_2026.pdf
Page 4
FR-10: Unknown Question Handling

If relevant information cannot be found in the knowledge base, the system shall not fabricate an answer.

Example:

"I couldn't find this information in the college knowledge base. Please contact the college administration."

FR-11: Chat History

The system shall store:

User
Conversation
Questions
Answers
Timestamp

Students shall be able to access previous conversations.

FR-12: Document Management

Administrators shall be able to:

Create/upload documents
Read documents
Update metadata
Delete documents

This provides the required CRUD functionality.

7. Non-Functional Requirements
7.1 Performance

The system should return answers within a reasonable response time.

7.2 Security

The system shall:

Hash passwords
Protect APIs
Use authentication
Use authorization
Store secrets in environment variables
Never expose API keys in frontend code
Never commit .env files
7.3 Availability

The deployed application should be accessible online.

7.4 Scalability

The architecture should allow additional documents and users to be added without major architectural changes.

7.5 Usability

The interface should be:

Simple
Responsive
Accessible
Easy to navigate
7.6 Maintainability

Frontend, backend, database, and AI components should be separated logically.

8. System Architecture
                         ┌──────────────────┐
                         │      Student     │
                         └────────┬─────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │    Frontend      │
                         │ React / Next.js  │
                         └────────┬─────────┘
                                  │
                              REST API
                                  │
                                  ▼
                         ┌──────────────────┐
                         │     FastAPI      │
                         │     Backend      │
                         └────────┬─────────┘
                                  │
                ┌─────────────────┼─────────────────┐
                │                 │                 │
                ▼                 ▼                 ▼
        ┌──────────────┐ ┌───────────────┐ ┌──────────────┐
        │ PostgreSQL   │ │ RAG Pipeline  │ │ Authentication│
        │ / Supabase   │ │               │ │              │
        └──────────────┘ └───────┬───────┘ └──────────────┘
                                 │
                                 ▼
                         ┌──────────────────┐
                         │ Embedding Model  │
                         └────────┬─────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │  Vector Database │
                         └────────┬─────────┘
                                  │
                           Relevant Chunks
                                  │
                                  ▼
                         ┌──────────────────┐
                         │       LLM        │
                         └────────┬─────────┘
                                  │
                                  ▼
                         Answer + References
9. RAG Architecture

This is the most important component of the project.

9.1 Ingestion Pipeline
                  Admin Uploads PDF
                         │
                         ▼
                 Document Storage
                         │
                         ▼
                  Text Extraction
                         │
                         ▼
                    Cleaning
                         │
                         ▼
                    Chunking
                         │
                         ▼
                Generate Embeddings
                         │
                         ▼
                  Vector Database
9.2 Query Pipeline
Student Question
       │
       ▼
Generate Question Embedding
       │
       ▼
Vector Similarity Search
       │
       ▼
Retrieve Top-K Chunks
       │
       ▼
Construct Prompt
       │
       ▼
LLM
       │
       ▼
Generated Answer
       │
       ├──────────────► Source Documents
       │
       ▼
Student
10. Document Chunking Design

Large documents should not be stored as one large piece.

Example:

Admission Guidelines.pdf
             │
             ▼
        Text Extraction
             │
             ▼
       ┌─────┴─────┐
       │           │
    Chunk 1     Chunk 2
       │           │
    Chunk 3     Chunk 4
       │           │
       └─────┬─────┘
             ▼
        Embeddings
             │
             ▼
        Vector Store

Each chunk should retain metadata such as:

document_id
document_name
page_number
category
chunk_index
content

This allows the application to show the correct source.

11. Database Design
11.1 Users
Field	Type	Description
id	UUID	Primary key
name	String	User name
email	String	Unique email
password_hash	String	Hashed password
role	Enum	Student/Admin
created_at	DateTime	Account creation
11.2 Documents
Field	Type	Description
id	UUID	Primary key
title	String	Document title
filename	String	Original filename
category	String	Document category
file_url	String	Storage location
uploaded_by	UUID	Admin user
created_at	DateTime	Upload date
updated_at	DateTime	Last update
11.3 Document Chunks
Field	Type	Description
id	UUID	Primary key
document_id	UUID	Related document
content	Text	Chunk text
page_number	Integer	Source page
chunk_index	Integer	Chunk order
embedding_id	String	Vector DB reference
11.4 Conversations
Field	Type	Description
id	UUID	Primary key
user_id	UUID	Student
title	String	Conversation title
created_at	DateTime	Creation time
11.5 Messages
Field	Type	Description
id	UUID	Primary key
conversation_id	UUID	Conversation
role	Enum	User/Assistant
content	Text	Message
created_at	DateTime	Timestamp
12. Entity Relationships
User
 │
 ├───────────────┐
 │               │
 ▼               ▼
Conversations   Documents
 │               │
 ▼               ▼
Messages      DocumentChunks
                  │
                  ▼
             Vector Store

Relationships:

User 1 ──── N Conversations

Conversation 1 ──── N Messages

User 1 ──── N Documents

Document 1 ──── N DocumentChunks
13. API Design
Authentication
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
POST /api/auth/logout
Chat
POST /api/chat/ask
GET  /api/chat/conversations
GET  /api/chat/conversations/{id}
DELETE /api/chat/conversations/{id}
Documents
POST   /api/documents
GET    /api/documents
GET    /api/documents/{id}
PUT    /api/documents/{id}
DELETE /api/documents/{id}
Admin
GET /api/admin/statistics
GET /api/admin/documents
14. Chat API Flow
POST /api/chat/ask

Request:

{
    "conversation_id": "...",
    "question": "What is the admission eligibility?"
}

Backend:

Validate User
     ↓
Generate Embedding
     ↓
Search Vector DB
     ↓
Retrieve Relevant Chunks
     ↓
Check Relevance
     ↓
Build RAG Prompt
     ↓
Call LLM
     ↓
Store Conversation
     ↓
Return Answer + Sources

Response:

{
  "answer": "According to the admission guidelines...",
  "sources": [
    {
      "document": "Admission_Guidelines_2026.pdf",
      "page": 4
    }
  ]
}
15. Frontend Architecture
frontend/
│
├── components/
│   ├── ChatWindow
│   ├── MessageBubble
│   ├── SourceCard
│   ├── Navbar
│   └── LoadingIndicator
│
├── pages/
│   ├── Login
│   ├── Signup
│   ├── Dashboard
│   ├── Chat
│   └── Admin
│
├── services/
│   └── api.js
│
├── hooks/
│
├── utils/
│
└── styles/
16. Backend Architecture
backend/
│
├── app/
│   ├── main.py
│   │
│   ├── api/
│   │   ├── auth.py
│   │   ├── chat.py
│   │   ├── documents.py
│   │   └── admin.py
│   │
│   ├── models/
│   │   ├── user.py
│   │   ├── document.py
│   │   ├── conversation.py
│   │   └── message.py
│   │
│   ├── schemas/
│   │
│   ├── services/
│   │   ├── auth_service.py
│   │   ├── document_service.py
│   │   └── chat_service.py
│   │
│   ├── rag/
│   │   ├── loader.py
│   │   ├── chunker.py
│   │   ├── embeddings.py
│   │   ├── retriever.py
│   │   └── generator.py
│   │
│   └── database/
│
├── requirements.txt
├── .env.example
└── README.md
17. Security Design

Security is important because the system contains user accounts and AI credentials.

Passwords

Never store:

password = "mypassword123"

Instead:

password
   ↓
hash
   ↓
password_hash
API Keys

Use:

.env

Example:

DATABASE_URL=...
LLM_API_KEY=...
JWT_SECRET=...

The .env file must never be committed to GitHub.

Instead provide:

.env.example

with variable names only.

18. Error Handling

The system should handle:

Invalid login
Invalid email or password.
Invalid document
Unsupported document format.
Empty question
Please enter a question.
No relevant information
I couldn't find relevant information
in the college knowledge base.
Server failure
Something went wrong.
Please try again later.
19. Admin Document Processing

When the administrator uploads a document:

             Upload PDF
                 │
                 ▼
          Validate File
                 │
                 ▼
          Store Document
                 │
                 ▼
         Extract Text
                 │
                 ▼
             Chunking
                 │
                 ▼
          Generate Vectors
                 │
                 ▼
          Vector Database
                 │
                 ▼
         Processing Complete

Admin should receive:

✓ Document uploaded
✓ Text extracted
✓ 32 chunks created
✓ Embeddings generated
✓ Knowledge base updated
20. UI Requirements

The application should include:

Student UI
Landing page
Login
Signup
Dashboard
Chat interface
Conversation history
Source cards
Profile/logout
Admin UI
Dashboard
Document upload
Document list
Document details
Delete/update controls
Statistics

The UI must be responsive for:

Desktop
Tablet
Mobile
21. Deployment Architecture
                    GitHub
                      │
            ┌─────────┴─────────┐
            │                   │
            ▼                   ▼
         Vercel               Render
            │                   │
       Frontend             FastAPI
                                │
                    ┌───────────┴───────────┐
                    │                       │
                    ▼                       ▼
                Supabase              Vector DB
                PostgreSQL

The project must be accessible through a public deployment.

22. Environment Variables

Example:

DATABASE_URL=
JWT_SECRET=
LLM_API_KEY=
EMBEDDING_API_KEY=
VECTOR_DB_URL=
STORAGE_URL=

Actual credentials must never be included in the repository.

23. Testing Strategy
Unit Testing

Test:

Authentication
Password hashing
Chunking
Embedding generation
Search
API validation
Integration Testing

Test:

Upload Document
      ↓
Process Document
      ↓
Vector Storage
      ↓
Ask Question
      ↓
Retrieve Chunks
      ↓
Generate Answer
UI Testing

Test:

Signup
Login
Chat
Document upload
Admin dashboard
Logout
Deployment Testing

Verify:

Frontend loads
Backend responds
Database works
Authentication works
RAG works
Documents can be uploaded
Chat works
Sources appear
24. RAG Quality Testing

We should create a small evaluation dataset.

Example:

Question	Expected Source	Expected Result
What is the CSE eligibility?	Admission PDF	Correct answer
What is the hostel fee?	Hostel PDF	Correct answer
When are exams?	Academic Calendar	Correct answer
What is the cafeteria menu?	None	Unknown response

This helps demonstrate that the RAG system actually works.

25. Development Phases
Phase 1 — Foundation
Create GitHub repository
Setup frontend
Setup FastAPI
Setup database
Configure environment variables
Phase 2 — Authentication
Signup
Login
JWT
Protected routes
Student/Admin roles
Phase 3 — Document Management
Upload
Storage
PDF extraction
Chunking
Document CRUD
Phase 4 — RAG
Embeddings
Vector database
Similarity search
Retrieval
Prompt construction
LLM integration
Phase 5 — Chat
Chat UI
Ask API
Answers
Sources
Conversation history
Phase 6 — Admin
Dashboard
Document management
Statistics
Phase 7 — Advanced Features
Multilingual
Hybrid search
Re-ranking
Feedback
Suggested questions
Phase 8 — Deployment
GitHub
Vercel
Render
Database
Vector database
Phase 9 — Documentation
README
Screenshots
Architecture
API documentation
Setup instructions
Live demo
26. Final Project Structure
CampusAI/
│
├── frontend/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── hooks/
│   └── ...
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── rag/
│   │   └── database/
│   │
│   ├── requirements.txt
│   └── .env.example
│
├── README.md
├── .gitignore
└── docs/
    └── SDS.md
27. Success Criteria

The project will be considered successfully implemented when:

 Student can register
 Student can login/logout
 Admin can login
 Admin can upload documents
 Documents are processed
 Text is chunked
 Embeddings are generated
 Embeddings are stored in vector DB
 Questions perform semantic search
 Relevant chunks are retrieved
 LLM receives retrieved context
 Answers are generated from the knowledge base
 Sources are displayed
 Unknown questions are handled
 Chat history works
 Admin can manage documents
 Database CRUD works
 Frontend/backend integration works
 Application is deployed
 No secrets are exposed
 README is complete
 Application can be demonstrated and explained
28. Recommended Advanced Version

For your final submission, I would target this architecture:

                         CAMPUSAI
                            │
             ┌──────────────┴──────────────┐
             │                             │
          STUDENT                        ADMIN
             │                             │
             ▼                             ▼
         Chat UI                    Admin Dashboard
             │                             │
             │                       Upload Documents
             │                             │
             │                             ▼
             │                      Document Processing
             │                             │
             │                     ┌───────┴────────┐
             │                     │                │
             │                 Chunking         Metadata
             │                     │
             │                     ▼
             │                 Embeddings
             │                     │
             │                     ▼
             │                Vector Database
             │                     ▲
             │                     │
             ▼                     │
          Question ──────► Semantic Search
                                 │
                                 ▼
                           Top-K Chunks
                                 │
                                 ▼
                           RAG Prompt
                                 │
                                 ▼
                              LLM
                                 │
                         ┌───────┴───────┐
                         │               │
                      Answer          Sources
                         │               │
                         └───────┬───────┘
                                 ▼
                              Student