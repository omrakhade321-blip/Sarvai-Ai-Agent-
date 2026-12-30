from typing import Optional
from datetime import datetime
from pydantic import BaseModel

class ReminderCreate(BaseModel):
    title: str
    description: Optional[str] = None
    reminder_time: datetime
    category: Optional[str] = "general"

class ReminderOut(BaseModel):
    id: int
    user_id: int
    title: str
    description: Optional[str]
    reminder_time: datetime
    category: str
    is_completed: bool
    created_at: datetime

    class Config:
        from_attributes = True

class NotificationOut(BaseModel):
    id: int
    user_id: int
    title: str
    message: str
    category: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

