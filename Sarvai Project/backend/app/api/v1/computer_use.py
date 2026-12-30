"""
Real Computer Use Agent API Endpoints
Connects frontend dashboard to authorized desktop automation, live screen streaming,
and safety control checkpoints.
"""

from typing import Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from app.services.computer_use_service import computer_use_agent
from app.services.services_directory import services_directory
from app.services.document_wallet_service import document_wallet_service

router = APIRouter(prefix="/computer-use", tags=["AI Computer Use Agent"])

class AuthorizeRequest(BaseModel):
    user_id: Optional[int] = 1
    grant_screen_access: bool = True
    grant_control_access: bool = True

class StartTaskRequest(BaseModel):
    task_instruction: str
    service_id: Optional[str] = None
    portal_url: Optional[str] = None

@router.post("/authorize")
def authorize_computer_access(req: AuthorizeRequest):
    """Citizen grants explicit permission for laptop screen inspection and safe automation."""
    if not req.grant_screen_access or not req.grant_control_access:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Screen and control access permissions are required to operate the Computer Use Agent."
        )
    result = computer_use_agent.authorize_access(user_id=req.user_id or 1)
    return {
        "status": "success",
        "result": result
    }

@router.get("/status")
def get_computer_use_status():
    """Returns live screen snapshot, current step progress, active logs, and human checkpoints."""
    return {
        "status": "success",
        "agent": computer_use_agent.get_status()
    }

@router.post("/start")
def start_computer_task(req: StartTaskRequest):
    """Launches the automated multi-step workflow on the official portal."""
    service_data = None
    if req.service_id:
        service_data = services_directory.get_service(req.service_id)

    wallet_data = {
        "documents": document_wallet_service.get_wallet_documents()
    }

    res = computer_use_agent.start_workflow(
        task_instruction=req.task_instruction,
        service_id=req.service_id,
        service_data=service_data,
        wallet_data=wallet_data
    )
    return res

@router.post("/pause")
def pause_computer_task():
    """Pauses the running desktop agent."""
    return computer_use_agent.pause_task()

@router.post("/resume")
def resume_computer_task():
    """Resumes the paused desktop agent."""
    return computer_use_agent.resume_task()

@router.post("/stop")
def stop_computer_task():
    """Immediately stops and cancels the desktop workflow."""
    return computer_use_agent.stop_task()

@router.post("/screenshot")
def capture_live_screenshot():
    """Grabs a real-time live screenshot from the citizen's laptop screen."""
    b64 = computer_use_agent.capture_screen()
    return {
        "status": "success",
        "screenshot": b64
    }

