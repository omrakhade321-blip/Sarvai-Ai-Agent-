import json
import uuid
import datetime
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.v1.auth import get_current_user_optional, get_or_create_guest_user
from app.models.user import User

router = APIRouter(prefix="/civic", tags=["Personal Civic Agent"])

CIVIC_SCHEMES_DB = [
    {
        "id": "agriculture_drip",
        "domain": "agriculture",
        "domain_name": "Agriculture & Farming (शेतकरी व कृषी)",
        "scheme_title": "MahaDBT Micro-Irrigation (Drip/Sprinkler) 75% Subsidy",
        "scheme_title_mr": "महाडीबीटी ठिबक व तुषार सिंचन ७५% शासकीय अनुदान योजना",
        "scheme_title_hi": "महाडीबीटी सूक्ष्म सिंचाई (ड्रिप/स्प्रिंकलर) 75% सरकारी सब्सिडी",
        "portal_name": "MahaDBT Farmer Gateway (PMKSY - Per Drop More Crop)",
        "portal_url": "https://mahadbt.maharashtra.gov.in/Farmer/MicroIrrigation/Apply",
        "department": "Department of Agriculture, Govt. of Maharashtra",
        "sla_days": 14,
        "benefit_amount": "Up to ₹45,250 (55%–75% direct DBT to bank)",
        "vague_intake_samples": [
            "माझ्या शेतात ठिबक सिंचन बसवायचे आहे, पैशांची अडचण आहे आणि अनुदान कसे घ्यावे?",
            "खेत में ड्रिप लगाने के लिए सरकारी सब्सिडी का फॉर्म भरना है",
            "I want to install drip irrigation for my sugarcane crop with maximum government subsidy"
        ],
        "concrete_service_request": "Sanction of 75% Micro-Irrigation Subsidy for 1.8 Hectares Inline Drip Lateral System under PMKSY",
        "mandatory_documents": [
            {"id": "7_12", "name": "7/12 & 8-A Land Extract (अद्ययावत सातबारा व ८-अ)", "required": True, "format": "PDF / Image"},
            {"id": "aadhaar", "name": "Aadhaar Card with Mobile Link (आधार कार्ड)", "required": True, "format": "PDF / Image"},
            {"id": "bank_passbook", "name": "Bank Passbook with NPCI Seeding (बँक पासबुक)", "required": True, "format": "PDF / Image"},
            {"id": "water_proof", "name": "Water Source Certificate / Well Electricity Bill (पाण्याचा स्रोत दाखला)", "required": True, "format": "PDF / Image"},
            {"id": "dealer_quote", "name": "Authorized BIS Dealer Proforma Quotation (दरपत्रक)", "required": True, "format": "PDF / Image"}
        ],
        "default_form_fields": {
            "Applicant Name": "Om Rakhade",
            "Aadhaar Number": "•••• •••• 9842",
            "District": "Pune (पुणे)",
            "Taluka": "Haveli (हवेली)",
            "Village / Gut": "Wagholi - Gut No. 74/2A",
            "Total Land Area": "1.8 Hectares (4.45 Acres)",
            "Crop Selected": "Sugarcane & Seasonal Vegetables",
            "System Type": "Inline Drip Lateral (16mm, Class 1)",
            "Total Project Cost": "₹72,400",
            "Requested Subsidy": "₹45,250"
        },
        "stall_scenario": {
            "application_id": "MH-DBT-2026-88194",
            "officer_name": "Shri S. V. Deshmukh (तालुका कृषी अधिकारी)",
            "officer_designation": "Taluka Agriculture Officer, Haveli Division",
            "office_phone": "+91 20 2612 4891",
            "stall_reason": "GPS geotagged verification file idle at desk for 12 days past SLA",
            "call_script": {
                "mr": {
                    "agent_intro": "नमस्कार देशमुख साहेब, मी सर्वाइ (SARVAI) एआय नागरिक प्रतिनिधी बोलत आहे. नागरिक ओम रखडे यांच्या वतीने बोलत आहे.",
                    "agent_body": "त्यांचा महाडीबीटी ठिबक सिंचन अर्ज क्रमांक MH-DBT-2026-88194 गेल्या १२ दिवसांपासून आपल्या डेस्कवर प्रलंबित आहे. शासकीय नागरिक सनदेनुसार ७ दिवसांत पूर्वसंमती देणे बंधनकारक होते.",
                    "agent_demand": "सर्व कागदपत्रे व डीलर कोटेशन नियमानुसार पूर्ण आहेत. कृपया आजच संगणकीय पूर्वसंमती पत्र (Pre-Sanction) जारी करावे.",
                    "officer_response": "होय, मी प्रणालीमध्ये तपासत आहे... होय सर्व कागदपत्रे बरोबर आहेत. जीपीएस तपासणी अहवाल मंजूर करून आज सायंकाळी ५ वाजेपर्यंत पूर्वसंमती पत्र पोर्टलवर अपलोड केले जाईल.",
                    "resolution": "पूर्वसंमती पत्र मंजूर - अधिकृत आदेश पोर्टलवर उपलब्ध!"
                },
                "en": {
                    "agent_intro": "Good day Officer Deshmukh, I am the SARVAI Autonomous Civic Agent calling on behalf of citizen Om Rakhade.",
                    "agent_body": "MahaDBT Micro-Irrigation Application #MH-DBT-2026-88194 has been pending review at your desk for 12 working days, exceeding the 7-day Citizen Charter SLA.",
                    "agent_demand": "All mandatory documents including 7/12 extract and BIS quotation are verified. We request immediate clearance of the Pre-Sanction order today.",
                    "officer_response": "Understood. The documents are complete. I am clearing the geotagged inspection file right now; the pre-sanction letter will be generated on the portal by 5:00 PM.",
                    "resolution": "Pre-Sanction Clearance Granted by Officer!"
                }
            }
        }
    },
    {
        "id": "municipal_water",
        "domain": "governance",
        "domain_name": "Civic Governance & Municipal (नागरी सेवा व तक्रार)",
        "scheme_title": "CPGRAMS / Municipal Corporation Water Supply Pipeline Redressal",
        "scheme_title_mr": "महापालिका पिण्याचे पाणी पाईपलाईन दुरुस्ती व तक्रार निवारण",
        "scheme_title_hi": "नगर निगम पेयजल पाइपलाइन मरम्मत एवं त्वरित शिकायत निवारण",
        "portal_name": "CPGRAMS & PMC Public Grievance Redressal Portal",
        "portal_url": "https://pgportal.gov.in/Grievance/Submit",
        "department": "Pune Municipal Corporation - Water Supply Department",
        "sla_days": 7,
        "benefit_amount": "Free 48-Hour Emergency Pipeline Restoration",
        "vague_intake_samples": [
            "आमच्या गल्लीत पाण्याची मुख्य पाईपलाईन फुटली आहे, २ आठवडे झाले पाणी वाया जातंय",
            "हमारे मोहल्ले में पीने का पानी नहीं आ रहा और लीकेज की वजह से गंदा पानी मिल रहा है",
            "Potable water supply line leaking severely on main street causing contamination for 10 days"
        ],
        "concrete_service_request": "Priority Grievance Registration under Public Works SLA: Potable Water Distribution Pipeline Replacement and Contamination Control",
        "mandatory_documents": [
            {"id": "aadhaar", "name": "Resident Identity Proof (Aadhaar / Voter ID)", "required": True, "format": "PDF / Image"},
            {"id": "property_tax", "name": "Property Tax Receipt / Electricity Bill (रहिवासी पुरावा)", "required": True, "format": "PDF / Image"},
            {"id": "photos", "name": "Geo-tagged Photographs of Pipeline Damage (घटनास्थळ फोटो)", "required": True, "format": "Image"}
        ],
        "default_form_fields": {
            "Applicant Name": "Om Rakhade",
            "Ward": "Ward No. 12 (Wagholi-Kharadi Zone)",
            "Location Address": "Main Bypass Road, Near Datta Mandir",
            "Issue Category": "Water Supply Pipeline Burst & Low Pressure",
            "Public Health Risk": "High (Potential Drainage Ingress)",
            "Resolution SLA": "48 Hours Guaranteed"
        },
        "stall_scenario": {
            "application_id": "PMC-WTR-2026-44109",
            "officer_name": "Er. Rahul Kulkarni (उप अभियंता, पाणी पुरवठा)",
            "officer_designation": "Deputy Executive Engineer, Ward 12",
            "office_phone": "+91 20 2550 1122",
            "stall_reason": "Maintenance work ticket unassigned past 48-hour municipal charter limit",
            "call_script": {
                "mr": {
                    "agent_intro": "नमस्कार कुलकर्णी साहेब, मी सर्वाइ (SARVAI) स्वायत्त नागरिक प्रतिनिधी बोलत आहे.",
                    "agent_body": "वाघोली मुख्य रस्त्यावरील पाणीपुरवठा पाईपलाईन गळती तक्रार क्र. PMC-WTR-2026-44109 गेल्या ६ दिवसांपासून प्रलंबित आहे. शेकडो नागरिकांना दूषित पाण्याचा धोका निर्माण झाला आहे.",
                    "agent_demand": "नागरिक सनदेनुसार ४८ तासांत दुरुस्ती करणे बंधनकारक आहे. कृपया तातडीने दुरुस्ती व्हॅन आणि पथक रवाना करावे.",
                    "officer_response": "होय, तक्रार माझ्या निदर्शनास आली आहे. मी त्वरित कनिष्ठ अभियंत्याला सूचना देऊन दुपारी २ वाजेपर्यंत काम सुरू करण्याचे आदेश देत आहे.",
                    "resolution": "दुरुस्ती पथक रवाना - तात्काळ कामाचे आदेश जारी!"
                },
                "en": {
                    "agent_intro": "Hello Engineer Kulkarni, this is the SARVAI Autonomous Civic Agent calling regarding Citizen Grievance #PMC-WTR-2026-44109.",
                    "agent_body": "The pipeline leak in Wagholi Ward 12 has been unassigned for 6 days, breaching the 48-hour mandatory municipal charter SLA.",
                    "agent_demand": "We formally urge the dispatch of the emergency pipeline maintenance team today.",
                    "officer_response": "Noted. I am assigning the emergency repair van immediately. Field crew will reach the spot by 2:00 PM.",
                    "resolution": "Emergency Repair Crew Dispatched!"
                }
            }
        }
    },
    {
        "id": "women_sukanya",
        "domain": "women_family",
        "domain_name": "Women & Child Welfare (महिला व बाल कल्याण)",
        "scheme_title": "Sukanya Samriddhi Yojana (SSY) Post Office Account Pre-Enrollment",
        "scheme_title_mr": "सुकन्या समृद्धी योजना (मुलींचे उच्च शिक्षण व विवाह बचत)",
        "scheme_title_hi": "सुकन्या समृद्धि योजना (बालिका भविष्य सुरक्षित बचत खाता)",
        "portal_name": "India Post Payments Bank (IPPB) Citizen Doorstep Portal",
        "portal_url": "https://www.ippbonline.com/SukanyaSamriddhi/PreEnroll",
        "department": "Department of Posts, Ministry of Communications, Govt of India",
        "sla_days": 3,
        "benefit_amount": "8.2% Tax-Free Compound Interest (Section 80C)",
        "vague_intake_samples": [
            "माझ्या लहान मुलीच्या भवितव्यासाठी पोस्टात खातं उघडायचं आहे, घरबसल्या कसं करता येईल?",
            "बेटी के लिए सुकन्या समृद्धि योजना में फॉर्म भरवाना है",
            "I want to open a Sukanya Samriddhi welfare account for my 4 year old daughter"
        ],
        "concrete_service_request": "Pre-Enrollment & Doorstep Gramin Dak Sevak Biometric Verification for Sukanya Samriddhi Account",
        "mandatory_documents": [
            {"id": "birth_cert", "name": "Girl Child Official Birth Certificate (जन्म दाखला)", "required": True, "format": "PDF / Image"},
            {"id": "parent_aadhaar", "name": "Parent / Legal Guardian Aadhaar Card", "required": True, "format": "PDF / Image"},
            {"id": "address_proof", "name": "Residential Address Proof (Ration Card / Electricity Bill)", "required": True, "format": "PDF / Image"},
            {"id": "photo", "name": "Child & Guardian Photographs", "required": True, "format": "Image"}
        ],
        "default_form_fields": {
            "Beneficiary Name": "Ananya Om Rakhade (Child)",
            "Date of Birth": "14/08/2022 (Age: 3.5 Years)",
            "Guardian Name": "Om Rakhade (Father)",
            "Initial Deposit": "₹1,000",
            "Interest Rate": "8.2% Annual Compounding",
            "Nearest Post Office": "Wagholi Sub Post Office (412207)"
        },
        "stall_scenario": {
            "application_id": "IPPB-SSY-2026-19042",
            "officer_name": "Postal Branch Manager (वाघोली उप-डाकघर)",
            "officer_designation": "Sub-Postmaster, India Post",
            "office_phone": "+91 20 2687 0144",
            "stall_reason": "Doorstep Dak Sevak visit unassigned past 72-hour window",
            "call_script": {
                "mr": {
                    "agent_intro": "नमस्कार पोस्टमास्तर महोदय, मी सर्वाइ (SARVAI) एआय नागरिक प्रतिनिधी बोलत आहे.",
                    "agent_body": "चिमुकल्या अनन्य रखडे यांचा सुकन्या समृद्धी अर्ज क्र. IPPB-SSY-2026-19042 गेल्या ४ दिवसांपासून घरपोच भेटीसाठी प्रलंबित आहे.",
                    "agent_demand": "कृपया स्थानिक ग्रामीण डाक सेवकाला (GDS) आज बायोमेट्रिक पडताळणीसाठी पाठवावे.",
                    "officer_response": "होय, संबंधित डाक सेवकाला सूचित केले आहे. उद्या सकाळी १०:३० वाजता बायोमेट्रिक किटसह ते घरी भेट देतील.",
                    "resolution": "घरपोच बायोमेट्रिक भेटीची वेळ निश्चित!"
                },
                "en": {
                    "agent_intro": "Hello Postmaster, this is the SARVAI Autonomous Civic Agent regarding Application #IPPB-SSY-2026-19042.",
                    "agent_body": "Doorstep biometric verification for citizen Ananya Rakhade's Sukanya Samriddhi account is delayed past the 72-hour timeline.",
                    "agent_demand": "We request dispatch of the Gramin Dak Sevak representative with mobile biometric device.",
                    "officer_response": "Acknowledged. The GDS officer will conduct the doorstep visit tomorrow morning at 10:30 AM.",
                    "resolution": "Doorstep Biometric Verification Scheduled!"
                }
            }
        }
    }
]

# In-memory storage for active applications
SAVED_CIVIC_APPLICATIONS: List[Dict[str, Any]] = []

class VoiceIntakeRequest(BaseModel):
    voice_transcript: str
    language: Optional[str] = "mr"
    domain_hint: Optional[str] = None

class SubmitApplicationRequest(BaseModel):
    scheme_id: str
    applicant_data: Dict[str, Any]
    attached_documents: List[str]
    consent_granted: bool

class EscalateCallRequest(BaseModel):
    application_id: str
    language: Optional[str] = "mr"

@router.get("/schemes")
def get_civic_schemes():
    """Returns curated government schemes available for autonomous civic agent fulfillment."""
    return CIVIC_SCHEMES_DB

@router.post("/voice-intake")
def process_voice_intake(req: VoiceIntakeRequest):
    """
    Turns a vague citizen voice statement in Marathi, Hindi, or English
    into a concrete, structured government service request with required documents and portal target.
    """
    vt = req.voice_transcript.lower()

    # Determine matched scheme
    matched_scheme = None
    if any(w in vt for w in ["ठिबक", "सिंचन", "ड्रिप", "drip", "irrigation", "शेत", "farm", "अनुदान", "subsidy", "mahadbt"]):
        matched_scheme = CIVIC_SCHEMES_DB[0]
    elif any(w in vt for w in ["पाणी", "पाईपलाईन", "water", "leak", "तक्रार", "pipe", "पाइप", "नगर पालिका", "municipal", "cpgrams"]):
        matched_scheme = CIVIC_SCHEMES_DB[1]
    elif any(w in vt for w in ["मुलगी", "सुकन्या", "sukanya", "बेटी", "पोस्ट", "child", "girl", "बचत"]):
        matched_scheme = CIVIC_SCHEMES_DB[2]
    else:
        # Default to first scheme
        matched_scheme = CIVIC_SCHEMES_DB[0]

    return {
        "status": "success",
        "intake_transcript": req.voice_transcript,
        "language": req.language,
        "matched_scheme": matched_scheme,
        "concrete_service_request": matched_scheme["concrete_service_request"],
        "recommended_documents": matched_scheme["mandatory_documents"],
        "target_portal": {
            "name": matched_scheme["portal_name"],
            "url": matched_scheme["portal_url"],
            "department": matched_scheme["department"]
        },
        "consent_contract_summary": (
            "DPDP Act 2023 Compliant Citizen Mandate: "
            "SARVAI Agent is authorized ONLY to transmit verified citizen credentials to official government SSL endpoints. "
            "Zero data sale, zero middleman intervention, auto-purge on application finalization."
        )
    }

@router.post("/submit-application")
def submit_civic_application(
    req: SubmitApplicationRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    """
    Simulates Computer-Use Autonomous Form Submission on government portals,
    securing application reference ID and starting multi-week tracking.
    """
    if not req.consent_granted:
        raise HTTPException(status_code=400, detail="Citizen explicit consent is mandatory before submitting identity documents.")

    scheme = next((s for s in CIVIC_SCHEMES_DB if s["id"] == req.scheme_id), CIVIC_SCHEMES_DB[0])

    app_id = scheme["stall_scenario"]["application_id"]
    timestamp = datetime.datetime.utcnow().isoformat()

    application_record = {
        "application_id": app_id,
        "scheme_id": scheme["id"],
        "scheme_title": scheme["scheme_title"],
        "scheme_title_mr": scheme["scheme_title_mr"],
        "portal_name": scheme["portal_name"],
        "portal_url": scheme["portal_url"],
        "department": scheme["department"],
        "applicant_name": req.applicant_data.get("Applicant Name", "Om Rakhade"),
        "status": "stalled",  # Ready for stall escalation demo
        "submission_date": timestamp,
        "sla_days": scheme["sla_days"],
        "timeline": [
            {
                "day": 1,
                "title": "Application Submitted via Computer-Use Agent",
                "title_mr": "एआय एजंटद्वारे पोर्टलवर अर्ज यशस्वीरित्या सादर",
                "status": "completed",
                "date": "14 Days Ago",
                "details": f"All form fields populated, documents uploaded, and receipt #{app_id} generated."
            },
            {
                "day": 5,
                "title": "Document Scrutiny Cleared by Revenue Clerk",
                "title_mr": "महसूल लिपिकाकडून कागदपत्र पडताळणी पूर्ण",
                "status": "completed",
                "date": "9 Days Ago",
                "details": "7/12 extract and Aadhaar matched with official Land Records database."
            },
            {
                "day": 14,
                "title": "STALL DETECTED: Review Exceeded SLA at Officer Desk",
                "title_mr": "विलंब आढळला: तालुका अधिकाऱ्यांच्या टेबलावर १२ दिवस प्रलंबित",
                "status": "stalled",
                "date": "Today",
                "details": f"File un-actioned past {scheme['sla_days']} day statutory limit. SARVAI Voice Agent escalation required."
            }
        ],
        "stall_scenario": scheme["stall_scenario"]
    }

    # Store in memory
    SAVED_CIVIC_APPLICATIONS.insert(0, application_record)

    return {
        "status": "success",
        "message": f"Application #{app_id} successfully filed on {scheme['portal_name']} through Autonomous Computer Use!",
        "application": application_record
    }

@router.get("/applications")
def list_civic_applications():
    """Lists citizen's active tracked applications."""
    if not SAVED_CIVIC_APPLICATIONS:
        # Prepopulate with the active MahaDBT Drip Subsidy application for instant zero-wait inspection
        default_scheme = CIVIC_SCHEMES_DB[0]
        app_id = default_scheme["stall_scenario"]["application_id"]
        SAVED_CIVIC_APPLICATIONS.append({
            "application_id": app_id,
            "scheme_id": default_scheme["id"],
            "scheme_title": default_scheme["scheme_title"],
            "scheme_title_mr": default_scheme["scheme_title_mr"],
            "portal_name": default_scheme["portal_name"],
            "portal_url": default_scheme["portal_url"],
            "department": default_scheme["department"],
            "applicant_name": "Om Rakhade",
            "status": "stalled",
            "submission_date": datetime.datetime.utcnow().isoformat(),
            "sla_days": default_scheme["sla_days"],
            "timeline": [
                {
                    "day": 1,
                    "title": "Application Submitted via Computer-Use Agent",
                    "title_mr": "एआय एजंटद्वारे पोर्टलवर अर्ज यशस्वीरित्या सादर",
                    "status": "completed",
                    "date": "14 Days Ago",
                    "details": f"All form fields populated, documents uploaded, and receipt #{app_id} generated."
                },
                {
                    "day": 5,
                    "title": "Document Scrutiny Cleared by Revenue Clerk",
                    "title_mr": "महसूल लिपिकाकडून कागदपत्र पडताळणी पूर्ण",
                    "status": "completed",
                    "date": "9 Days Ago",
                    "details": "7/12 extract and Aadhaar matched with official Land Records database."
                },
                {
                    "day": 14,
                    "title": "STALL DETECTED: Review Exceeded SLA at Officer Desk",
                    "title_mr": "विलंब आढळला: तालुका अधिकाऱ्यांच्या टेबलावर १२ दिवस प्रलंबित",
                    "status": "stalled",
                    "date": "Today",
                    "details": f"File un-actioned past {default_scheme['sla_days']} day statutory limit. SARVAI Voice Agent escalation required."
                }
            ],
            "stall_scenario": default_scheme["stall_scenario"]
        })

    return SAVED_CIVIC_APPLICATIONS

@router.post("/escalate-call")
def escalate_stalled_call(req: EscalateCallRequest):
    """
    Executes the autonomous phone call to the government department desk officer,
    advocating on the citizen's behalf with full audio dialogue and resolution.
    """
    app = next((a for a in SAVED_CIVIC_APPLICATIONS if a["application_id"] == req.application_id), None)
    if not app and SAVED_CIVIC_APPLICATIONS:
        app = SAVED_CIVIC_APPLICATIONS[0]

    stall_info = app["stall_scenario"] if app else CIVIC_SCHEMES_DB[0]["stall_scenario"]
    lang = req.language if req.language in ["mr", "en"] else "mr"
    script = stall_info["call_script"].get(lang, stall_info["call_script"]["mr"])

    # Update application timeline
    if app:
        app["status"] = "resolved"
        app["timeline"].append({
            "day": 14,
            "title": f"Autonomous Voice Call Executed to {stall_info['officer_name']}",
            "title_mr": f"अधिकाऱ्यांशी थेट फोन कॉल - {stall_info['officer_name']}",
            "status": "resolved",
            "date": "Just Now",
            "details": f"Officer committed: {script['resolution']}"
        })

    return {
        "status": "success",
        "application_id": req.application_id,
        "officer_called": {
            "name": stall_info["officer_name"],
            "designation": stall_info["officer_designation"],
            "phone": stall_info["office_phone"]
        },
        "dialogue": script,
        "resolution": script["resolution"],
        "sms_sent_to_citizen": {
            "to": "+91 98•••• 1204 (Om Rakhade)",
            "message_mr": f"सर्वाइ अलर्ट: आपला अर्ज #{req.application_id} संदर्भात तालुका कृषी अधिकाऱ्यांशी फोनवर बोलणे झाले. आज सायंकाळपर्यंत पूर्वसंमती पत्र जारी करण्याचे आश्वासन दिले आहे. मध्यस्थांशिवाय काम पूर्ण!",
            "message_en": f"SARVAI Alert: Autonomous call completed with officer regarding #{req.application_id}. Officer committed to clear pre-sanction today. 100% middleman-free!"
        }
    }

