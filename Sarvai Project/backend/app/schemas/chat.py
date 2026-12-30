from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel

class ChatMessageRequest(BaseModel):
    message: str
    conversation_id: Optional[int] = None
    forced_agent: Optional[str] = None  # None for auto-orchestration, or 'student', 'farmer', etc.
    language: Optional[str] = None  # en, hi, mr
    attachments: Optional[List[int]] = None  # Document IDs attached to this prompt

class CitationItem(BaseModel):
    title: str
    source: str
    snippet: Optional[str] = None
    url: Optional[str] = None

class MemorySuggestion(BaseModel):
    key: str
    value: str
    category: str

class ChatMessageResponse(BaseModel):
    message_id: int
    conversation_id: int
    sender: str
    content: str
    agent_type: str
    agent_name: str
    routed_by_orchestrator: bool
    citations: List[CitationItem] = []
    follow_ups: List[str] = []
    memories_detected: List[MemorySuggestion] = []
    action_card: Optional[Dict[str, Any]] = None
    created_at: datetime

class MessageOut(BaseModel):
    id: int
    conversation_id: int
    sender: str
    content: str
    agent_type: str
    routed_by_orchestrator: bool
    citations: List[Any] = []
    follow_ups: List[str] = []
    action_card: Optional[Dict[str, Any]] = None
    created_at: datetime

    class Config:
        from_attributes = True

class ConversationOut(BaseModel):
    id: int
    title: str
    agent_type: str
    created_at: datetime
    updated_at: datetime
    messages: List[MessageOut] = []

    class Config:
        from_attributes = True

class FeedbackCreate(BaseModel):
    message_id: int
    rating: int  # 1 to 5
    comments: Optional[str] = None

