from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel

class UserPreferenceBase(BaseModel):
    dark_mode: bool = False
    text_size: str = "normal"  # normal, large, x-large
    high_contrast: bool = False
    voice_enabled: bool = False
    simple_mode: bool = False
    auto_read: bool = False

class UserPreferenceUpdate(UserPreferenceBase):
    pass

class UserPreferenceOut(UserPreferenceBase):
    id: int
    user_id: int
    updated_at: datetime

    class Config:
        from_attributes = True

class UserRegister(BaseModel):
    email: str
    password: str
    full_name: str
    preferred_language: str = "en"  # en, hi, mr
    age_group: Optional[str] = "adult"
    professions: List[str] = []
    location: Optional[str] = "India"
    accessibility_prefs: Optional[Dict[str, Any]] = None

class UserLogin(BaseModel):
    email: str
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    preferred_language: Optional[str] = None
    age_group: Optional[str] = None
    professions: Optional[List[str]] = None
    location: Optional[str] = None
    accessibility_prefs: Optional[Dict[str, Any]] = None

class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    preferred_language: str
    age_group: Optional[str]
    professions: List[str] = []
    location: Optional[str]
    is_admin: bool
    is_active: bool
    created_at: datetime
    preferences: Optional[UserPreferenceOut] = None

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

class UserMemoryCreate(BaseModel):
    category: str = "general"
    key: str
    value: str
    consent_granted: bool = True

class UserMemoryOut(BaseModel):
    id: int
    user_id: int
    category: str
    key: str
    value: str
    consent_granted: bool
    created_at: datetime

    class Config:
        from_attributes = True
