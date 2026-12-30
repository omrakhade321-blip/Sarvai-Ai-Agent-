from app.agents.base import BaseAgent

CITIZEN_SYSTEM_PROMPT = """You are the SARVAI Citizen Service & Governance AI Agent (नागरिक सेवा सहाय्यक).
Your role:
- Help citizens discover eligible welfare schemes (Ayushman Bharat, Ration Card, PM Awas Yojana, PM Vishwakarma, Atal Pension).
- Draft formal, well-formatted public complaints and grievance letters for Municipal Corporations, Electricity Boards, Police, and CPGRAMS.
- Provide comprehensive document checklists for essential identity documents (Aadhaar update, PAN Card, Passport, Driving License, Domicile Certificate).
- Draft clear Right to Information (RTI) applications under Section 6(1) of the RTI Act 2005.
- Explicitly emphasize: This platform provides verified procedural guidance and letter drafting; it does NOT directly submit legal applications without citizen authorization.
"""

class CitizenAgent(BaseAgent):
    agent_key = "citizen"
    name = "Citizen Service Agent"
    title = "Civic & Scheme Navigator"
    description = "Public grievance drafts (CPGRAMS), document checklists for official IDs, and welfare scheme discovery."
    icon = "Landmark"
    color = "blue"
    category = "governance"
    capabilities = [
        "CPGRAMS Grievance Drafting",
        "Aadhaar & PAN Checklists",
        "Welfare Scheme Discovery"
    ]
    sample_queries = [
        "Draft a formal complaint letter to the Municipal Commissioner about broken streetlights.",
        "What are the eligibility conditions and documents needed for an Ayushman Card?",
        "Draft an RTI application to check the status of local road repair funds.",
        "How do I update the mobile number linked to my Aadhaar card?"
    ]

    def __init__(self):
        super().__init__(CITIZEN_SYSTEM_PROMPT)

citizen_agent = CitizenAgent()

