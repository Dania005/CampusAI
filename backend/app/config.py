import os
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "CampusAI - RAG College Information Assistant"
    API_V1_STR: str = "/api"
    PORT: int = 8000
    HOST: str = "0.0.0.0"

    # JWT Authentication
    JWT_SECRET: str = "campusai_super_secret_jwt_key_change_in_production_2026"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # Database
    DATABASE_URL: str = "sqlite:///./campusai.db"

    # Vector Storage
    CHROMA_PERSIST_DIR: str = "./chroma_db"
    COLLECTION_NAME: str = "campusai_knowledge_base"

    # AI Configuration: 'mock', 'gemini', 'openai'
    AI_PROVIDER: str = "mock"
    GEMINI_API_KEY: str = ""
    OPENAI_API_KEY: str = ""
    
    # Model Names
    GEMINI_MODEL: str = "gemini-1.5-flash"
    GEMINI_EMBED_MODEL: str = "models/text-embedding-004"
    OPENAI_MODEL: str = "gpt-4o-mini"
    OPENAI_EMBED_MODEL: str = "text-embedding-3-small"

    # RAG Settings
    CHUNK_SIZE: int = 600
    CHUNK_OVERLAP: int = 100
    TOP_K_RESULTS: int = 4
    SIMILARITY_THRESHOLD: float = 0.35

    # Seed credentials
    ADMIN_EMAIL: str = "admin@campus.edu"
    ADMIN_PASSWORD: str = "admin123"
    STUDENT_EMAIL: str = "student@campus.edu"
    STUDENT_PASSWORD: str = "student123"

    # CORS
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://localhost:8000",
        "*"
    ]

    model_config = SettingsConfigDict(env_file=".env", extra="allow")

settings = Settings()
