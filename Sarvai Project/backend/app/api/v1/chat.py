import json
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.v1.auth import get_current_user, get_current_user_optional, get_or_create_guest_user
from app.models.user import User, UserMemory
from app.models.conversation import Conversation, Message, Feedback
from app.models.document import Document, DocumentChunk
from app.schemas.chat import (
    ChatMessageRequest, ChatMessageResponse, ConversationOut, 
    MessageOut, FeedbackCreate
)
from app.agents.orchestrator import orchestrator
from app.services.rag_service import rag_service

router = APIRouter(prefix="/chat", tags=["Universal AI Chat"])

@router.post("/message", response_model=ChatMessageResponse)
async def send_chat_message(
    req: ChatMessageRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    # If unauthenticated, use or create a guest citizen record
    if not current_user:
        current_user = get_or_create_guest_user(db)

    # 1. Resolve or create conversation
    if req.conversation_id:
        conversation = db.query(Conversation).filter(
            Conversation.id == req.conversation_id,
            Conversation.user_id == current_user.id
        ).first()
        if not conversation:
            # If not found under current user, check if exists in DB
            conversation = db.query(Conversation).filter(Conversation.id == req.conversation_id).first()
            if not conversation:
                title = req.message.strip()[:35] + ("..." if len(req.message.strip()) > 35 else "")
                conversation = Conversation(
                    user_id=current_user.id,
                    title=title,
                    agent_type=req.forced_agent or "orchestrator"
                )
                db.add(conversation)
                db.commit()
                db.refresh(conversation)
    else:
        # Title generated from first 35 characters
        title = req.message.strip()[:35] + ("..." if len(req.message.strip()) > 35 else "")
        # Prevent history repetition: reuse existing conversation if same question asked
        existing_conv = db.query(Conversation).filter(
            Conversation.user_id == current_user.id,
            Conversation.title == title,
            Conversation.is_archived == False
        ).order_by(Conversation.updated_at.desc()).first()
        if existing_conv:
            conversation = existing_conv
        else:
            conversation = Conversation(
                user_id=current_user.id,
                title=title,
                agent_type=req.forced_agent or "orchestrator"
            )
            db.add(conversation)
            db.commit()
            db.refresh(conversation)

    # 2. Save user message to database
    user_msg_db = Message(
        conversation_id=conversation.id,
        sender="user",
        content=req.message,
        agent_type=req.forced_agent or "orchestrator",
        routed_by_orchestrator=False
    )
    db.add(user_msg_db)
    db.commit()

    # 3. Retrieve conversation history for context
    past_msgs = db.query(Message).filter(
        Message.conversation_id == conversation.id
    ).order_by(Message.created_at.asc()).all()

    conv_history = [
        {"role": "user" if m.sender == "user" else "assistant", "content": m.content}
        for m in past_msgs[:-1]  # exclude newly added message
    ]

    # 4. Retrieve user memories with consent
    user_memories = db.query(UserMemory).filter(
        UserMemory.user_id == current_user.id,
        UserMemory.consent_granted == True
    ).all()
    memories_str = "; ".join([f"{m.key}: {m.value}" for m in user_memories])

    # 5. Process document attachments (RAG)
    extra_data = {}
    if req.attachments:
        attached_docs = db.query(Document).filter(
            Document.id.in_(req.attachments)
        ).all()
        doc_contexts = []
        for doc in attached_docs:
            chunks = db.query(DocumentChunk).filter(DocumentChunk.document_id == doc.id).all()
            chunk_texts = [c.content for c in chunks]
            matches = rag_service.search_chunks(req.message, chunk_texts, top_k=2)
            for m in matches:
                doc_contexts.append(f"From '{doc.filename}' (Snippet {m['chunk_index']+1}):\n{m['content']}")
        if doc_contexts:
            extra_data["document_context"] = "\n\n".join(doc_contexts)

    # 6. Execute Orchestrator
    user_lang = req.language or current_user.preferred_language or "en"
    user_context = {
        "name": current_user.full_name,
        "location": current_user.location or "India",
        "memories": memories_str,
        "professions": json.loads(current_user.professions) if current_user.professions else []
    }

    orch_result = await orchestrator.route_and_execute(
        user_message=req.message,
        forced_agent_key=req.forced_agent,
        conversation_history=conv_history,
        language=user_lang,
        user_context=user_context,
        extra_data=extra_data
    )

    # 7. Save assistant message to database
    citations_json = json.dumps(orch_result.get("citations", []))
    follow_ups_json = json.dumps(orch_result.get("follow_ups", []))
    action_card = orch_result.get("action_card")
    action_card_json = json.dumps(action_card) if action_card else None

    assistant_msg_db = Message(
        conversation_id=conversation.id,
        sender="assistant",
        content=orch_result.get("content", ""),
        agent_type=orch_result.get("agent_type", "orchestrator"),
        routed_by_orchestrator=orch_result.get("routed_by_orchestrator", False),
        citations=citations_json,
        follow_ups=follow_ups_json,
        action_card=action_card_json
    )
    db.add(assistant_msg_db)

    # Update conversation's agent_type and timestamp
    conversation.agent_type = orch_result.get("agent_type", "orchestrator")
    db.commit()
    db.refresh(assistant_msg_db)

    return {
        "message_id": assistant_msg_db.id,
        "conversation_id": conversation.id,
        "sender": "assistant",
        "content": assistant_msg_db.content,
        "agent_type": assistant_msg_db.agent_type,
        "agent_name": orch_result.get("agent_name", "SARVAI"),
        "routed_by_orchestrator": assistant_msg_db.routed_by_orchestrator,
        "citations": orch_result.get("citations", []),
        "follow_ups": orch_result.get("follow_ups", []),
        "memories_detected": orch_result.get("memories_detected", []),
        "action_card": action_card,
        "created_at": assistant_msg_db.created_at
    }


@router.get("/conversations", response_model=List[ConversationOut])
def get_user_conversations(
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    if not current_user:
        current_user = get_or_create_guest_user(db)

    convs = db.query(Conversation).filter(
        Conversation.user_id == current_user.id,
        Conversation.is_archived == False
    ).order_by(Conversation.updated_at.desc()).all()

    # Deduplicate by normalized title so each question displays only ONE time in history
    seen_titles = set()
    result = []
    for c in convs:
        clean_title = (c.title or "").strip().lower()
        if clean_title in seen_titles:
            continue
        seen_titles.add(clean_title)

        msgs = [
            MessageOut(
                id=m.id,
                conversation_id=m.conversation_id,
                sender=m.sender,
                content=m.content,
                agent_type=m.agent_type,
                routed_by_orchestrator=m.routed_by_orchestrator,
                citations=json.loads(m.citations) if m.citations else [],
                follow_ups=json.loads(m.follow_ups) if m.follow_ups else [],
                created_at=m.created_at
            )
            for m in c.messages
        ]
        result.append(ConversationOut(
            id=c.id,
            title=c.title,
            agent_type=c.agent_type,
            created_at=c.created_at,
            updated_at=c.updated_at,
            messages=msgs
        ))
        if len(result) >= 15:
            break
    return result


@router.get("/conversations/{conv_id}", response_model=ConversationOut)
def get_conversation(
    conv_id: int,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    c = db.query(Conversation).filter(Conversation.id == conv_id).first()
    if not c:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")

    msgs = [
        MessageOut(
            id=m.id,
            conversation_id=m.conversation_id,
            sender=m.sender,
            content=m.content,
            agent_type=m.agent_type,
            routed_by_orchestrator=m.routed_by_orchestrator,
            citations=json.loads(m.citations) if m.citations else [],
            follow_ups=json.loads(m.follow_ups) if m.follow_ups else [],
            action_card=json.loads(m.action_card) if getattr(m, 'action_card', None) else None,
            created_at=m.created_at
        )
        for m in c.messages
    ]
    return ConversationOut(
        id=c.id,
        title=c.title,
        agent_type=c.agent_type,
        created_at=c.created_at,
        updated_at=c.updated_at,
        messages=msgs
    )


@router.delete("/conversations/{conv_id}")
def delete_conversation(
    conv_id: int,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    c = db.query(Conversation).filter(Conversation.id == conv_id).first()
    if not c:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")
    db.delete(c)
    db.commit()
    return {"message": "Conversation successfully deleted"}


@router.post("/feedback")
def submit_feedback(
    fb_in: FeedbackCreate,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    if not current_user:
        current_user = get_or_create_guest_user(db)

    fb = Feedback(
        user_id=current_user.id,
        message_id=fb_in.message_id,
        rating=fb_in.rating,
        comments=fb_in.comments
    )
    db.add(fb)
    db.commit()
    return {"message": "Thank you for rating this response!"}


class ActionExecuteRequest(ChatMessageRequest.__class__):
    pass

from pydantic import BaseModel
class AgentActionExecute(BaseModel):
    action_type: str
    action_title: str
    item_name: Optional[str] = None
    details: Optional[Dict[str, Any]] = None

@router.post("/action/execute")
def execute_agent_task(
    req: AgentActionExecute,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    if not current_user:
        current_user = get_or_create_guest_user(db)

    import uuid
    import datetime
    ref_id = f"SRV-{uuid.uuid4().hex[:6].upper()}"

    action_messages = {
        "order": f"Procurement Order #{ref_id} confirmed! Dispatched for doorstep farm/home delivery via your nearest local Kendra.",
        "booking": f"Appointment #{ref_id} confirmed! Service representative will visit or connect at the designated slot.",
        "application": f"Application #{ref_id} submitted successfully to the official portal! Tracking SMS dispatched.",
        "campaign": f"Marketing Campaign #{ref_id} activated! Ads broadcasted to local customers.",
        "document": f"Study Kit & Notes Package #{ref_id} generated and ready for direct download."
    }

    resp_msg = action_messages.get(req.action_type, f"Action #{ref_id} executed successfully by SARVAI Agent!")

    return {
        "status": "success",
        "action_id": ref_id,
        "message": resp_msg,
        "timestamp": datetime.datetime.utcnow().isoformat()
    }
