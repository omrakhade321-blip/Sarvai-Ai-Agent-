import pytest
from app.services.weather_service import weather_service
from app.services.mandi_service import mandi_service
from app.services.rag_service import rag_service

@pytest.mark.asyncio
async def test_weather_service():
    weather = await weather_service.get_weather("Pune")
    assert weather is not None
    assert "temperature_c" in weather
    assert "agricultural_advisory" in weather
    assert weather["temperature_c"] > -10

def test_mandi_service():
    rates = mandi_service.get_all_rates()
    assert len(rates) > 0
    onion = mandi_service.get_commodity_summary("Onion")
    assert onion is not None
    assert onion["modal_price"] > 0

def test_rag_chunking_and_search():
    sample_text = (
        "Pradhan Mantri Fasal Bima Yojana (PMFBY) aims to provide comprehensive insurance cover "
        "against failure of the crop thus helping in stabilising the income of the farmers. "
        "The scheme covers all Food & Oilseeds crops and Annual Commercial / Horticultural Crops "
        "for which past yield data is available. The premium rate for Kharif crops is 2%, for Rabi crops is 1.5%."
    )
    chunks = rag_service.chunk_text(sample_text, chunk_size=150, overlap=30)
    assert len(chunks) >= 2

    matches = rag_service.search_chunks("What is the premium for Rabi crops?", chunks)
    assert len(matches) > 0
    assert "1.5%" in matches[0]["content"] or "Rabi" in matches[0]["content"]

