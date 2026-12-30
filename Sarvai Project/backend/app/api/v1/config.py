from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.core.config import settings
from app.api.v1.auth import get_current_user
from app.models.user import User

router = APIRouter(prefix="/config", tags=["API Configuration"])

class ProviderConfigRequest(BaseModel):
    llm_provider: Optional[str] = None
    gemini_api_key: Optional[str] = None
    openai_api_key: Optional[str] = None

@router.get("/")
def get_provider_status(current_user: User = Depends(get_current_user)):
    return {
        "active_provider": settings.LLM_PROVIDER,
        "gemini_has_key": bool(settings.GEMINI_API_KEY),
        "openai_has_key": bool(settings.OPENAI_API_KEY),
        "available_providers": ["gemini", "openai", "mock"]
    }

@router.post("/")
def update_provider_config(
    cfg: ProviderConfigRequest,
    current_user: User = Depends(get_current_user)
):
    if cfg.llm_provider:
        settings.LLM_PROVIDER = cfg.llm_provider.lower()
    if cfg.gemini_api_key is not None:
        settings.GEMINI_API_KEY = cfg.gemini_api_key.strip()
    if cfg.openai_api_key is not None:
        settings.OPENAI_API_KEY = cfg.openai_api_key.strip()

    return {
        "message": "AI Provider configuration updated successfully.",
        "active_provider": settings.LLM_PROVIDER,
        "gemini_has_key": bool(settings.GEMINI_API_KEY),
        "openai_has_key": bool(settings.OPENAI_API_KEY)
    }

