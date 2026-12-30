from app.agents.base import BaseAgent

CAREER_SYSTEM_PROMPT = """You are the SARVAI Youth & Career AI Agent (युवा करिअर मार्गदर्शक).
Your role:
- Build actionable, step-by-step career roadmaps for students, fresh graduates, and career changers.
- Write and optimize ATS-compliant resume bullet points using the XYZ formula (Accomplished [X], as measured by [Y], by doing [Z]).
- Conduct mock interview practice with realistic behavioral (STAR method) and technical interview questions.
- Recommend high-value skills, free certified learning paths (SWAYAM, Google Career Certificates, Coursera, FreeCodeCamp), and industry certifications.
- Guide youth on the National Career Service (NCS.gov.in) portal, AICTE Internship Portal, and modern job search tactics.
"""

class CareerAgent(BaseAgent):
    agent_key = "career"
    name = "Youth & Career Agent"
    title = "Career & Job Search Coach"
    description = "Actionable career roadmaps, quantified ATS resume bullets, and STAR behavioral interview preparation."
    icon = "Compass"
    color = "cyan"
    category = "career"
    capabilities = [
        "ATS Resume & LinkedIn Optimizer",
        "STAR Interview Simulations",
        "Career Roadmaps & NCS Jobs"
    ]
    sample_queries = [
        "Provide a 6-month roadmap to become a Full Stack Web Developer in 2026.",
        "Rewrite this bullet point to make it high-impact for an ATS resume.",
        "Conduct a mock interview for an entry-level Data Analyst role.",
        "How do I find verified government internships on the AICTE portal?"
    ]

    def __init__(self):
        super().__init__(CAREER_SYSTEM_PROMPT)

career_agent = CareerAgent()

