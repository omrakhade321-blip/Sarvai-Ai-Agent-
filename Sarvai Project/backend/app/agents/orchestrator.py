import re
from typing import Dict, Any, List, Optional, Tuple
from app.agents.base import BaseAgent
from app.agents.student import student_agent
from app.agents.farmer import farmer_agent
from app.agents.business import business_agent
from app.agents.senior import senior_agent
from app.agents.career import career_agent
from app.agents.citizen import citizen_agent
from app.agents.health import health_agent
from app.agents.women_family import women_family_agent

ORCHESTRATOR_SYSTEM_PROMPT = """You are the SARVAI Central AI Orchestrator Agent (सर्वाइ मध्यवर्ती सूत्रधार).
Your mission is to deliver "One AI for Every Citizen" across India.
You understand the user's intent, coordinate between specialized domain agents, maintain conversational continuity, and offer personalized follow-up actions.
Respond clearly, respectfully, and effectively in the user's chosen language (English, Marathi, or Hindi).
"""

class CentralOrchestrator(BaseAgent):
    agent_key = "orchestrator"
    name = "Central Orchestrator"
    title = "Universal Intelligent Router"
    description = "Intelligently understands intent and connects citizens to the exact specialized agent needed."
    icon = "Cpu"
    color = "blue"
    category = "core"

    def __init__(self):
        super().__init__(ORCHESTRATOR_SYSTEM_PROMPT)
        self.agents_map: Dict[str, BaseAgent] = {
            "student": student_agent,
            "farmer": farmer_agent,
            "business": business_agent,
            "senior": senior_agent,
            "career": career_agent,
            "citizen": citizen_agent,
            "health": health_agent,
            "women_family": women_family_agent,
        }

    def detect_intent(self, text: str) -> Tuple[str, float]:
        """
        Detects the best matching specialized agent for a given query.
        Returns (agent_key, confidence_score).
        """
        t = text.lower()

        # Keyword weights and matching
        scores = {key: 0 for key in self.agents_map.keys()}

        # Farmer patterns
        farmer_words = [
            "crop", "farm", "kisan", "soil", "pest", "wheat", "cotton", "onion", "rain", 
            "fertilizer", "irrigation", "sowing", "mandi", "weather", "krishi", "agriculture",
            "बळीराजा", "शेतकरी", "पीक", "खते", "हवामान", "बाजारभाव", "कांदा", "ऊस", "गहू", "किसान", "खेती"
        ]
        for w in farmer_words:
            if w in t:
                scores["farmer"] += 2.5

        # Student patterns
        student_words = [
            "study", "exam", "student", "learn", "physics", "math", "chemistry", "biology",
            "concept", "college", "school", "quiz", "homework", "notes", "chapter", "code",
            "programming", "python", "java", "c++", "अभ्यास", "परीक्षा", "विद्यार्थी", "शिक्षण", "गणित"
        ]
        for w in student_words:
            if w in t:
                scores["student"] += 2.5

        # Business patterns
        business_words = [
            "business", "marketing", "sales", "ad", "customer", "shop", "store", "margin", 
            "revenue", "profit", "csv", "excel", "mudra", "msme", "udyam", "ecommerce",
            "दुकान", "व्यापार", "विक्री", "व्यवसाय", "ग्राहक", "नफा"
        ]
        for w in business_words:
            if w in t:
                scores["business"] += 2.5

        # Senior patterns
        senior_words = [
            "senior", "pension", "elderly", "old age", "jeevan pramaan", "eps-95", "scss", 
            "elderline", "retirement", "वयस्कर", "पेन्शन", "ज्येष्ठ नागरिक", "निवृत्तीवेतन"
        ]
        for w in senior_words:
            if w in t:
                scores["senior"] += 3.0

        # Career patterns
        career_words = [
            "resume", "interview", "job", "career", "internship", "cv", "hiring", "salary", 
            "fresher", "linkedin", "roadmap", "नोकरी", "करिअर", "मुलाखत", "रोजगार"
        ]
        for w in career_words:
            if w in t:
                scores["career"] += 2.5

        # Citizen patterns
        citizen_words = [
            "complaint", "grievance", "rti", "municipal", "ration", "aadhaar", "pan card", 
            "ayushman", "government", "scheme", "ward", "water supply", "electricity",
            "तक्रार", "योजना", "रेशन", "आधार", "महापालिका", "अर्ज", "शिकायत"
        ]
        for w in citizen_words:
            if w in t:
                scores["citizen"] += 2.5

        # Health patterns
        health_words = [
            "health", "doctor", "medicine", "symptom", "blood test", "bp", "sugar", "diabetes", 
            "hospital", "ambulance", "diet", "lifestyle", "heart", "आजार", "डॉक्टर", "आरोग्य", "दवाखाना"
        ]
        for w in health_words:
            if w in t:
                scores["health"] += 2.5

        # Women & family patterns
        women_words = [
            "women", "female", "daughter", "mother", "child", "sukanya", "maternal", "pregnancy", 
            "nutrition", "poshan", "shg", "mahila", "parenting", "महिला", "मुलगी", "कुटुंब", "अंगणवाडी", "आई"
        ]
        for w in women_words:
            if w in t:
                scores["women_family"] += 2.5

        # Find highest scoring agent
        best_agent = max(scores, key=scores.get)
        highest_score = scores[best_agent]

        if highest_score >= 2.0:
            return best_agent, round(min(highest_score / 10.0, 0.99), 2)
        
        return "orchestrator", 0.50

    def detect_memories(self, text: str) -> List[Dict[str, str]]:
        """
        Extracts preferences, demographic traits, and factual context from the prompt
        so the user can be asked for explicit consent to remember.
        """
        memories = []
        t = text.lower()

        # Check location
        loc_match = re.search(r'\b(in|at|near|from)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)', text)
        if loc_match:
            memories.append({
                "category": "location",
                "key": "user_city",
                "value": loc_match.group(2)
            })

        # Check farming context
        if "acre" in t or "farm" in t:
            acre_match = re.search(r'(\d+)\s*(?:acre|हेक्टर)', t)
            acres = acre_match.group(1) if acre_match else "smallholder"
            memories.append({
                "category": "agriculture",
                "key": "farm_holding",
                "value": f"{acres} acres"
            })

        # Check academic level
        if any(w in t for w in ["class 10", "class 12", "engineering", "btech", "bsc", "bcom"]):
            memories.append({
                "category": "education",
                "key": "academic_level",
                "value": "Higher Secondary / College Student"
            })

        # Check small business
        if any(w in t for w in ["my shop", "my store", "my business", "आमचे दुकान"]):
            memories.append({
                "category": "business",
                "key": "occupation",
                "value": "Retail Store / Small Business Owner"
            })

        return memories

    async def route_and_execute(
        self,
        user_message: str,
        forced_agent_key: Optional[str] = None,
        conversation_history: Optional[List[Dict[str, str]]] = None,
        language: str = "en",
        user_context: Optional[Dict[str, Any]] = None,
        extra_data: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        # Determine agent
        routed_by_orchestrator = False
        if forced_agent_key and forced_agent_key in self.agents_map:
            target_agent_key = forced_agent_key
        else:
            target_agent_key, confidence = self.detect_intent(user_message)
            routed_by_orchestrator = True

        # Select agent instance
        if target_agent_key in self.agents_map:
            agent_instance = self.agents_map[target_agent_key]
        else:
            target_agent_key = "orchestrator"
            agent_instance = self

        # Execute agent
        result = await agent_instance.run(
            user_message=user_message,
            conversation_history=conversation_history,
            language=language,
            user_context=user_context,
            extra_data=extra_data
        )

        # Detect memories for explicit consent
        detected_memories = self.detect_memories(user_message)

        # Build final response envelope
        return {
            "content": result.get("content", ""),
            "agent_type": target_agent_key,
            "agent_name": agent_instance.name,
            "routed_by_orchestrator": routed_by_orchestrator,
            "citations": result.get("citations", []),
            "follow_ups": result.get("follow_ups", []),
            "memories_detected": detected_memories,
            "action_card": result.get("action_card")
        }

orchestrator = CentralOrchestrator()

