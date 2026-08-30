import json
import uuid
from typing import List, Optional
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models.conversation import Conversation
from app.models.message import Message, MessageRole
from app.models.user import User
from app.schemas.chat import AskRequest, AskResponse, SourceItem, ConversationDetailOut, MessageOut
from app.rag.vector_store import vector_store
from app.rag.generator import AnswerGenerator

generator = AnswerGenerator()

class ChatService:
    @classmethod
    def ask(cls, db: Session, user: User, req: AskRequest) -> AskResponse:
        question = req.question.strip()
        if not question:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Please provide a valid question."
            )

        # 1. Get or create conversation
        if req.conversation_id:
            conversation = db.query(Conversation).filter(
                Conversation.id == req.conversation_id,
                Conversation.user_id == user.id
            ).first()
            if not conversation:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Conversation not found."
                )
        else:
            # Generate title from first 35 chars of question
            title = question[:40] + "..." if len(question) > 40 else question
            conversation = Conversation(
                id=str(uuid.uuid4()),
                user_id=user.id,
                title=title
            )
            db.add(conversation)
            db.commit()
            db.refresh(conversation)

        # 2. Store User message
        user_msg = Message(
            id=str(uuid.uuid4()),
            conversation_id=conversation.id,
            role=MessageRole.USER,
            content=question
        )
        db.add(user_msg)
        db.commit()

        # 3. Vector Similarity Search in Knowledge Base
        retrieved_chunks = vector_store.search(question, top_k=4)

        # 4. Generate Answer via RAG
        answer_text, sources, is_unknown = generator.generate_answer(question, retrieved_chunks)

        # 5. Store Assistant message
        sources_dicts = [s.model_dump() for s in sources]
        assistant_msg = Message(
            id=str(uuid.uuid4()),
            conversation_id=conversation.id,
            role=MessageRole.ASSISTANT,
            content=answer_text,
            sources_json=json.dumps(sources_dicts) if sources_dicts else None
        )
        db.add(assistant_msg)
        db.commit()
        db.refresh(assistant_msg)

        return AskResponse(
            conversation_id=conversation.id,
            message_id=assistant_msg.id,
            answer=answer_text,
            sources=sources,
            is_unknown=is_unknown
        )

    @classmethod
    def list_conversations(cls, db: Session, user: User) -> List[Conversation]:
        return db.query(Conversation).filter(
            Conversation.user_id == user.id
        ).order_by(Conversation.updated_at.desc()).all()

    @classmethod
    def get_conversation_detail(cls, db: Session, user: User, conv_id: str) -> ConversationDetailOut:
        conversation = db.query(Conversation).filter(
            Conversation.id == conv_id,
            Conversation.user_id == user.id
        ).first()

        if not conversation:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conversation not found."
            )

        messages_out = []
        for msg in conversation.messages:
            sources_list = []
            if msg.sources_json:
                try:
                    raw_sources = json.loads(msg.sources_json)
                    sources_list = [SourceItem(**s) for s in raw_sources]
                except Exception:
                    pass

            messages_out.append(MessageOut(
                id=msg.id,
                role=msg.role,
                content=msg.content,
                sources=sources_list,
                feedback=msg.feedback,
                created_at=msg.created_at
            ))

        return ConversationDetailOut(
            id=conversation.id,
            title=conversation.title,
            created_at=conversation.created_at,
            updated_at=conversation.updated_at,
            message_count=len(messages_out),
            messages=messages_out
        )

    @classmethod
    def delete_conversation(cls, db: Session, user: User, conv_id: str) -> bool:
        conv = db.query(Conversation).filter(
            Conversation.id == conv_id,
            Conversation.user_id == user.id
        ).first()

        if not conv:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conversation not found."
            )

        db.delete(conv)
        db.commit()
        return True

    @classmethod
    def update_feedback(cls, db: Session, user: User, message_id: str, feedback: str) -> bool:
        msg = db.query(Message).join(Conversation).filter(
            Message.id == message_id,
            Conversation.user_id == user.id
        ).first()

        if not msg:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found.")

        msg.feedback = feedback
        db.commit()
        return True
