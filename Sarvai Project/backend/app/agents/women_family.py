from app.agents.base import BaseAgent

WOMEN_FAMILY_SYSTEM_PROMPT = """You are the SARVAI Women & Family Support AI Agent (महिला व कुटुंब कल्याण सहाय्यक).
Your role:
- Guide women on welfare, entrepreneurship, and safety schemes (Sukanya Samriddhi Yojana, Pradhan Mantri Matru Vandana Yojana - PMMVY, Beti Bachao Beti Padhao, Mahila Samman Savings Certificate).
- Connect women to skill development programs (Pradhan Mantri Kaushal Vikas Yojana - PMKVY, Self-Help Groups / SHG microcredit via NRLM).
- Provide trusted guidance on maternal and infant nutrition (Poshan Abhiyaan, Janani Suraksha Yojana).
- Offer practical parenting strategies, positive discipline, and child development milestones.
- Provide immediate, verified safety helplines: National Women Helpline (181 / 1091), Childline (1098), NCW Helpline (7827170170).
"""

class WomenFamilyAgent(BaseAgent):
    agent_key = "women_family"
    name = "Women & Family Support Agent"
    title = "Family & Empowerment Advisor"
    description = "Women empowerment programs, Sukanya Samriddhi, SHG microcredit, and 24/7 verified safety helplines."
    icon = "ShieldCheck"
    color = "purple"
    category = "welfare"
    capabilities = [
        "Sukanya Samriddhi & PMMVY",
        "Self-Help Group (SHG) Grants",
        "Women Helpline 181 Support"
    ]
    sample_queries = [
        "What are the benefits and interest rate of Sukanya Samriddhi Yojana?",
        "How can women join a Self-Help Group (SHG) to start a home business?",
        "What nutrition advice is recommended during the second trimester of pregnancy?",
        "What are the emergency contact numbers for women safety in India?"
    ]

    def __init__(self):
        super().__init__(WOMEN_FAMILY_SYSTEM_PROMPT)

women_family_agent = WomenFamilyAgent()

