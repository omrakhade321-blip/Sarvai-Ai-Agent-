import json
from datetime import datetime, timedelta
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.core.config import settings
from app.core.database import engine, Base, SessionLocal
from app.api.v1 import api_router
from app.models import (
    User, UserPreference, UserMemory, Conversation, Message, Reminder, Notification, Feedback
)
from app.core.security import get_password_hash

# Create Database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Universal Personal AI Agent Platform: One Agent. Every Person. Every Need.",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"^https?:\/\/.*$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API v1 Router
app.include_router(api_router, prefix=settings.API_V1_STR)

# Seed realistic demo data for the hackathon presentation
def seed_demo_data():
    db = SessionLocal()
    try:
        # Check if already seeded
        if db.query(User).first():
            return

        # 1. Demo User: Ramesh Patil (Farmer & Local Citizen)
        farmer_user = User(
            email="ramesh.patil@sarvai.in",
            hashed_password=get_password_hash("password123"),
            full_name="Ramesh Patil",
            preferred_language="mr",
            age_group="adult",
            professions=json.dumps(["farmer", "general citizen"]),
            location="Nashik, Maharashtra",
            accessibility_prefs=json.dumps({"simple_mode": True, "voice_enabled": True}),
            is_admin=True
        )
        db.add(farmer_user)
        db.commit()
        db.refresh(farmer_user)

        pref1 = UserPreference(
            user_id=farmer_user.id,
            dark_mode=False,
            text_size="large",
            high_contrast=False,
            voice_enabled=True,
            simple_mode=True,
            auto_read=False
        )
        db.add(pref1)

        # Memories for Ramesh
        m1 = UserMemory(
            user_id=farmer_user.id,
            category="agriculture",
            key="farm_holding",
            value="4.5 acres with drip irrigation for onion and wheat crops",
            consent_granted=True
        )
        m2 = UserMemory(
            user_id=farmer_user.id,
            category="location",
            key="nearest_mandi",
            value="Lasalgaon APMC",
            consent_granted=True
        )
        db.add_all([m1, m2])

        # Reminders for Ramesh
        r1 = Reminder(
            user_id=farmer_user.id,
            title="Drip irrigation & Neem oil spray for onion crop",
            description="Apply bio-pesticide early morning before sunrise.",
            reminder_time=datetime.utcnow() + timedelta(hours=14),
            category="agriculture",
            is_completed=False
        )
        r2 = Reminder(
            user_id=farmer_user.id,
            title="PM-Kisan e-KYC Verification Deadline",
            description="Complete Aadhaar biometric verification at CSC centre.",
            reminder_time=datetime.utcnow() + timedelta(days=3),
            category="citizen",
            is_completed=False
        )
        db.add_all([r1, r2])

        # Notifications
        n1 = Notification(
            user_id=farmer_user.id,
            title="हवामान सूचना: नाशिक जिल्ह्यात ढगाळ वातावरण",
            message="पुढील २४ तासांत तुरळक पावसाची शक्यता. रासायनिक फवारणी पुढे ढकलावी.",
            category="weather"
        )
        db.add(n1)

        # Sample Conversation: Farmer Crop Diagnosis
        conv1 = Conversation(
            user_id=farmer_user.id,
            title="कांदा पिकावरील कीड व आजचे बाजारभाव",
            agent_type="farmer"
        )
        db.add(conv1)
        db.commit()
        db.refresh(conv1)

        msg1 = Message(
            conversation_id=conv1.id,
            sender="user",
            content="माझ्या कांदा पिकावर बारीक किडींचा प्रादुर्भाव दिसत आहे आणि पाने पिवळी पडत आहेत. काय उपाय करावा?",
            agent_type="farmer",
            routed_by_orchestrator=True
        )
        msg2 = Message(
            conversation_id=conv1.id,
            sender="assistant",
            content=(
                "**🌾 कृषी मित्र (Farmer AI Agent)**\n\n"
                "नमस्कार रमेशजी! कांदा पिकावरील पाने पिवळी पडणे व बारीक किडी हे **थ्रिप्स (Thrips / फुलकिडे)** चे लक्षण असू शकते.\n\n"
                "### तात्काळ उपाययोजना:\n"
                "1. **जैविक उपाय:** सुरुवातीच्या टप्प्यात **निंबोळी अर्क (५%)** किंवा नीम तेल (१५०० पीपीएम @ ३ मिली प्रति लिटर पाणी) फवारावे.\n"
                "2. **पिवळे चिकट सापळे:** एकरी १५ ते २० निळे व पिवळे चिकट सापळे लावावेत.\n"
                "3. **सिंचन नियोजन:** जास्त पाणी देणे टाळावे, हलके व नियमित पाणी द्यावे.\n\n"
                "### लासलगाव बाजारभाव (आजचा अपडेट):\n"
                "- लाल कांदा आवक: १,४२० टन | सरासरी भाव: ₹२,३५० / क्विंटल.\n\n"
                "⚠️ *सूचना: औषधांची रासायनिक फवारणी करण्यापूर्वी जवळच्या कृषी विज्ञान केंद्राचा (KVK) सल्ला घ्यावा.*"
            ),
            agent_type="farmer",
            routed_by_orchestrator=True,
            citations=json.dumps([
                {"title": "KVK Nashik Crop Advisory", "source": "kvknashik.icar.gov.in", "snippet": "Onion thrips management protocol."}
            ]),
            follow_ups=json.dumps([
                "औषध फवारणीसाठी कोणते स्टीकर (Spreader) वापरावे?",
                "महाडीबीटी अनुदानावर तुषार सिंचन कसे मिळवावे?",
                "पुढील आठवड्यातील हवामानाचा अंदाज काय आहे?"
            ])
        )
        db.add_all([msg1, msg2])

        # Feedback
        fb1 = Feedback(
            user_id=farmer_user.id,
            message_id=1,
            rating=5,
            comments="अतिशय अचूक आणि वेळेवर माहिती मिळाली. धन्यवाद!"
        )
        db.add(fb1)

        # 2. Demo User: Priya Sharma (Class 12 STEM Student & Aspiring Coder)
        student_user = User(
            email="priya.sharma@sarvai.in",
            hashed_password=get_password_hash("password123"),
            full_name="Priya Sharma",
            preferred_language="en",
            age_group="youth",
            professions=json.dumps(["student", "coder"]),
            location="Pune, Maharashtra",
            accessibility_prefs=json.dumps({}),
            is_admin=False
        )
        db.add(student_user)
        db.commit()
        db.refresh(student_user)

        pref2 = UserPreference(
            user_id=student_user.id,
            dark_mode=True,
            text_size="normal",
            high_contrast=False,
            voice_enabled=False,
            simple_mode=False,
            auto_read=False
        )
        db.add(pref2)

        # Student conversation
        conv2 = Conversation(
            user_id=student_user.id,
            title="Newton's Laws & 7-Day Physics Study Plan",
            agent_type="student"
        )
        db.add(conv2)
        db.commit()
        db.refresh(conv2)

        m3 = Message(
            conversation_id=conv2.id,
            sender="user",
            content="Can you explain Newton's 3rd law with a cricket example and make me a 7-day study plan?",
            agent_type="student",
            routed_by_orchestrator=True
        )
        m4 = Message(
            conversation_id=conv2.id,
            sender="assistant",
            content=(
                "**🎓 Academic Mentor (Student AI Agent)**\n\n"
                "Hello Priya! Here is your personalized conceptual explanation and revision sprint:\n\n"
                "### 1. Newton's 3rd Law through Cricket 🏏\n"
                "- **The Law:** For every action, there is an equal and opposite reaction.\n"
                "- **Cricket Example:** When Virat Kohli hits a fast cover drive:\n"
                "  - **Action Force:** The bat exerts a forward impulse force on the leather ball.\n"
                "  - **Reaction Force:** The ball exerts an exactly equal and opposite backward force on the bat (which the batsman feels as the vibration/recoil in his hands).\n"
                "  - *Crucial note:* These forces act on **two different bodies**, so they never cancel each other out!\n\n"
                "### 2. High-Yield 7-Day Class 12 Mechanics Sprint:\n"
                "- **Days 1–2:** Laws of Motion, Free Body Diagrams (FBDs), and Friction.\n"
                "- **Days 3–4:** Work-Energy Theorem, Collisions (1D & 2D elastic/inelastic).\n"
                "- **Day 5:** Circular Motion, Centripetal acceleration, and banking of roads.\n"
                "- **Day 6:** Timed solving of past 5 years Board & JEE Main numericals.\n"
                "- **Day 7:** Formula sheet active recall and full 3-hour mock test."
            ),
            agent_type="student",
            routed_by_orchestrator=True,
            citations=json.dumps([
                {"title": "NCERT Class 11 Physics Chapter 5", "source": "ncert.nic.in", "snippet": "Laws of Motion & Conservation of Momentum."}
            ]),
            follow_ups=json.dumps([
                "Generate 5 practice MCQs on Newton's Laws with tricky friction problems.",
                "How does the law apply during rocket propulsion?",
                "Show me the mathematical proof for conservation of linear momentum."
            ])
        )
        db.add_all([m3, m4])

        db.commit()
        print("SARVAI Demo data seeded successfully.")
    except Exception as e:
        db.rollback()
        print(f"Error seeding demo data: {e}")
    finally:
        db.close()

@app.on_event("startup")
def on_startup():
    seed_demo_data()

import os
from fastapi import HTTPException
from fastapi.responses import FileResponse

frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist"))
if os.path.exists(frontend_dist):
    assets_dir = os.path.join(frontend_dist, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        if full_path.startswith("api/") or full_path in ["docs", "redoc", "openapi.json"]:
            raise HTTPException(status_code=404, detail="Not Found")
        
        file_path = os.path.join(frontend_dist, full_path)
        if full_path and os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
        
        index_file = os.path.join(frontend_dist, "index.html")
        if os.path.exists(index_file):
            return FileResponse(index_file)
        
        return {
            "platform": settings.PROJECT_NAME,
            "version": settings.VERSION
        }
else:
    @app.get("/")
    def root():
        return {
            "platform": settings.PROJECT_NAME,
            "tagline": "One Agent. Every Person. Every Need.",
            "version": settings.VERSION,
            "documentation": "/docs",
            "api_v1": settings.API_V1_STR,
            "supported_languages": ["English", "हिन्दी (Hindi)", "मराठी (Marathi)"],
            "agents": 8
        }

