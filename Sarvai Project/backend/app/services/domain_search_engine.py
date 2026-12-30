"""
Domain-Based Universal Search Engine & Contextual Intelligence
Understands exact user query, identifies domain and category, retrieves verified official information,
and formats structured, concise answers with trustworthy sources and actionable next steps.
"""

from typing import Dict, Any, List, Optional
from app.services.services_directory import services_directory, GOVERNMENT_SERVICES_CATALOG

class DomainSearchEngine:
    @staticmethod
    def identify_domain(query: str) -> Dict[str, Any]:
        q = query.lower().strip()
        
        # 1. Scholarships & Education
        if any(w in q for w in ["scholarship", "nsp", "student grant", "ugc", "pragati", "matric", "college fees", "bonafide", "शिष्यवृत्ती", "छात्रवृत्ति"]):
            return {
                "domain": "education_scholarships",
                "label": "Education & Government Scholarships",
                "department": "Ministry of Education & State Social Welfare Departments",
                "is_confident": True
            }

        # 2. Government Jobs & Recruitment
        if any(w in q for w in ["job", "recruitment", "vacancy", "ssc", "upsc", "rrb", "cgl", "railway", "police bharti", "sarkari naukri", "नोकरी", "भरती"]):
            return {
                "domain": "employment_jobs",
                "label": "Government Employment & Recruitment",
                "department": "DoPT, SSC, UPSC, Railway Recruitment Boards",
                "is_confident": True
            }

        # 3. Identity Documents (Aadhaar, PAN, Passport, Voter, Ration)
        if any(w in q for w in ["passport", "tatkaal", "psk", "पासपोर्ट"]):
            return {
                "domain": "identity_personal",
                "sub_domain": "passport",
                "label": "Passport Seva & International Travel",
                "department": "Ministry of External Affairs (MEA)",
                "is_confident": True
            }
        if any(w in q for w in ["pan card", "e-pan", "nsdl", "utiitsl", "पॅन"]):
            return {
                "domain": "identity_personal",
                "sub_domain": "pan",
                "label": "Income Tax PAN Card Services",
                "department": "Income Tax Department, Ministry of Finance",
                "is_confident": True
            }
        if any(w in q for w in ["aadhaar", "uidai", "myaadhaar", "आधार"]):
            return {
                "domain": "identity_personal",
                "sub_domain": "aadhaar",
                "label": "Aadhaar eKYC & Identity Services",
                "department": "Unique Identification Authority of India (UIDAI)",
                "is_confident": True
            }
        if any(w in q for w in ["voter", "epic", "election card", "मतदान"]):
            return {
                "domain": "identity_personal",
                "sub_domain": "voter",
                "label": "Election Commission Voter Services",
                "department": "Election Commission of India (ECI)",
                "is_confident": True
            }
        if any(w in q for w in ["ration card", "ration", "nfsa", "रेशन"]):
            return {
                "domain": "identity_personal",
                "sub_domain": "ration",
                "label": "Food Security & Ration Card",
                "department": "Department of Food & Public Distribution",
                "is_confident": True
            }

        # 4. Certificates (Income, Caste, Domicile, Birth, Death)
        if any(w in q for w in ["income certificate", "tahsildar", "उत्पन्नाचा दाखला", "आय प्रमाण पत्र"]):
            return {
                "domain": "certificates",
                "label": "Revenue Authority Income Certificate",
                "department": "Revenue Department, State Government",
                "is_confident": True
            }
        if any(w in q for w in ["caste", "caste certificate", "validity", "obc", "sc", "st", "sebc", "जातीचा दाखला", "जाति प्रमाण"]):
            return {
                "domain": "certificates",
                "label": "Caste / Tribe Certificate & Verification",
                "department": "Social Welfare Department",
                "is_confident": True
            }
        if any(w in q for w in ["domicile", "residence certificate", "अधिवास", "मूल निवास"]):
            return {
                "domain": "certificates",
                "label": "Domicile & Nationality Services",
                "department": "Revenue Department",
                "is_confident": True
            }

        # 5. Agriculture & Farmer Schemes
        if any(w in q for w in ["kisan", "pm kisan", "crop insurance", "fasal bima", "kcc", "drip", "subsidy", "farm", "fertilizer", "कृषी", "शेतकरी", "किसान"]):
            return {
                "domain": "farmer_agriculture",
                "label": "Agriculture & Farmer Welfare Schemes",
                "department": "Ministry of Agriculture and Farmers Welfare",
                "is_confident": True
            }

        # 6. Health & Medical Welfare
        if any(w in q for w in ["ayushman", "pmjay", "health card", "hospital cover", "5 lakh", "आरोग्य", "आयुष्मान"]):
            return {
                "domain": "welfare_health",
                "label": "Health Welfare & Ayushman Bharat",
                "department": "National Health Authority (NHA)",
                "is_confident": True
            }

        # 7. Business & MSME
        if any(w in q for w in ["udyam", "msme", "mudra", "gst", "business loan", "shop act", "उद्योग"]):
            return {
                "domain": "business_msme",
                "label": "Business, MSME & Commercial Registrations",
                "department": "Ministry of MSME & GST Network",
                "is_confident": True
            }

        # 8. Pensions & Senior Citizens
        if any(w in q for w in ["pension", "jeevan pramaan", "life certificate", "epfo", "pf", "atal pension", "निवृत्तीवेतन", "पेंशन"]):
            return {
                "domain": "pension_social_security",
                "label": "Pension, Provident Fund & Social Security",
                "department": "DoPPW, EPFO & PFRDA",
                "is_confident": True
            }

        # 9. Transport & Vehicles
        if any(w in q for w in ["driving license", "dl", "rc", "parivahan", "sarathi", "vahan", "rto", "ड्रायव्हिंग"]):
            return {
                "domain": "transport_vehicles",
                "label": "Transport & Motor Vehicle Services",
                "department": "Ministry of Road Transport and Highways (MoRTH)",
                "is_confident": True
            }

        # 10. Grievances & RTI
        if any(w in q for w in ["grievance", "complaint", "cpgrams", "rti", "right to information", "तक्रार", "शिकायत"]):
            return {
                "domain": "grievance_legal",
                "label": "Public Grievances, RTI & Legal Rights",
                "department": "DARPG & DoPT",
                "is_confident": True
            }

        # General inquiry
        return {
            "domain": "universal",
            "label": "Universal Government Services",
            "department": "Government of India / State Departments",
            "is_confident": False
        }

    def process_query(self, query: str, language: str = "en") -> Dict[str, Any]:
        """
        Executes domain-aware search, isolates verified services, and structures a definitive answer.
        """
        domain_meta = self.identify_domain(query)
        target_domain = domain_meta["domain"]
        
        # Search catalog restricted to relevant domain if confident
        cat_filter = target_domain if domain_meta["is_confident"] and target_domain != "universal" else None
        matched_services = services_directory.search(query, category=cat_filter)

        # Build response
        if matched_services:
            primary_service = matched_services[0]
            citations = [
                {
                    "title": primary_service["portal_name"],
                    "source": primary_service["portal_url"].split("/")[2],
                    "snippet": f"Official Portal for {primary_service['title']}. SLA: {primary_service['sla_days']} days."
                },
                {
                    "title": "National Government Services Portal",
                    "source": "services.india.gov.in",
                    "snippet": "Verified directory entry under Digital India Citizen Services."
                }
            ]

            doc_bullets = "\n".join([f"- **{d['name']}** ({d['type'].title()} Proof)" for d in primary_service["required_documents"]])
            step_bullets = "\n".join([f"{i+1}. {step}" for i, step in enumerate(primary_service["workflow_steps"])])

            if language == "mr":
                content = (
                    f"### 🏛️ {primary_service['title_mr']}\n\n"
                    f"**विभाग / पोर्टल:** {primary_service['department']} ([{primary_service['portal_name']}]({primary_service['portal_url']}))\n\n"
                    f"#### १. महत्त्वाचे लाभ व माहिती:\n"
                    f"- {primary_service['benefits']}\n"
                    f"- **पात्रता:** {primary_service['eligibility']}\n"
                    f"- **शासकीय शुल्क:** {primary_service['fee']} | **निकालाचा कालावधी (SLA):** {primary_service['sla_days']} दिवस\n\n"
                    f"#### २. आवश्यक कागदपत्रे (Document Checklist):\n"
                    f"{doc_bullets}\n\n"
                    f"#### ३. संपूर्ण अर्ज प्रक्रिया (Application Process):\n"
                    f"{step_bullets}\n\n"
                    f"> 🤖 **संगणकीय साहाय्यक (AI Computer Use Agent):** आपल्या परवानगीने SARVAI चा अधिकृत डेस्कटॉप प्रतिनिधी हा फॉर्म **{primary_service['portal_name']}** वर उघडून आपोआप भरू शकतो! अंतिम मंजुरी आपण स्वतः तपासून सबमिट करू शकता."
                )
            elif language == "hi":
                content = (
                    f"### 🏛️ {primary_service['title_hi']}\n\n"
                    f"**विभाग / पोर्टल:** {primary_service['department']} ([{primary_service['portal_name']}]({primary_service['portal_url']}))\n\n"
                    f"#### 1. मुख्य लाभ एवं विवरण:\n"
                    f"- {primary_service['benefits']}\n"
                    f"- **पात्रता:** {primary_service['eligibility']}\n"
                    f"- **सरकारी शुल्क:** {primary_service['fee']} | **कार्यकाल (SLA):** {primary_service['sla_days']} कार्यदिवस\n\n"
                    f"#### 2. आवश्यक दस्तावेज (Mandatory Documents):\n"
                    f"{doc_bullets}\n\n"
                    f"#### 3. आवेदन प्रक्रिया (Application Workflow):\n"
                    f"{step_bullets}\n\n"
                    f"> 🤖 **कंप्यूटर यूज एजेंट:** आपकी स्पष्ट अनुमति पर SARVAI का अधिकृत एआई एजेंट **{primary_service['portal_name']}** पर फॉर्म खोलकर आपकी ड्राफ्ट जानकारी स्वतः भर सकता है। अंतिम सबमिट आपके व्यक्तिगत सत्यापन के बाद ही होगा।"
                )
            else:
                content = (
                    f"### 🏛️ {primary_service['title']}\n\n"
                    f"**Department / Portal:** {primary_service['department']} ([{primary_service['portal_name']}]({primary_service['portal_url']}))\n\n"
                    f"#### 1. Key Benefits & Official Provisions:\n"
                    f"- {primary_service['benefits']}\n"
                    f"- **Eligibility Criteria:** {primary_service['eligibility']}\n"
                    f"- **Statutory Fee:** {primary_service['fee']} | **Processing Timeline (SLA):** {primary_service['sla_days']} working days\n\n"
                    f"#### 2. Mandatory Document Checklist:\n"
                    f"{doc_bullets}\n\n"
                    f"#### 3. Step-by-Step Application Workflow:\n"
                    f"{step_bullets}\n\n"
                    f"> 🤖 **AI Computer Use Agent Available:** With your permission, our authorized desktop agent can navigate to **{primary_service['portal_name']}**, populate this form from your verified document wallet, and prepare the draft for your final review!"
                )

            follow_ups = [
                f"Open Computer Use Agent to fill {primary_service['title'][:30]}",
                f"Check my document wallet readiness for this service",
                f"What are the official helpline contacts for {primary_service['department'].split(',')[0]}?"
            ]

            action_card = {
                "action_type": "government_service",
                "service_id": primary_service["id"],
                "title": f"Apply Online: {primary_service['title'][:35]}",
                "subtitle": f"Official Portal: {primary_service['portal_name']}",
                "item_name": primary_service["title"],
                "details": {
                    "Department": primary_service["department"],
                    "Statutory Fee": primary_service["fee"],
                    "Processing SLA": f"{primary_service['sla_days']} Days",
                    "Computer Use": "Supported (Safe Auto-fill & Draft)"
                },
                "button_text": "Launch Computer Use Agent",
                "portal_url": primary_service["portal_url"]
            }

            return {
                "domain_detected": domain_meta,
                "content": content,
                "citations": citations,
                "follow_ups": follow_ups,
                "action_card": action_card,
                "matched_services": matched_services[:3]
            }

        # If question is too ambiguous, request clarification politely
        else:
            return {
                "domain_detected": domain_meta,
                "content": (
                    "### 🔍 Government Services Search\n\n"
                    f"I couldn't identify a direct government scheme or service matching **\"{query}\"**.\n\n"
                    "To provide accurate, verified information without unrelated results, please specify:\n"
                    "1. **Category:** (e.g., Scholarships, Identity, Caste/Income Certificates, Jobs, Farming, Housing, Health, Pensions)\n"
                    "2. **State / Central:** Which state or central government department you require.\n\n"
                    "**Popular Verified Services You Can Ask About:**\n"
                    "- *\"How to apply for NSP college scholarship?\"*\n"
                    "- *\"What documents are needed for Tahsildar income certificate?\"*\n"
                    "- *\"How to register for PM-Kisan Samman Nidhi?\"*\n"
                    "- *\"SSC CGL recruitment application process and eligibility\"*\n"
                    "- *\"Online driving license renewal on Parivahan Sarathi\"*"
                ),
                "citations": [
                    {"title": "National Portal of India", "source": "india.gov.in", "snippet": "Single window access to central and state public services."}
                ],
                "follow_ups": [
                    "Search National Scholarship Portal schemes",
                    "Apply for Tahsildar Income Certificate",
                    "PM-Kisan registration requirements",
                    "SSC Recruitment notification details"
                ],
                "action_card": None,
                "matched_services": []
            }

domain_search_engine = DomainSearchEngine()

