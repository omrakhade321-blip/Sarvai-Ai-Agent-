"""
Secure Document Wallet & OCR Intelligence API
Enables citizens to inspect, manage, and consent-authorize verified identity,
caste, income, and educational documents for government applications.
"""

from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from pydantic import BaseModel
from app.services.document_wallet_service import document_wallet_service
from app.services.services_directory import services_directory

router = APIRouter(prefix="/wallet", tags=["Citizen Document Wallet & OCR"])

class ToggleConsentRequest(BaseModel):
    document_id: str
    consent_granted: bool

class CheckServiceReadinessRequest(BaseModel):
    service_id: str

@router.get("")
def get_wallet():
    """Returns all verified documents in the citizen's secure wallet."""
    return {
        "status": "success",
        "documents": document_wallet_service.get_wallet_documents()
    }

@router.post("/consent")
def update_document_consent(req: ToggleConsentRequest):
    """Enables or disables consent for a specific document."""
    doc = document_wallet_service.toggle_consent(req.document_id, req.consent_granted)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found in wallet")
    return {
        "status": "success",
        "document": doc
    }

@router.post("/check-service")
def check_service_readiness(req: CheckServiceReadinessRequest):
    """Checks whether citizen has all required documents ready in wallet for a chosen service."""
    service = services_directory.get_service(req.service_id)
    if not service:
        raise HTTPException(status_code=404, detail=f"Service '{req.service_id}' not found")

    readiness = document_wallet_service.check_service_prerequisites(service.get("required_documents", []))
    return {
        "status": "success",
        "service_title": service["title"],
        "portal_url": service["portal_url"],
        "readiness": readiness
    }

@router.post("/upload")
async def upload_document_to_wallet(
    file: UploadFile = File(...)
):
    """Uploads document, runs OCR classification, and stores it in secure wallet."""
    content = await file.read()
    new_doc = document_wallet_service.process_uploaded_document(
        filename=file.filename,
        content_type=file.content_type or "application/octet-stream",
        file_bytes=content
    )
    return {
        "status": "success",
        "message": f"Document '{file.filename}' successfully scanned via OCR and added to wallet.",
        "document": new_doc
    }

