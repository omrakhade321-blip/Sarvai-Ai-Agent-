from fastapi import APIRouter, Query
from app.services.weather_service import weather_service

router = APIRouter(prefix="/weather", tags=["Live Weather API"])

@router.get("/")
@router.get("/current")
async def get_live_weather(location: str = Query("Pune", description="City or district name")):
    data = await weather_service.get_weather(location)
    return data

