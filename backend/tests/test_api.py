import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database.database import engine, Base, SessionLocal
from seed_data import seed_initial_users, seed_college_documents

@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    admin_user, _ = seed_initial_users(db)
    seed_college_documents(db, admin_user)
    db.close()
    yield

def test_health():
    with TestClient(app) as client:
        res = client.get("/api/health")
        assert res.status_code == 200
        assert res.json()["status"] == "healthy"

def test_auth_and_chat_flow():
    with TestClient(app) as client:
        # 1. Login with demo student
        login_res = client.post("/api/auth/login", json={
            "email": "student@campus.edu",
            "password": "student123"
        })
        assert login_res.status_code == 200
        data = login_res.json()
        token = data["access_token"]
        assert token is not None

        headers = {"Authorization": f"Bearer {token}"}

        # 2. Get /me
        me_res = client.get("/api/auth/me", headers=headers)
        assert me_res.status_code == 200
        assert me_res.json()["email"] == "student@campus.edu"

        # 3. Ask RAG Question
        ask_res = client.post("/api/chat/ask", json={
            "question": "What is the minimum percentage required for B.Tech CSE?"
        }, headers=headers)
        assert ask_res.status_code == 200
        ask_data = ask_res.json()
        assert "answer" in ask_data
        assert "conversation_id" in ask_data
        assert len(ask_data["sources"]) > 0

        # 4. Check conversations list
        convs_res = client.get("/api/chat/conversations", headers=headers)
        assert convs_res.status_code == 200
        assert len(convs_res.json()) >= 1
