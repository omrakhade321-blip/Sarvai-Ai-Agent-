import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text
from app.core.database import Base

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=True, index=True)
    action = Column(String(100), nullable=False)
    ip_address = Column(String(50), nullable=True)
    details = Column(Text, default="{}")  # JSON metadata
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)


class APIIntegration(Base):
    __tablename__ = "api_integrations"

    id = Column(Integer, primary_key=True, index=True)
    provider_name = Column(String(50), unique=True, nullable=False)  # gemini, openai, open-meteo, mandi, etc.
    is_enabled = Column(Boolean, default=True)
    status = Column(String(50), default="active")  # active, warning, inactive
    last_tested = Column(DateTime, default=datetime.datetime.utcnow)
    config_json = Column(Text, default="{}")

