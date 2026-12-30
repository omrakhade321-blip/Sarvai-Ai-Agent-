from typing import List
from pydantic import BaseModel

class AgentInfo(BaseModel):
    key: str
    name: str
    title: str
    description: str
    icon: str
    color: str
    capabilities: List[str]
    sample_queries: List[str]
    category: str

class AgentMarketplaceList(BaseModel):
    agents: List[AgentInfo]

