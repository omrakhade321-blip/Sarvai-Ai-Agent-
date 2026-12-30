from typing import Dict, Any, List, Optional
from app.services.llm_provider import get_llm_provider

class BaseAgent:
    agent_key: str = "base"
    name: str = "Base Agent"
    title: str = "General Assistant"
    description: str = "Base AI Agent"
    icon: str = "Bot"
    color: str = "blue"
    category: str = "general"
    capabilities: List[str] = []
    sample_queries: List[str] = []

    def __init__(self, system_prompt: str):
        self.system_prompt = system_prompt

    async def run(
        self,
        user_message: str,
        conversation_history: Optional[List[Dict[str, str]]] = None,
        language: str = "en",
        user_context: Optional[Dict[str, Any]] = None,
        extra_data: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        provider = get_llm_provider()
        
        # Enrich system prompt with user context
        enriched_prompt = self.system_prompt
        if user_context:
            enriched_prompt += f"\n\nUser Context:\n"
            if user_context.get("name"):
                enriched_prompt += f"- Name: {user_context['name']}\n"
            if user_context.get("location"):
                enriched_prompt += f"- Location: {user_context['location']}\n"
            if user_context.get("memories"):
                enriched_prompt += f"- Prior User Knowledge: {user_context['memories']}\n"

        if extra_data:
            enriched_prompt += f"\n\nReal-time Tool Data / Live Inputs:\n{extra_data}\n"

        response = await provider.generate_response(
            system_prompt=enriched_prompt,
            user_message=user_message,
            conversation_history=conversation_history,
            language=language
        )
        return response

