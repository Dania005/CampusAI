# 🎓 CampusAI – RAG-Based College Information Assistant

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.2+-61DAFB.svg?logo=react&logoColor=black)](https://reactjs.org/)
[![ChromaDB](https://img.shields.io/badge/Vector_DB-ChromaDB-FF6F00.svg)](https://www.trychroma.com)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB.svg?logo=python&logoColor=white)](https://www.python.org/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**CampusAI** is an AI-powered college information assistant designed for students and college administrators. Instead of manually sifting through hundreds of PDFs, notices, circulars, and handbooks, students can ask questions in natural language and receive grounded, accurate answers with **official source page citations**.

---

## 🏛️ System Architecture

```
                          ┌─────────────────────────────────────────┐
                          │         Modern React + Vite UI          │
                          │  (Student Chat, Admin Portal, Landing)  │
                          └────────────────────┬────────────────────┘
                                               │  REST API (JWT Auth)
                                               ▼
                          ┌─────────────────────────────────────────┐
                          │          FastAPI Backend Engine         │
                          │  (Auth, Doc Processing, RAG, Analytics) │
                          └──────────┬──────────────────┬───────────┘
                                     │                  │
                    ┌────────────────┴────────┐         │
                    ▼                         ▼         ▼
        ┌───────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐
        │  SQLite / PostgreSQL  │  │   Vector Database    │  │ LLM & Embedding API  │
        │ (SQLAlchemy ORM Data) │  │  (ChromaDB / Vector) │  │ (Gemini / OpenAI /   │
        │ Users, Docs, Messages │  │ Chunks & Embeddings  │  │ Local Offline Model) │
        └───────────────────────┘  └──────────────────────┘  └──────────────────────┘
```

---

## ✨ Key Features

### 👨‍🎓 For Students
- **Conversational RAG Chat**: Ask natural questions about admissions, fees, hostel, exams, scholarships, and rules.
- **Verified Source Citations**: View exact document titles, page numbers, and context excerpts used to formulate the answer.
- **Chat History**: Multiple persistent conversation threads with automatic title generation.
- **Answer Feedback**: Thumbs up / thumbs down voting on AI responses.
- **Suggested Starters**: Instant one-click starter questions for quick exploration.

### 🛡️ For College Administrators
- **Admin Control Center**: Real-time metrics on indexed documents, vector chunks, student conversations, and queries.
- **Document Management**: Drag-and-drop upload for PDF, TXT, and Markdown files with live pipeline progress tracking.
- **Vector Chunk Inspector**: Inspect extracted chunks, page numbers, and vector embeddings for any uploaded document.
- **1-Click Knowledge Seeding**: Pre-load comprehensive sample college guidelines (Admissions 2026, Academic Calendar, Hostel Rules, Examination Code, Scholarships).

### 🛡️ Strict Anti-Hallucination Guardrail (FR-10)
If information is not present in the college knowledge base, CampusAI will **never speculate or hallucinate**, instead politely replying:
> *"I couldn't find this information in the official college knowledge base. Please contact the college administration office for assistance."*

---

## 📂 Project Structure

```
CampusAI/
├── backend/
│   ├── app/
│   │   ├── api/             # FastAPI endpoint routers (auth, chat, docs, admin)
│   │   ├── database/        # SQLAlchemy session & SQLite/PostgreSQL engine
│   │   ├── models/          # Database models (User, Document, Chunk, Conversation, Message)
│   │   ├── schemas/         # Pydantic v2 validation models & DTOs
│   │   ├── services/        # Business logic (AuthService, DocumentService, ChatService)
│   │   ├── rag/             # RAG Engine (Loader, Chunker, Embeddings, VectorStore, Generator)
│   │   ├── config.py        # Centralized environment settings
│   │   └── main.py          # FastAPI application & startup lifespans
│   ├── tests/               # Pytest automated unit and integration tests
│   ├── seed_data.py         # Seed script for initial users & sample college documents
│   ├── requirements.txt     # Python dependencies
│   └── .env.example         # Environment template
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, Sidebar, MessageBubble, SourceCard, ChunkInspector, UploadModal
│   │   ├── pages/           # Landing, ChatPage, KnowledgeBase, AdminDashboard, Login, Signup
│   │   ├── context/         # AuthContext with 1-click demo logins
│   │   ├── services/        # Axios API client with JWT interceptors
│   │   ├── App.jsx          # Root application with role-guarded tab routing
│   │   └── index.css        # Glassmorphism design system & animations
│   ├── package.json         # React 18, Vite, Lucide Icons
│   └── vite.config.js       # Vite configuration with backend proxy
│
├── spec.md                  # Complete architectural specification
└── README.md                # Project documentation & walkthrough
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** & **npm**

---

### Step 1: Start the Backend

1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```

2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. (Optional) Configure environment variables:
   Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```
   > **Note**: CampusAI includes an intelligent **Local Offline Mode** enabled by default (`AI_PROVIDER="mock"`), allowing you to run, test, and evaluate the full application without requiring external API keys. You can also add your `GEMINI_API_KEY` or `OPENAI_API_KEY` in `.env` if desired!

4. Start the FastAPI development server:
   ```bash
   python -m uvicorn app.main:app --reload --port 8000
   ```
   The backend will start at `http://localhost:8000`. Interactive API Docs are available at `http://localhost:8000/docs`.

---

### Step 2: Start the Frontend

1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```

2. Install npm dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The frontend will be running at `http://localhost:5173`.

---

## 🔑 Pre-Configured Demo Accounts

CampusAI provides built-in 1-click login buttons on the UI for instant testing:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Student** | `student@campus.edu` | `student123` | Conversational Chat, Knowledge Hub, History |
| **Administrator** | `admin@campus.edu` | `admin123` | Document Upload, Chunk Inspector, Analytics, Seeding |

---

## 🧪 Sample Test Questions

Try asking CampusAI these realistic queries to verify RAG retrieval:

1. **Admissions Eligibility**:
   > *"What are the eligibility criteria and minimum aggregate marks for B.Tech CSE?"*
   - **Expected Source**: `Admission Guidelines 2026` (Page 1)

2. **Hostel Rules & Fees**:
   > *"What are the hostel room types, annual fees, and curfew timings?"*
   - **Expected Source**: `Hostel Guidelines & Accommodation Rules` (Page 1 & 2)

3. **Academic Calendar & Exams**:
   > *"When do Fall semester end examinations begin and when is the winter vacation?"*
   - **Expected Source**: `Academic Calendar 2026-2027` (Page 1)

4. **Scholarships**:
   > *"What scholarships are available for students scoring above 95% in 12th board?"*
   - **Expected Source**: `Scholarship and Financial Assistance Schemes` (Page 1)

5. **Unknown Question Test (Anti-Hallucination)**:
   > *"What is the recipe for chocolate brownies served in the cafeteria?"*
   - **Expected Behavior**: Gracefully indicates that the information is not present in official documents.

---

## 🧪 Running Automated Tests

Run the full automated test suite with Pytest:
```bash
cd backend
python -m pytest tests -v
```

---

## 📡 REST API Reference

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new student or admin | No |
| `POST` | `/api/auth/login` | Authenticate user & get JWT token | No |
| `GET` | `/api/auth/me` | Get profile of logged-in user | Yes |
| `POST` | `/api/chat/ask` | Send question and receive RAG answer + sources | Yes |
| `GET` | `/api/chat/conversations` | List previous chat threads | Yes |
| `GET` | `/api/chat/conversations/{id}` | Get full conversation history | Yes |
| `DELETE` | `/api/chat/conversations/{id}` | Delete a chat thread | Yes |
| `GET` | `/api/documents` | List knowledge base documents | Yes |
| `POST` | `/api/documents` | Upload and index document (PDF, TXT, MD) | Admin only |
| `DELETE` | `/api/documents/{id}` | Delete document and vector embeddings | Admin only |
| `GET` | `/api/admin/statistics` | Retrieve system analytics & metrics | Admin only |
| `POST` | `/api/admin/seed-sample-docs`| Seed sample college guidelines | Admin only |
| `GET` | `/api/health` | Backend health check | No |

---

## 📄 License
This project is licensed under the MIT License.
