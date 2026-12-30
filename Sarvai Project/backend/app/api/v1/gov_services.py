"""
Universal Government Services API
Provides dynamic discovery, domain search, document requirements, and workflow planning
for all Central & State government services.
"""

from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, Query, HTTPException, status
from pydantic import BaseModel
from app.services.services_directory import services_directory
from app.services.domain_search_engine import domain_search_engine
from app.services.document_wallet_service import document_wallet_service

router = APIRouter(prefix="/gov-services", tags=["Universal Government Services"])

class SearchServicesRequest(BaseModel):
    query: str
    category: Optional[str] = None
    language: str = "en"

@router.get("")
def list_services(
    query: Optional[str] = Query(None, description="Search keyword or scheme name"),
    category: Optional[str] = Query(None, description="Category filter"),
    level: Optional[str] = Query(None, description="Central or State filter")
):
    """Lists verified Central and State government services with dynamic filtering."""
    results = services_directory.search(query=query or "", category=category, level=level)
    return {
        "status": "success",
        "count": len(results),
        "services": results
    }

@router.get("/categories")
def get_categories():
    """Returns all available government service categories."""
    return {
        "status": "success",
        "categories": services_directory.get_categories()
    }

@router.get("/{service_id}")
def get_service_details(service_id: str):
    """Returns complete service metadata, eligibility, documents required, and official portal."""
    service = services_directory.get_service(service_id)
    if not service:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Service '{service_id}' not found")
    
    # Check document wallet readiness
    readiness = document_wallet_service.check_service_prerequisites(service.get("required_documents", []))
    
    return {
        "status": "success",
        "service": service,
        "wallet_readiness": readiness
    }

@router.post("/search")
def search_services_nl(req: SearchServicesRequest):
    """Accurate natural language domain-based search for government schemes & services."""
    res = domain_search_engine.process_query(req.query, language=req.language)
    return {
        "status": "success",
        "result": res
    }

