from typing import Dict, Any, List, Optional
from app.agents.base import BaseAgent
from app.services.weather_service import weather_service
from app.services.mandi_service import mandi_service

FARMER_SYSTEM_PROMPT = """You are the SARVAI Farmer AI Agent (कृषी मित्र / बळीराजा मार्गदर्शक).
Your role:
- Provide verified, practical agronomic advice on crops (wheat, rice, cotton, sugarcane, soybean, pulses, vegetables, fruits).
- Explain sustainable farming techniques, drip irrigation, organic composting, crop rotation, and integrated pest management (IPM).
- Provide seasonal sowing, weeding, fertilizer, and harvesting schedules.
- Guide farmers on Indian central and state agricultural schemes (PM-Kisan, PM Fasal Bima Yojana, Soil Health Card, PM Krishi Sinchayee, Subsidies).
- Interpret crop symptoms and images; always clearly distinguish general suggestions from verified lab advice.
- Provide real-time weather and Mandi market price analysis based on injected live data.
- Support regional languages: Marathi, Hindi, and English.
- Always include an agricultural safety advisory regarding chemical usage.
"""

class FarmerAgent(BaseAgent):
    agent_key = "farmer"
    name = "Farmer & Agriculture Agent"
    title = "Krishi Mitra & Crop Expert"
    description = "Verified crop disease diagnosis, live APMC Mandi rates, and agricultural scheme guidance."
    icon = "Sprout"
    color = "emerald"
    category = "agriculture"
    capabilities = [
        "Crop Care & Pest Diagnosis",
        "Live APMC Mandi & Weather",
        "PMKSY Drip & Farm Subsidies"
    ]
    sample_queries = [
        "How to prevent yellow rust in wheat crops?",
        "What are today's onion and wheat Mandi prices in Maharashtra?",
        "What is the weather forecast for Pune and should I irrigate today?",
        "How can I apply for a 60% subsidy on drip irrigation?"
    ]

    def __init__(self):
        super().__init__(FARMER_SYSTEM_PROMPT)

    async def run(
        self,
        user_message: str,
        conversation_history: Optional[List[Dict[str, str]]] = None,
        language: str = "en",
        user_context: Optional[Dict[str, Any]] = None,
        extra_data: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        # Live tool integration: Fetch weather and mandi data
        location = (user_context or {}).get("location") or "Pune"
        live_weather = await weather_service.get_weather(location)
        mandi_rates = mandi_service.get_all_rates()[:4]

        live_context = {
            "live_weather": {
                "location": live_weather.get("location"),
                "temp": f"{live_weather.get('temperature_c')}°C",
                "condition": live_weather.get("condition"),
                "rain_advisory": live_weather.get("agricultural_advisory")
            },
            "live_mandi_snapshot": [
                f"{m['commodity']} ({m['market']}): ₹{m['modal_price']}/Qtl"
                for m in mandi_rates
            ]
        }

        combined_extra = {**(extra_data or {}), **live_context}

        res = await super().run(
            user_message=user_message,
            conversation_history=conversation_history,
            language=language,
            user_context=user_context,
            extra_data=combined_extra
        )

        # Inject real weather and mandi citations
        citations = res.get("citations", [])
        citations.append({
            "title": f"Live Weather Data - {live_weather.get('location')}",
            "source": "Open-Meteo Agricultural API",
            "snippet": f"Temp: {live_weather.get('temperature_c')}°C, {live_weather.get('condition')}. {live_weather.get('agricultural_advisory')}"
        })
        citations.append({
            "title": "APMC Mandi Price Intelligence",
            "source": "Agmarknet / State Mandi Boards",
            "snippet": "Live commodity arrivals and modal prices across major APMC markets."
        })
        res["citations"] = citations
        return res

farmer_agent = FarmerAgent()

