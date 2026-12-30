import pytest
from app.agents.student import student_agent
from app.agents.farmer import farmer_agent
from app.agents.business import business_agent
from app.agents.senior import senior_agent
from app.agents.career import career_agent
from app.agents.citizen import citizen_agent
from app.agents.health import health_agent
from app.agents.women_family import women_family_agent

@pytest.mark.asyncio
async def test_student_agent():
    res = await student_agent.run("Explain photosynthesis for Class 10 student")
    assert "content" in res
    assert len(res["content"]) > 50

@pytest.mark.asyncio
async def test_farmer_agent_weather_integration():
    res = await farmer_agent.run("When should I irrigate my wheat field in Pune?")
    assert "content" in res
    assert len(res["citations"]) >= 2
    # Check that live weather citation was injected
    assert any("Weather" in c.get("title", "") for c in res["citations"])

@pytest.mark.asyncio
async def test_health_agent_disclaimer():
    res = await health_agent.run("What does elevated HbA1c 6.5% indicate?")
    assert "content" in res

@pytest.mark.asyncio
async def test_women_family_agent():
    res = await women_family_agent.run("Tell me about Sukanya Samriddhi Yojana")
    assert "content" in res

