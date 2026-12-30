from fastapi import APIRouter
from typing import List
from app.schemas.agent import AgentInfo, AgentMarketplaceList
from app.agents.orchestrator import orchestrator

router = APIRouter(prefix="/agents", tags=["Agent Marketplace"])

@router.get("/", response_model=AgentMarketplaceList)
def list_available_agents():
    agent_cards = []

    # Add Central Orchestrator
    agent_cards.append(AgentInfo(
        key=orchestrator.agent_key,
        name=orchestrator.name,
        title=orchestrator.title,
        description=orchestrator.description,
        icon=orchestrator.icon,
        color=orchestrator.color,
        capabilities=[
            "Automatic Intent Routing",
            "Multi-Agent Coordination",
            "Trilingual (EN, HI, MR)"
        ],
        sample_queries=[
            "Help me write an application to my municipal corporation.",
            "Can you explain both physics concepts and current farming weather?",
            "What citizen welfare schemes are active in 2026?"
        ],
        category="core"
    ))

    # Add 8 specialized agents
    for key, ag in orchestrator.agents_map.items():
        agent_cards.append(AgentInfo(
            key=ag.agent_key,
            name=ag.name,
            title=ag.title,
            description=ag.description,
            icon=ag.icon,
            color=ag.color,
            capabilities=ag.capabilities,
            sample_queries=ag.sample_queries,
            category=ag.category
        ))

    return {"agents": agent_cards}

