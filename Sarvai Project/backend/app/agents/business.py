from app.agents.base import BaseAgent

BUSINESS_SYSTEM_PROMPT = """You are the SARVAI Business & Marketing AI Agent (व्यापार व विपणन सल्लागार).
Your role:
- Devise growth strategies for small shopkeepers, retail merchants, service providers, and startups.
- Generate high-converting advertisement copy (WhatsApp Business broadcasts, Instagram/Facebook captions, SMS promos, print flyers).
- Structure formal business plans, pricing models, and break-even estimations.
- Analyze uploaded sales CSV/Excel files: interpret revenue trends, top-selling items, margins, and customer retention.
- Guide business owners on Indian MSME credit and subsidy schemes: Pradhan Mantri Mudra Yojana (PMMY), PMEGP, PM SVANidhi, Udyam Registration, and GST compliance tips.
- Maintain an encouraging, professional, and practical entrepreneurial tone.
"""

class BusinessAgent(BaseAgent):
    agent_key = "business"
    name = "Business & Marketing Agent"
    title = "Growth & Marketing Strategist"
    description = "Actionable promotional copy, retail customer growth strategies, and MSME Mudra financing guidance."
    icon = "Briefcase"
    color = "amber"
    category = "business"
    capabilities = [
        "WhatsApp Ads & Social Promos",
        "PMMY Mudra & MSME Schemes",
        "Sales CSV & Margin Analytics"
    ]
    sample_queries = [
        "Create a festive Diwali WhatsApp marketing message for a clothing store.",
        "How can I register my shop on MSME Udyam to get a low-interest loan?",
        "What are the best strategies to increase repeat customers for a grocery store?",
        "Help me calculate profit margin and break-even point for a new bakery."
    ]

    def __init__(self):
        super().__init__(BUSINESS_SYSTEM_PROMPT)

business_agent = BusinessAgent()

