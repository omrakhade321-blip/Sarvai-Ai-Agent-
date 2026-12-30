import pytest
from app.agents.orchestrator import orchestrator

@pytest.mark.asyncio
async def test_orchestrator_farmer_intent():
    query = "What is the best pesticide for wheat rust and what is the market price in Lasalgaon?"
    agent_key, confidence = orchestrator.detect_intent(query)
    assert agent_key == "farmer"
    assert confidence > 0.3

@pytest.mark.asyncio
async def test_orchestrator_student_intent():
    query = "Can you explain how Newton's laws work and make a study timetable for my physics exam?"
    agent_key, confidence = orchestrator.detect_intent(query)
    assert agent_key == "student"
    assert confidence > 0.3

@pytest.mark.asyncio
async def test_orchestrator_business_intent():
    query = "How to write marketing copy for Diwali sale in my shop and analyze sales in excel?"
    agent_key, confidence = orchestrator.detect_intent(query)
    assert agent_key == "business"

@pytest.mark.asyncio
async def test_orchestrator_senior_intent():
    query = "Where can I submit my digital life certificate for EPS-95 pension and get old age support?"
    agent_key, confidence = orchestrator.detect_intent(query)
    assert agent_key == "senior"

@pytest.mark.asyncio
async def test_orchestrator_execution():
    res = await orchestrator.route_and_execute(
        user_message="I have 5 acres of onion crops in Nashik, what is the best fertilizer?",
        forced_agent_key=None,
        language="en"
    )
    assert res is not None
    assert "content" in res
    assert res["agent_type"] == "farmer"
    assert len(res["citations"]) > 0
    assert len(res["follow_ups"]) > 0

