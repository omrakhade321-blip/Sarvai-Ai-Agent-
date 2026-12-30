from typing import Optional
from fastapi import APIRouter, Query
from app.services.mandi_service import mandi_service

router = APIRouter(prefix="/mandi", tags=["Live Mandi Market Rates"])

@router.get("/rates")
def get_mandi_rates(
    query: Optional[str] = Query(None, description="Commodity or Market keyword"),
    state: Optional[str] = Query(None, description="Filter by state")
):
    rates = mandi_service.get_all_rates(query=query, state=state)
    return {"rates": rates, "total": len(rates)}

