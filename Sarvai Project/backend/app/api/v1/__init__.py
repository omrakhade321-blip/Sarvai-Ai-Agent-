from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.chat import router as chat_router
from app.api.v1.agents import router as agents_router
from app.api.v1.documents import router as documents_router
from app.api.v1.users import router as users_router
from app.api.v1.reminders import router as reminders_router
from app.api.v1.weather import router as weather_router
from app.api.v1.mandi import router as mandi_router
from app.api.v1.admin import router as admin_router
from app.api.v1.config import router as config_router
from app.api.v1.civic_agent import router as civic_router
from app.api.v1.automation import router as automation_router
from app.api.v1.gov_services import router as gov_services_router
from app.api.v1.computer_use import router as computer_use_router
from app.api.v1.wallet import router as wallet_router

api_router = APIRouter()
api_router.include_router(auth_router)
api_router.include_router(chat_router)
api_router.include_router(agents_router)
api_router.include_router(documents_router)
api_router.include_router(users_router)
api_router.include_router(reminders_router)
api_router.include_router(weather_router)
api_router.include_router(mandi_router)
api_router.include_router(admin_router)
api_router.include_router(config_router)
api_router.include_router(civic_router)
api_router.include_router(automation_router)
api_router.include_router(gov_services_router)
api_router.include_router(computer_use_router)
api_router.include_router(wallet_router)

