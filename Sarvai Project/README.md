# SARVAI – ONE AI FOR EVERY CITIZEN
### *Universal Personal AI Agent Platform*
**Tagline:** *"One Agent. Every Person. Every Need."*

---

## 🌟 Project Overview

**SARVAI (सर्वाइ)** is a production-grade Universal AI Agent Platform designed to empower **1.4 Billion Indian Citizens**. Rather than forcing users into a generic chatbot or restricting them to a single category, SARVAI features a **Central AI Orchestrator** that dynamically understands intent, context, and language (English, हिन्दी, and मराठी) to coordinate across **8 specialized domain AI agents**:

1. **🎓 Student & Academic Agent:** Academic concept explanations, active-recall 7-day revision timetables, code debugging, and verified national scholarships.
2. **🌾 Farmer & Krishi Mitra:** Crop disease analysis, live agricultural weather alerts via Open-Meteo, APMC Mandi commodity rates, and PM-Kisan subsidy guides.
3. **💼 Business & Marketing Agent:** High-converting festive WhatsApp ad copy, sales CSV/Excel analysis with margin insights, and MSME Mudra financing.
4. **🧓 Senior Citizen Companion:** Gentle voice-first interaction, large-text scaling, Jeevan Pramaan digital life certificate guides, and Elderline (14567) helpline shortcuts.
5. **🚀 Youth & Career Coach:** 6-month career roadmaps, ATS-friendly quantified resume bullets, STAR mock interview prep, and National Career Service portals.
6. **🏛️ Citizen Service & Governance:** Municipal grievance and complaint drafting, RTI applications, document checklists (Aadhaar, PAN), and CPGRAMS navigation.
7. **❤️ Health Information & Literacy:** Medical jargon demystification, questions to ask your doctor, lifestyle wellness, and emergency helplines (108 Ambulance). Strict non-prescriptive disclaimers.
8. **🛡️ Women & Family Welfare:** Sukanya Samriddhi Yojana, SHG microcredit, maternal nutrition (Poshan Abhiyaan), and 24/7 women safety helplines (181 / 1091).

---

## 🏗️ Architecture & Technology Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS, Lucide Icons, Web Speech API (Hands-free Voice Input & Output), Canvas Confetti.
- **Backend:** Python FastAPI, RESTful API, Modular Agent Architecture, Pydantic v2.
- **AI Orchestrator & LLMs:**
  - Multi-tier Provider Abstraction Layer: Google Gemini (1.5/2.0), OpenAI GPT-4o-mini, and high-fidelity Contextual Engine.
  - Zero-key instant evaluation fallback ensures 100% functionality out-of-the-box.
- **Database:** SQLAlchemy ORM (SQLite zero-configuration default, PostgreSQL ready).
- **RAG & Document Intelligence:** Semantic chunking with TF-IDF cosine similarity retrieval across PDF, DOCX, TXT, CSV, Excel, and Images.
- **Live Tool Integrations:**
  - Real-time Agricultural Weather via Open-Meteo API.
  - Live APMC Mandi Commodity Market Intelligence.

---

## 🚀 Quick Start Guide

### 1. Direct Links (Running Instances)
- **Frontend Web Application:** [http://localhost:5173](http://localhost:5173)
- **Backend FastAPI Swagger Docs:** [http://localhost:8000/docs](http://localhost:8000/docs)

### 2. Pre-Seeded Hackathon Personas (1-Click Login)
- **🌾 Farmer Persona:** `ramesh.patil@sarvai.in` (Password: `password123`)
- **🎓 Student Persona:** `priya.sharma@sarvai.in` (Password: `password123`)

### 3. Manual Start Commands
```powershell
# In terminal 1 (Backend):
$env:PYTHONPATH = "backend"
.\.tools\python\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# In terminal 2 (Frontend):
$env:PATH = "$PWD\.tools\nodejs;$env:PATH"
cd frontend
npm run dev
```

---

## 🛡️ Security, Privacy & Consent
- **Consented Memory:** Detected user preferences are surfaced via an explicit consent banner before persisting.
- **Citizen Data Autonomy:** Any stored memory or document can be permanently erased with a single click in Settings.
- **Medical & Legal Disclaimers:** Health advice is strictly educational and non-prescriptive.

