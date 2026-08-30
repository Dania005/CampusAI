import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database.database import engine, Base, SessionLocal
from app.api import auth_router, documents_router, chat_router, admin_router

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database tables
    Base.metadata.create_all(bind=engine)
    print("[OK] Database tables initialized.")

    # Initialize default admin/student and seed sample docs if empty
    db = SessionLocal()
    try:
        from seed_data import seed_initial_users, seed_college_documents
        admin_user, _ = seed_initial_users(db)
        seed_college_documents(db, admin_user)
        print("[OK] Initial seed verification complete.")
    except Exception as e:
        print(f"Notice during startup seeding: {e}")
    finally:
        db.close()

    yield
    print("Shutting down CampusAI backend.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Enterprise RAG-Based College Information Assistant Backend",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static uploaded documents
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Include Routers
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(documents_router, prefix=settings.API_V1_STR)
app.include_router(chat_router, prefix=settings.API_V1_STR)
app.include_router(admin_router, prefix=settings.API_V1_STR)

@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": "CampusAI RAG Backend",
        "version": "1.0.0",
        "ai_provider": settings.AI_PROVIDER
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
