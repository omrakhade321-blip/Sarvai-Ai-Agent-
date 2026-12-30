"""
Universal Government Services Directory & Intelligence Engine
Contains comprehensive, verified Central & State government services across all domains,
with official portal URLs, eligibility criteria, mandatory document checklists, and workflow plans.
"""

from typing import List, Dict, Any, Optional

GOVERNMENT_SERVICES_CATALOG: List[Dict[str, Any]] = [
    # ==================== 1. EDUCATION & SCHOLARSHIPS ====================
    {
        "id": "gov_nsp_scholarship",
        "category": "education_scholarships",
        "category_name": "Education & Scholarships",
        "title": "National Scholarship Portal (NSP) - Central & UGC Schemes",
        "title_hi": "राष्ट्रीय छात्रवृत्ति पोर्टल (NSP) - केंद्र एवं यूजीसी योजनाएं",
        "title_mr": "राष्ट्रीय शिष्यवृत्ती पोर्टल (NSP) - केंद्रीय व विद्यापीठ योजना",
        "level": "Central Government",
        "department": "Ministry of Education & Ministry of Minority Affairs, Govt of India",
        "portal_name": "National Scholarship Portal (NSP)",
        "portal_url": "https://scholarships.gov.in",
        "benefits": "₹10,000 to ₹75,000 per academic year directly credited to student bank account (DBT).",
        "eligibility": "Students studying in Class 1 to Post-Graduation with family income under ₹2.5 Lakh/year (under ₹4.5 Lakh for certain merit schemes). Minimum 50% marks in previous exam.",
        "sla_days": 30,
        "fee": "₹0 (Completely Free)",
        "computer_use_supported": True,
        "keywords": ["scholarship", "nsp", "student", "college", "fees", "ugc", "pre-matric", "post-matric", "merit", "education grant", "शिष्यवृत्ती", "छात्रवृत्ति"],
        "required_documents": [
            {"id": "aadhaar", "name": "Student Aadhaar Card", "type": "identity"},
            {"id": "income_cert", "name": "Current Year Income Certificate (< ₹2.5 Lakh)", "type": "income"},
            {"id": "caste_cert", "name": "Caste / Category Certificate (if applicable)", "type": "caste"},
            {"id": "marksheet", "name": "Previous Qualifying Exam Marksheet", "type": "education"},
            {"id": "bonafide", "name": "College / School Bonafide Certificate & Fee Receipt", "type": "education"},
            {"id": "bank_passbook", "name": "Bank Passbook with Aadhaar Seeding", "type": "bank"}
        ],
        "workflow_steps": [
            "Open official NSP portal (scholarships.gov.in)",
            "Enter student OTR (One Time Registration) or Aadhaar eKYC",
            "Select matching scholarship scheme (Pre-Matric, Post-Matric, or Central Sector)",
            "Fill academic details, institute code, course, and roll number",
            "Upload verified bonafide certificate, marksheet, and income proof",
            "Review pre-filled application form against verified document wallet",
            "Generate draft confirmation for citizen review and submission"
        ]
    },
    {
        "id": "gov_pm_usp_scholarship",
        "category": "education_scholarships",
        "category_name": "Education & Scholarships",
        "title": "PM-USP Central Sector Scholarship for College & University Students",
        "title_hi": "पीएम-यूएसपी कॉलेज और विश्वविद्यालय छात्रों के लिए केंद्रीय छात्रवृत्ति",
        "title_mr": "महाविद्यालयीन विद्यार्थ्यांसाठी पीएम-यूएसपी केंद्रीय क्षेत्र शिष्यवृत्ती",
        "level": "Central Government",
        "department": "Department of Higher Education, Govt of India",
        "portal_name": "National Scholarship Portal (Higher Education)",
        "portal_url": "https://scholarships.gov.in",
        "benefits": "₹12,000 per year at graduation level; ₹20,000 per year at post-graduation level.",
        "eligibility": "Students above 80th percentile in relevant stream in Class 12 board exam, pursuing regular degree courses with gross parental income below ₹4.5 Lakh/year.",
        "sla_days": 45,
        "fee": "₹0",
        "computer_use_supported": True,
        "keywords": ["pm usp", "college scholarship", "university", "central sector", "higher education", "engineering scholarship", "degree"],
        "required_documents": [
            {"id": "aadhaar", "name": "Student Aadhaar Card", "type": "identity"},
            {"id": "class12_marksheet", "name": "Class 12 Board Marksheet (Showing 80+ Percentile)", "type": "education"},
            {"id": "income_cert", "name": "Family Income Certificate issued by competent revenue authority", "type": "income"},
            {"id": "admission_proof", "name": "Current College Admission Letter / ID Card", "type": "education"},
            {"id": "bank_passbook", "name": "Bank Account details with NPCI mapping", "type": "bank"}
        ],
        "workflow_steps": [
            "Navigate to scholarships.gov.in Higher Education Scheme section",
            "Map Class 12 board roll number and year of passing",
            "Validate percentile ranking against national database",
            "Auto-populate college AISHE code and academic discipline",
            "Attach student income and admission proofs from wallet",
            "Save application draft and display review summary"
        ]
    },
    {
        "id": "gov_aicte_pragati",
        "category": "education_scholarships",
        "category_name": "Education & Scholarships",
        "title": "AICTE Pragati Scholarship for Girl Students in Technical Education",
        "title_hi": "एआईसीटीई प्रगति छात्रवृत्ति - तकनीकी शिक्षा में छात्राओं के लिए",
        "title_mr": "तंत्रशिक्षण घेणाऱ्या विद्यार्थिनींसाठी एआयसीटीई प्रगती शिष्यवृत्ती",
        "level": "Central Government",
        "department": "All India Council for Technical Education (AICTE)",
        "portal_name": "AICTE / NSP Portal",
        "portal_url": "https://www.aicte-india.org/schemes/students-development-schemes",
        "benefits": "₹50,000 per annum for every year of technical degree or diploma study.",
        "eligibility": "Female students admitted to 1st year of AICTE approved technical degree/diploma program with family income under ₹8 Lakh/annum. Maximum 2 girls per family.",
        "sla_days": 30,
        "fee": "₹0",
        "computer_use_supported": True,
        "keywords": ["aicte", "pragati", "girl student", "engineering", "polytechnic", "diploma", "technical education", "महिला शिष्यवृत्ती"],
        "required_documents": [
            {"id": "aadhaar", "name": "Aadhaar Card", "type": "identity"},
            {"id": "allotment_letter", "name": "CAP Allotment Letter for Engineering / Diploma", "type": "education"},
            {"id": "income_cert", "name": "Tahsildar / Competent Authority Income Certificate", "type": "income"},
            {"id": "parents_affidavit", "name": "Parent Declaration (Max 2 girl children)", "type": "affidavit"}
        ],
        "workflow_steps": [
            "Access AICTE National Portal",
            "Authenticate student credentials",
            "Verify AICTE institution approval status",
            "Upload CAP merit allotment and tuition fee voucher",
            "Preview completed form fields"
        ]
    },

    # ==================== 2. IDENTITY & PERSONAL DOCUMENTS ====================
    {
        "id": "gov_aadhaar_services",
        "category": "identity_personal",
        "category_name": "Identity & Personal Documents",
        "title": "Aadhaar Update & Online Address / Document Update (UIDAI)",
        "title_hi": "आधार ऑनलाइन पता व दस्तावेज नवीनीकरण (UIDAI)",
        "title_mr": "आधार ऑनलाइन पत्ता व कागदपत्रे अद्ययावत सेवा (UIDAI)",
        "level": "Central Government",
        "department": "Unique Identification Authority of India (UIDAI)",
        "portal_name": "myAadhaar Portal (UIDAI)",
        "portal_url": "https://myaadhaar.uidai.gov.in",
        "benefits": "100% legal identity & address verification for all government DBT, banking, and citizen schemes.",
        "eligibility": "Any Indian resident holding a 12-digit Aadhaar number with linked mobile number for OTP.",
        "sla_days": 15,
        "fee": "₹50 (Statutory UIDAI update fee)",
        "computer_use_supported": True,
        "keywords": ["aadhaar", "uidai", "myaadhaar", "address change", "mobile link", "ekyc", "pvc card", "आधार", "आधार कार्ड दुरुस्ती"],
        "required_documents": [
            {"id": "poi", "name": "Proof of Identity (PAN / Passport / Voter ID)", "type": "identity"},
            {"id": "poa", "name": "Proof of Address (Electricity bill / Water bill / Rent Agreement / Bank statement)", "type": "address"}
        ],
        "workflow_steps": [
            "Open myaadhaar.uidai.gov.in",
            "User verifies via Aadhaar OTP login (Human Verification Checkpoint)",
            "Navigate to 'Document Update' or 'Address Update'",
            "Extract new address from verified document wallet",
            "Upload proof of identity and address PDFs",
            "Stop at final payment gateway for user authorization"
        ]
    },
    {
        "id": "gov_pan_card",
        "category": "identity_personal",
        "category_name": "Identity & Personal Documents",
        "title": "PAN Card Application (Instant e-PAN & NSDL / UTIITSL Physical PAN)",
        "title_hi": "पैन कार्ड आवेदन (त्वरित ई-पैन एवं एनएसडीएल / यूटीआई)",
        "title_mr": "पॅन कार्ड अर्ज (इन्स्टंट ई-पॅन व एनSDL / UTIITSL)",
        "level": "Central Government",
        "department": "Income Tax Department, Ministry of Finance, Govt of India",
        "portal_name": "Income Tax e-Filing & NSDL / Protean",
        "portal_url": "https://www.incometax.gov.in/iec/foportal",
        "benefits": "Permanent 10-digit alphanumeric tax identifier required for banking, ITR filing, business, and financial transactions.",
        "eligibility": "All Indian citizens aged 18+ (minors through legal guardian). Free instant e-PAN available for users with Aadhaar-linked mobile.",
        "sla_days": 10,
        "fee": "₹0 for instant e-PAN; ₹107 for physical laminated PAN card dispatched by speed post",
        "computer_use_supported": True,
        "keywords": ["pan", "pan card", "e-pan", "income tax", "nsdl", "uti", "tax id", "पॅन कार्ड"],
        "required_documents": [
            {"id": "aadhaar", "name": "Aadhaar Card with correct date of birth", "type": "identity"},
            {"id": "photo", "name": "Passport size digital photograph (JPG)", "type": "photo"},
            {"id": "signature", "name": "Digital signature image (JPG / PNG)", "type": "signature"}
        ],
        "workflow_steps": [
            "Navigate to Income Tax Instant e-PAN or Protean NSDL Form 49A",
            "Fill applicant personal details, father's name, and contact information",
            "Validate Aadhaar authentication parameters",
            "Attach scanned signature and photo formatted to 200 DPI",
            "Display filled form review for user verification"
        ]
    },
    {
        "id": "gov_passport_seva",
        "category": "identity_personal",
        "category_name": "Identity & Personal Documents",
        "title": "Passport Seva - Fresh Passport & Re-issue Online Application",
        "title_hi": "पासपोर्ट सेवा - नया पासपोर्ट एवं नवीनीकरण ऑनलाइन आवेदन",
        "title_mr": "पासपोर्ट सेवा - नवीन पारपत्र व नूतनीकरण ऑनलाइन अर्ज",
        "level": "Central Government",
        "department": "Consular, Passport & Visa (CPV) Division, Ministry of External Affairs",
        "portal_name": "Passport Seva Portal",
        "portal_url": "https://www.passportindia.gov.in",
        "benefits": "Official international travel identity and citizenship credential valid for 10 years (36 or 60 pages).",
        "eligibility": "Any Indian citizen. Normal and Tatkaal application tracks available across all Passport Seva Kendras (PSK / POPSK).",
        "sla_days": 21,
        "fee": "₹1,500 (Standard 36-page normal); ₹3,500 (Tatkaal)",
        "computer_use_supported": True,
        "keywords": ["passport", "passport seva", "psk", "tatkaal", "visa", "mea", "विदेश यात्रा", "पासपोर्ट"],
        "required_documents": [
            {"id": "aadhaar", "name": "Aadhaar Card", "type": "identity"},
            {"id": "birth_proof", "name": "Birth Certificate / School Leaving Certificate / PAN", "type": "birth"},
            {"id": "address_proof", "name": "Passbook with 1-year transactions / Electricity Bill / Voter ID", "type": "address"}
        ],
        "workflow_steps": [
            "Open official Passport Seva portal (passportindia.gov.in)",
            "Select nearest Regional Passport Office (RPO) and Passport Seva Kendra (PSK)",
            "Enter personal details, family details, and emergency contact",
            "Fill past passport history and legal declaration checkboxes",
            "Upload verified identity and address proofs",
            "Stop at PSK appointment slot selection & payment for user confirmation"
        ]
    },
    {
        "id": "gov_voter_id",
        "category": "identity_personal",
        "category_name": "Identity & Personal Documents",
        "title": "Voter ID Card (Form 6 New Enrollment / Form 8 Correction & Shifting)",
        "title_hi": "मतदाता पहचान पत्र (फॉर्म 6 नया पंजीकरण / फॉर्म 8 सुधार)",
        "title_mr": "मतदार ओळखपत्र (फॉर्म ६ नवीन नोंदणी / फॉर्म ८ दुरुस्ती व पत्ता बदल)",
        "level": "Central & State Election Commissions",
        "department": "Election Commission of India (ECI)",
        "portal_name": "ECI Voters' Service Portal",
        "portal_url": "https://voters.eci.gov.in",
        "benefits": "Constitutional right to vote in Lok Sabha, Vidhan Sabha, and local elections; valid national proof of identity and address.",
        "eligibility": "Indian citizens who have attained 18 years of age on or before the qualifying date.",
        "sla_days": 20,
        "fee": "₹0 (Completely Free)",
        "computer_use_supported": True,
        "keywords": ["voter id", "epic", "election", "form 6", "form 8", "eci", "voting card", "मतदान कार्ड"],
        "required_documents": [
            {"id": "photo", "name": "Passport photo (JPG)", "type": "photo"},
            {"id": "age_proof", "name": "Birth Certificate / 10th Marksheet / PAN / Aadhaar", "type": "birth"},
            {"id": "residence_proof", "name": "Aadhaar / Utility Bill / Bank Passbook / Ration Card", "type": "address"}
        ],
        "workflow_steps": [
            "Open voters.eci.gov.in",
            "Select Form 6 (New Voter) or Form 8 (Correction)",
            "Choose Assembly Constituency and Parliamentary District",
            "Populate elector name, gender, date of birth, and permanent address",
            "Upload photograph and supporting documents",
            "Generate review summary before user clicks final submit"
        ]
    },
    {
        "id": "gov_ration_card",
        "category": "identity_personal",
        "category_name": "Identity & Personal Documents",
        "title": "National Food Security Act (NFSA) Ration Card & Smart Card",
        "title_hi": "राष्ट्रीय खाद्य सुरक्षा अधिनियम (NFSA) राशन कार्ड ऑनलाइन",
        "title_mr": "राष्ट्रीय अन्न सुरक्षा योजना (NFSA) रेशन कार्ड व कुटुंब नाव नोंदणी",
        "level": "State Government & NFSA",
        "department": "Department of Food, Civil Supplies & Consumer Affairs",
        "portal_name": "National Food Security Portal (NFSA) & State PDS",
        "portal_url": "https://nfsa.gov.in",
        "benefits": "Subsidized foodgrains (rice, wheat, coarse grains) under PMGKAY, essential civic identity, and family composition record.",
        "eligibility": "Families residing in the state belonging to AAY (Antyodaya), BPL, or Priority Household (PHH) criteria.",
        "sla_days": 30,
        "fee": "₹20 to ₹50 depending on state smart card charges",
        "computer_use_supported": True,
        "keywords": ["ration card", "nfsa", "pds", "pmgkay", "food grain", "bpl", "aay", "रेशन कार्ड", "राशन"],
        "required_documents": [
            {"id": "aadhaar_all", "name": "Aadhaar cards of all family members", "type": "identity"},
            {"id": "income_cert", "name": "Family Income Certificate", "type": "income"},
            {"id": "residence_proof", "name": "Electricity Bill / House Tax Receipt", "type": "address"},
            {"id": "bank_passbook", "name": "Bank Passbook of Female Head of Family", "type": "bank"}
        ],
        "workflow_steps": [
            "Access State Food & Civil Supplies Portal via nfsa.gov.in",
            "Fill Head of Household details and family member roster",
            "Map LPG connection number and bank details for DBT",
            "Upload individual Aadhaar copies and income proof",
            "Prepare final application preview"
        ]
    },

    # ==================== 3. CASTE, INCOME, DOMICILE & CIVIL CERTIFICATES ====================
    {
        "id": "gov_income_certificate",
        "category": "certificates",
        "category_name": "Caste, Income & Domicile Certificates",
        "title": "Revenue Department Income Certificate (Tahsildar / SDO)",
        "title_hi": "राजस्व विभाग आय प्रमाण पत्र (तहसीलदार / एसडीएम)",
        "title_mr": "महसूल विभाग वार्षिक उत्पन्न दाखला (तहसीलदार / उपविभागीय अधिकारी)",
        "level": "State Government",
        "department": "Revenue Department, State Government (e-District / Aaple Sarkar / Edistrict Portals)",
        "portal_name": "State e-District / Citizen Services Gateway",
        "portal_url": "https://services.india.gov.in",
        "benefits": "Essential document for all government scholarships, fee reimbursement, EWS quota, PM schemes, and welfare subsidies.",
        "eligibility": "Any state resident who derives income from agriculture, business, profession, or salaried employment.",
        "sla_days": 15,
        "fee": "₹33.60 to ₹50 (Government facilitation charges)",
        "computer_use_supported": True,
        "keywords": ["income certificate", "tahsildar", "e-district", "scholarship document", "उत्पन्नाचा दाखला", "आय प्रमाण पत्र"],
        "required_documents": [
            {"id": "id_proof", "name": "Aadhaar Card / Voter ID", "type": "identity"},
            {"id": "address_proof", "name": "Ration Card / Electricity Bill / Gram Panchayat Tax Receipt", "type": "address"},
            {"id": "income_proof", "name": "Salary Slip / Form 16 / ITR / Talathi Report / Farm 7/12 extract", "type": "income"},
            {"id": "self_declaration", "name": "Self Declaration / Affidavit (Format provided on portal)", "type": "affidavit"}
        ],
        "workflow_steps": [
            "Open State e-District portal (e.g. Aaple Sarkar / edistrict.delhi.gov.in / edistrict.up.gov.in)",
            "Select 'Revenue Department' -> 'Income Certificate'",
            "Enter applicant personal details and source of income breakdown",
            "Attach Talathi / Patwari report or salary documentation",
            "Review pre-filled digital form for citizen verification"
        ]
    },
    {
        "id": "gov_caste_certificate",
        "category": "certificates",
        "category_name": "Caste, Income & Domicile Certificates",
        "title": "Caste / Tribe Certificate & Caste Validity (SC / ST / OBC / VJNT / SEBC)",
        "title_hi": "जाति प्रमाण पत्र एवं वैधता (SC / ST / OBC / SEBC)",
        "title_mr": "जात प्रमाणपत्र व जात पडताळणी दाखला (SC / ST / OBC / VJNT / SEBC)",
        "level": "State Government",
        "department": "Social Welfare & Tribal Development Department",
        "portal_name": "State e-District & Caste Scrutiny Portal",
        "portal_url": "https://services.india.gov.in",
        "benefits": "Statutory reservation benefits in government jobs, competitive exams, university admissions, and dedicated welfare schemes.",
        "eligibility": "Citizens belonging to constitutionally recognized Scheduled Castes, Scheduled Tribes, or Other Backward Classes with ancestral proof.",
        "sla_days": 21,
        "fee": "₹33.60 to ₹60",
        "computer_use_supported": True,
        "keywords": ["caste certificate", "caste validity", "obc", "sc", "st", "sebc", "social justice", "जातीचा दाखला", "जाति प्रमाण पत्र"],
        "required_documents": [
            {"id": "applicant_lc", "name": "Applicant School Leaving Certificate (mentioning caste)", "type": "education"},
            {"id": "father_lc", "name": "Father / Paternal Relative School Leaving Certificate (prior to cutoff year)", "type": "education"},
            {"id": "revenue_record", "name": "Ancestral Land 7/12 or Birth/Death extract", "type": "revenue"},
            {"id": "aadhaar", "name": "Applicant Aadhaar Card", "type": "identity"}
        ],
        "workflow_steps": [
            "Access State Caste Portal / e-District Revenue services",
            "Input family pedigree genealogy tree and historical residence",
            "Map paternal relative proofs establishing constitutional cutoff date",
            "Upload certified scans of school certificates",
            "Present draft review summary to citizen"
        ]
    },
    {
        "id": "gov_domicile_certificate",
        "category": "certificates",
        "category_name": "Caste, Income & Domicile Certificates",
        "title": "Domicile & Age / Nationality Certificate",
        "title_hi": "मूल निवास (डोमिसाइल) एवं नागरिकता प्रमाण पत्र",
        "title_mr": "अधिवास (डोमिसाइल) व राष्ट्रीयत्व प्रमाणपत्र",
        "level": "State Government",
        "department": "Revenue Department, State Government",
        "portal_name": "State e-District Citizen Services",
        "portal_url": "https://services.india.gov.in",
        "benefits": "Proof of permanent state residency for state quota in NEET, CET, MPSC, UPSC, and state government jobs.",
        "eligibility": "Continuous residence in the state for minimum 10 to 15 years (supported by school or residence records).",
        "sla_days": 15,
        "fee": "₹33.60 to ₹50",
        "computer_use_supported": True,
        "keywords": ["domicile", "residence certificate", "nationality", "cet quota", "neet domicile", "अधिवास प्रमाणपत्र", "निवास प्रमाण पत्र"],
        "required_documents": [
            {"id": "residence_proof_15yr", "name": "Proof of 15 years residence (Electricity bills / Rent receipts / School records)", "type": "address"},
            {"id": "school_lc", "name": "School Leaving Certificate / College Bonafide", "type": "education"},
            {"id": "aadhaar", "name": "Aadhaar Card", "type": "identity"}
        ],
        "workflow_steps": [
            "Open State e-District portal",
            "Choose 'Age, Nationality & Domicile Certificate'",
            "Fill address history spanning required statutory residency duration",
            "Attach verified address proofs from document wallet",
            "Generate review file for citizen check"
        ]
    },
    {
        "id": "gov_birth_death_cert",
        "category": "certificates",
        "category_name": "Caste, Income & Domicile Certificates",
        "title": "Birth & Death Registration & Official Certificate Download (Civil Registration System - CRS)",
        "title_hi": "जन्म एवं मृत्यु प्रमाण पत्र पंजीकरण एवं डाउनलोड (CRS पोर्टल)",
        "title_mr": "जन्म व मृत्यू नोंदणी व अधिकृत दाखला (नागरी नोंदणी प्रणाली - CRS)",
        "level": "Central & Municipal / Gram Panchayat",
        "department": "Office of the Registrar General, India & Local Municipal Bodies",
        "portal_name": "Civil Registration System (CRS)",
        "portal_url": "https://crsorgi.gov.in",
        "benefits": "Primary proof of birth date and legal parentage for school admission, passport, driving license, and civil inheritance.",
        "eligibility": "Every birth or death occurring in India, registered within 21 days at the local hospital, municipal ward, or Gram Panchayat.",
        "sla_days": 7,
        "fee": "₹0 within 21 days; nominal late fee of ₹2 to ₹10 thereafter",
        "computer_use_supported": True,
        "keywords": ["birth certificate", "death certificate", "crs", "municipal", "gram panchayat", "जन्म दाखला", "मृत्यू दाखला"],
        "required_documents": [
            {"id": "hospital_slip", "name": "Hospital Discharge / Birth Slip or Institutional Death Summary", "type": "medical"},
            {"id": "parents_id", "name": "Parents' Aadhaar cards", "type": "identity"}
        ],
        "workflow_steps": [
            "Open crsorgi.gov.in or municipal portal",
            "Select Event Type (Birth / Death) and Date Range",
            "Search registration number or hospital record",
            "Download digitally signed certified copy"
        ]
    },

    # ==================== 4. AGRICULTURE & FARMER SCHEMES ====================
    {
        "id": "gov_pm_kisan",
        "category": "farmer_agriculture",
        "category_name": "Agriculture & Farmer Schemes",
        "title": "PM-Kisan Samman Nidhi (₹6,000 Annual Direct Income Support)",
        "title_hi": "पीएम किसान सम्मान निधि (₹6,000 वार्षिक प्रत्यक्ष आय सहायता)",
        "title_mr": "पीएम-किसान सन्मान निधी योजना (वार्षिक ₹६,००० थेट बँक खात्यात)",
        "level": "Central Government",
        "department": "Department of Agriculture and Farmers Welfare, Govt of India",
        "portal_name": "PM-Kisan Portal",
        "portal_url": "https://pmkisan.gov.in",
        "benefits": "₹6,000 per year transferred in 3 equal installments of ₹2,000 every 4 months directly into farmer's bank account via Aadhaar-linked DBT.",
        "eligibility": "All landholding farmer families with cultivable landholding in their names. Requires mandatory Aadhaar OTP eKYC and land seeding.",
        "sla_days": 15,
        "fee": "₹0 (Completely Free)",
        "computer_use_supported": True,
        "keywords": ["pm kisan", "farmer", "kisan", "pmkisan", "ekyc", "6000", "agriculture dbt", "land seeding", "शेतकरी अनुदान", "पीएम किसान"],
        "required_documents": [
            {"id": "aadhaar", "name": "Farmer Aadhaar Card", "type": "identity"},
            {"id": "land_record", "name": "RoR / Land Ownership Record (7/12, Khasra, Khatauni)", "type": "land"},
            {"id": "bank_passbook", "name": "Active Bank Account linked with NPCI / Aadhaar", "type": "bank"}
        ],
        "workflow_steps": [
            "Open pmkisan.gov.in",
            "Select 'New Farmer Registration' or 'eKYC Status'",
            "Enter Aadhaar and State/District selection",
            "Verify land survey numbers (Khata / Khasra number) and area",
            "Confirm bank account DBT seeding status",
            "Save registration and show application review summary"
        ]
    },
    {
        "id": "gov_kisan_credit_card",
        "category": "farmer_agriculture",
        "category_name": "Agriculture & Farmer Schemes",
        "title": "Kisan Credit Card (KCC) - Concessional Crop Loan at 4% Interest",
        "title_hi": "किसान क्रेडिट कार्ड (KCC) - 4% ब्याज पर रियायती कृषि ऋण",
        "title_mr": "किसान क्रेडिट कार्ड (KCC) - ४% सवलतीच्या दरात पीक कर्ज",
        "level": "Central Government & NABARD",
        "department": "Ministry of Agriculture & NABARD",
        "portal_name": "JanSamarth / PM-Kisan KCC Portal",
        "portal_url": "https://www.jansamarth.in",
        "benefits": "Credit limit up to ₹3 Lakh at effectively 4% annual interest rate (with 3% prompt repayment incentive). Covers crop cultivation and maintenance.",
        "eligibility": "Individual or joint cultivators, tenant farmers, sharecroppers, and SHGs engaged in agriculture or allied activities.",
        "sla_days": 14,
        "fee": "₹0 processing fee up to ₹3 Lakh",
        "computer_use_supported": True,
        "keywords": ["kcc", "kisan credit card", "crop loan", "agriculture loan", "nabard", "jansamarth", "पीक कर्ज"],
        "required_documents": [
            {"id": "land_record", "name": "Current Year Land Holding 7/12 & 8-A Extract", "type": "land"},
            {"id": "aadhaar", "name": "Aadhaar Card", "type": "identity"},
            {"id": "pan", "name": "PAN Card / Form 60", "type": "identity"},
            {"id": "crop_declaration", "name": "Cropping Pattern Declaration / Sowing Certificate", "type": "agriculture"}
        ],
        "workflow_steps": [
            "Access JanSamarth Agriculture Credit Portal",
            "Choose 'Kisan Credit Card Scheme'",
            "Input land holding in hectares and select seasonal crops",
            "Calculate permissible scale of finance limit",
            "Review bank branch routing and submit loan draft"
        ]
    },
    {
        "id": "gov_pm_fasal_bima",
        "category": "farmer_agriculture",
        "category_name": "Agriculture & Farmer Schemes",
        "title": "Pradhan Mantri Fasal Bima Yojana (PMFBY) Crop Insurance",
        "title_hi": "प्रधानमंत्री फसल बीमा योजना (PMFBY) फसल सुरक्षा",
        "title_mr": "प्रधानमंत्री पीक विमा योजना (PMFBY) - नैसर्गिक आपत्ती संरक्षण",
        "level": "Central Government",
        "department": "Ministry of Agriculture & Farmers Welfare",
        "portal_name": "PMFBY Portal",
        "portal_url": "https://pmfby.gov.in",
        "benefits": "Complete insurance coverage against non-preventable natural risks (drought, flood, unseasonal rain, pests) at nominal premium (1.5% - 2%).",
        "eligibility": "All farmers growing notified crops in notified areas during Kharif and Rabi seasons.",
        "sla_days": 10,
        "fee": "1.5% for Rabi, 2% for Kharif crops (Nominal ₹1 token premium in Maharashtra and select states)",
        "computer_use_supported": True,
        "keywords": ["pmfby", "crop insurance", "fasal bima", "drought", "flood relief", "unseasonal rain", "पीक विमा"],
        "required_documents": [
            {"id": "sowing_cert", "name": "Sowing Certificate / Talathi Panchnama", "type": "agriculture"},
            {"id": "land_record", "name": "7/12 Land Extract", "type": "land"},
            {"id": "bank_passbook", "name": "Bank Passbook with IFSC", "type": "bank"}
        ],
        "workflow_steps": [
            "Open pmfby.gov.in",
            "Select current crop season (Kharif / Rabi)",
            "Enter Survey / Gut Number and crop acreage",
            "Attach sowing declaration and bank account details",
            "Display premium receipt and policy draft"
        ]
    },

    # ==================== 5. WELFARE & FINANCIAL ASSISTANCE ====================
    {
        "id": "gov_ayushman_bharat",
        "category": "welfare_health",
        "category_name": "Health & Medical Welfare",
        "title": "Ayushman Bharat PM-JAY (₹5 Lakh Free Annual Health Cover)",
        "title_hi": "आयुष्मान भारत PM-JAY (₹5 लाख मुफ्त वार्षिक स्वास्थ्य बीमा)",
        "title_mr": "आयुष्मान भारत - प्रधानमंत्री जन आरोग्य योजना (₹५ लाख मोफत उपचार)",
        "level": "Central Government",
        "department": "National Health Authority (NHA), Ministry of Health & Family Welfare",
        "portal_name": "Ayushman Beneficiary Portal (NHA)",
        "portal_url": "https://beneficiary.nha.gov.in",
        "benefits": "Cashless in-patient hospitalization cover up to ₹5,00,000 per family per year across 27,000+ empaneled public and private hospitals nationwide.",
        "eligibility": "Deprived rural and urban families identified under SECC 2011, NFSA ration card holders, and citizens aged 70+ (Vayoshreshtha Ayushman scheme).",
        "sla_days": 5,
        "fee": "₹0 (Completely Free Golden Card)",
        "computer_use_supported": True,
        "keywords": ["ayushman", "pmjay", "health insurance", "ayushman card", "5 lakh", "hospital", "cashless treatment", "आरोग्य कार्ड", "आयुष्मान"],
        "required_documents": [
            {"id": "aadhaar", "name": "Aadhaar Card with mobile OTP", "type": "identity"},
            {"id": "ration_card", "name": "Ration Card (NFSA / BPL / PHH)", "type": "welfare"}
        ],
        "workflow_steps": [
            "Open beneficiary.nha.gov.in",
            "Search eligibility using Aadhaar number, Ration Card, or PM-JAY Family ID",
            "Perform Face / OTP eKYC verification",
            "Match personal photo with Aadhaar database records",
            "Generate and download official Ayushman PVC card PDF"
        ]
    },
    {
        "id": "gov_pm_awas",
        "category": "welfare_housing",
        "category_name": "Housing & Financial Assistance",
        "title": "Pradhan Mantri Awas Yojana (PMAY-U / PMAY-G) Housing Subsidy",
        "title_hi": "प्रधानमंत्री आवास योजना (PMAY) पक्के मकान हेतु सब्सिडी",
        "title_mr": "प्रधानमंत्री आवास योजना (PMAY) - स्वतःच्या हक्काचे पक्के घर",
        "level": "Central Government",
        "department": "Ministry of Housing and Urban Affairs & Ministry of Rural Development",
        "portal_name": "PMAY-MIS Portal",
        "portal_url": "https://pmaymis.gov.in",
        "benefits": "Financial assistance of ₹1.20 Lakh to ₹2.50 Lakh direct subsidy for constructing or purchasing a permanent pucca house.",
        "eligibility": "EWS / LIG / MIG families who do not own a pucca house anywhere in India. Female ownership or co-ownership mandatory for urban component.",
        "sla_days": 45,
        "fee": "₹0",
        "computer_use_supported": True,
        "keywords": ["pmay", "awas yojana", "housing subsidy", "pucca house", "pradhan mantri awas", "घरकुल योजना"],
        "required_documents": [
            {"id": "aadhaar", "name": "Aadhaar Cards of all family members", "type": "identity"},
            {"id": "income_cert", "name": "Income Certificate (< ₹3 Lakh for EWS; < ₹6 Lakh for LIG)", "type": "income"},
            {"id": "property_proof", "name": "Plot Land Title / Non-encumbrance certificate / Gram Panchayat NOC", "type": "property"},
            {"id": "bank_passbook", "name": "Bank Passbook with Aadhaar linkage", "type": "bank"}
        ],
        "workflow_steps": [
            "Navigate to pmaymis.gov.in Citizen Assessment section",
            "Input Aadhaar Number and Name as per Aadhaar",
            "Populate family composition, current housing condition, and income bracket",
            "Attach land deed and bank details for DBT installment scheduling",
            "Display filled application draft for citizen review"
        ]
    },
    {
        "id": "gov_sukanya_samriddhi",
        "category": "welfare_women",
        "category_name": "Women & Child Welfare",
        "title": "Sukanya Samriddhi Yojana (SSY) - High Interest Girl Child Scheme",
        "title_hi": "सुकन्या समृद्धि योजना (SSY) - बालिकाओं के लिए उच्च ब्याज बचत",
        "title_mr": "सुकन्या समृद्धी योजना (SSY) - मुलींसाठी ८.२% उच्च व्याज बचत योजना",
        "level": "Central Government",
        "department": "Department of Posts & Ministry of Finance, Govt of India",
        "portal_name": "India Post / National Savings Institute",
        "portal_url": "https://www.indiapost.gov.in",
        "benefits": "8.2% sovereign tax-free interest rate (highest among small savings), Section 80C deduction up to ₹1.5 Lakh, maturity payout for girl's higher education/marriage.",
        "eligibility": "Girl child up to 10 years of age, opened by natural or legal guardian. Maximum 2 accounts per family.",
        "sla_days": 7,
        "fee": "Minimum initial deposit of ₹250",
        "computer_use_supported": True,
        "keywords": ["sukanya", "ssy", "girl child", "post office", "savings", "tax free", "सुकन्या समृद्धी योजना"],
        "required_documents": [
            {"id": "child_birth_cert", "name": "Girl Child Birth Certificate (with child name)", "type": "birth"},
            {"id": "guardian_id", "name": "Guardian Aadhaar & PAN Card", "type": "identity"},
            {"id": "guardian_address", "name": "Proof of Address of Guardian", "type": "address"}
        ],
        "workflow_steps": [
            "Open India Post IPPB Online Enrollment Gateway",
            "Populate girl child date of birth and parent identity particulars",
            "Choose nearest Post Office or authorized commercial bank branch",
            "Generate pre-filled Form 1 for instant doorstep verification"
        ]
    },

    # ==================== 6. GOVERNMENT EMPLOYMENT & RECRUITMENT ====================
    {
        "id": "gov_ssc_recruitment",
        "category": "employment_jobs",
        "category_name": "Government Employment & Recruitment",
        "title": "Staff Selection Commission (SSC) - CGL, CHSL, MTS, GD Constable",
        "title_hi": "कर्मचारी चयन आयोग (SSC) - सीजीएल, सीएचएसएल, एमटीएस, जीडी",
        "title_mr": "कर्मचारी निवड आयोग (SSC) - CGL, CHSL, MTS व जीडी कॉन्स्टेबल भरती",
        "level": "Central Government",
        "department": "Department of Personnel and Training (DoPT), Govt of India",
        "portal_name": "Staff Selection Commission (SSC) Portal",
        "portal_url": "https://ssc.gov.in",
        "benefits": "Direct recruitment into Group 'B' and Group 'C' posts in Central Government Ministries, Departments, and Subordinate Offices.",
        "eligibility": "10th Pass (MTS/GD), 12th Pass (CHSL), or Bachelor's Degree (CGL). Age limits 18 to 32 years with statutory OBC/SC/ST relaxations.",
        "sla_days": 30,
        "fee": "₹100 (Completely Free for Women, SC, ST, PwD, and ESM candidates)",
        "computer_use_supported": True,
        "keywords": ["ssc", "government job", "cgl", "chsl", "mts", "gd constable", "sarkari naukri", "recruitment", "भरती", "सरकारी नोकरी"],
        "required_documents": [
            {"id": "aadhaar", "name": "Aadhaar Card", "type": "identity"},
            {"id": "marksheet", "name": "10th / 12th / Degree Marksheet and Passing Certificate", "type": "education"},
            {"id": "caste_cert", "name": "Category Certificate (OBC-NCL / EWS / SC / ST)", "type": "caste"},
            {"id": "photo_live", "name": "Live Webcam Photo & Scanned Signature (10-20 KB)", "type": "photo"}
        ],
        "workflow_steps": [
            "Open new official SSC portal (ssc.gov.in)",
            "Enter candidate One-Time Registration (OTR) credentials",
            "Select active exam notification (e.g. CGL 2026 / CHSL 2026)",
            "Choose 3 exam center cities in preferred order",
            "Upload scanned signature and capture live photo matching dimensions",
            "Validate all academic details and stop at review step before final submission"
        ]
    },
    {
        "id": "gov_upsc_recruitment",
        "category": "employment_jobs",
        "category_name": "Government Employment & Recruitment",
        "title": "UPSC Civil Services (IAS / IPS / IFS) & Engineering / NDA / CDS",
        "title_hi": "संघ लोक सेवा आयोग (UPSC) - सिविल सेवा (IAS/IPS) एवं रक्षा सेवाएं",
        "title_mr": "केंद्रीय लोकसेवा आयोग (UPSC) - नागरी सेवा (IAS/IPS) व संरक्षण भरती",
        "level": "Central Government",
        "department": "Union Public Service Commission (UPSC)",
        "portal_name": "UPSC Online Application Portal",
        "portal_url": "https://upsconline.nic.in",
        "benefits": "Premier national leadership careers in All India Services and Central Civil Services.",
        "eligibility": "Graduation in any discipline for CSE; 12th pass with Physics & Maths for NDA / Naval Academy.",
        "sla_days": 30,
        "fee": "₹100 (Exempted for Female / SC / ST / PwBD)",
        "computer_use_supported": True,
        "keywords": ["upsc", "ias", "ips", "civil services", "nda", "cds", "upsconline", "यूपीएससी"],
        "required_documents": [
            {"id": "photo_id", "name": "Government Photo ID (Aadhaar / Voter ID / Passport)", "type": "identity"},
            {"id": "degree_proof", "name": "Degree Certificate / Marksheet", "type": "education"},
            {"id": "photo_sign", "name": "Standardized photo and signature conforming to UPSC pixels", "type": "photo"}
        ],
        "workflow_steps": [
            "Navigate to upsconline.nic.in OTR module",
            "Select Part-I and Part-II registration stages",
            "Populate academic and community quotas",
            "Choose Optional Subject and Exam Center",
            "Preview complete declaration before candidate clicks final confirmation"
        ]
    },
    {
        "id": "gov_rrb_railway",
        "category": "employment_jobs",
        "category_name": "Government Employment & Recruitment",
        "title": "Railway Recruitment Board (RRB) - ALP, Technician, NTPC & Group D",
        "title_hi": "रेलवे भर्ती बोर्ड (RRB) - सहायक लोको पायलट, एनटीपीसी एवं ग्रुप डी",
        "title_mr": "रेल्वे भरती मंडळ (RRB) - ALP, तंत्रज्ञ, NTPC व ग्रुप डी भरती",
        "level": "Central Government",
        "department": "Ministry of Railways, Govt of India",
        "portal_name": "RRB Apply Central Portal",
        "portal_url": "https://rrbapply.gov.in",
        "benefits": "Permanent employment in Indian Railways with railway passes, medical facilities, and secure central pay scales.",
        "eligibility": "10th + ITI / Diploma / Degree depending on technical or non-technical post.",
        "sla_days": 30,
        "fee": "₹500 (₹400 refunded after appearing in CBT-1); ₹250 for reserved categories (Full refund)",
        "computer_use_supported": True,
        "keywords": ["railway", "rrb", "alp", "technician", "ntpc", "group d", "railway jobs", "रेल्वे भरती"],
        "required_documents": [
            {"id": "aadhaar", "name": "Aadhaar Card", "type": "identity"},
            {"id": "iti_diploma", "name": "ITI / Diploma / 10th / Degree Certificate", "type": "education"},
            {"id": "caste_cert", "name": "Central Format Caste Certificate (for refund and fee waiver)", "type": "caste"}
        ],
        "workflow_steps": [
            "Open rrbapply.gov.in",
            "Complete recruitment profile registration",
            "Select RRB Region (e.g. Mumbai, Secunderabad, Bhopal, Delhi)",
            "Choose post preferences based on technical qualifications",
            "Upload passport photograph and signature",
            "Present detailed review page to candidate"
        ]
    },

    # ==================== 7. BUSINESS, MSME & ENTREPRENEURSHIP ====================
    {
        "id": "gov_udyam_msme",
        "category": "business_msme",
        "category_name": "Business & Entrepreneurship Registrations",
        "title": "Udyam MSME Online Registration (Zero Cost & Instant Certificate)",
        "title_hi": "उद्यम एमएसएमई ऑनलाइन पंजीकरण (निःशुल्क एवं त्वरित प्रमाण पत्र)",
        "title_mr": "उद्यम एमएसएमई ऑनलाइन नोंदणी (मोफत व तात्काळ अधिकृत प्रमाणपत्र)",
        "level": "Central Government",
        "department": "Ministry of Micro, Small and Medium Enterprises (MSME), Govt of India",
        "portal_name": "Udyam Registration Portal",
        "portal_url": "https://udyamregistration.gov.in",
        "benefits": "Priority bank lending, collateral-free credit, 50% patent subsidy, electricity tariff concessions, protection against delayed payments under MSMED Act.",
        "eligibility": "Any individual proprietor, partnership, LLP, private limited company running a manufacturing or service enterprise in India.",
        "sla_days": 2,
        "fee": "₹0 (Completely Free - Official Government Portal)",
        "computer_use_supported": True,
        "keywords": ["udyam", "msme", "business registration", "small business", "proprietor", "gumasta", "उद्योग आधार", "उद्यम नोंदणी"],
        "required_documents": [
            {"id": "aadhaar", "name": "Proprietor / Managing Partner Aadhaar Card", "type": "identity"},
            {"id": "pan", "name": "PAN Card of Enterprise or Proprietor", "type": "identity"},
            {"id": "gstin", "name": "GSTIN (Exempted if below GST threshold)", "type": "business"},
            {"id": "bank_passbook", "name": "Current or Savings Bank Account details", "type": "bank"}
        ],
        "workflow_steps": [
            "Open udyamregistration.gov.in",
            "Authenticate via Aadhaar OTP",
            "Validate PAN with CBDT database",
            "Input enterprise name, plant address, and National Industrial Classification (NIC) 5-digit code",
            "Specify number of employees and investment in plant/machinery",
            "Review pre-filled Udyam summary and prepare for submission"
        ]
    },
    {
        "id": "gov_pm_mudra",
        "category": "business_msme",
        "category_name": "Business & Entrepreneurship Registrations",
        "title": "Pradhan Mantri MUDRA Yojana (PMMY) - Loans up to ₹20 Lakh",
        "title_hi": "प्रधानमंत्री मुद्रा योजना (PMMY) - ₹20 लाख तक व्यापार ऋण",
        "title_mr": "प्रधानमंत्री मुद्रा योजना (PMMY) - ₹२० लाखांपर्यंत विनातारण व्यवसाय कर्ज",
        "level": "Central Government",
        "department": "Department of Financial Services, Ministry of Finance",
        "portal_name": "Udyamimitra / JanSamarth Portal",
        "portal_url": "https://www.udyamimitra.in",
        "benefits": "Collateral-free micro loans: Shishu (up to ₹50,000), Kishore (₹50,000 to ₹5 Lakh), Tarun (₹5 Lakh to ₹10 Lakh), Tarun Plus (up to ₹20 Lakh).",
        "eligibility": "Non-corporate, non-farm small/micro enterprises engaged in trading, manufacturing, or service sectors.",
        "sla_days": 15,
        "fee": "₹0 processing fee for Shishu and Kishore loans",
        "computer_use_supported": True,
        "keywords": ["mudra", "mudra loan", "shishu", "kishore", "tarun", "business loan", "collateral free", "मुद्रा कर्ज"],
        "required_documents": [
            {"id": "id_proof", "name": "Aadhaar Card / Voter ID / Driving License", "type": "identity"},
            {"id": "business_proof", "name": "Udyam Registration / Shop Act / GST / Trade License", "type": "business"},
            {"id": "bank_statement", "name": "Bank Statement for last 6 months", "type": "bank"},
            {"id": "quotation", "name": "Machinery / Equipment quotation to be purchased", "type": "business"}
        ],
        "workflow_steps": [
            "Open Udyamimitra or JanSamarth portal",
            "Choose business category and required loan bracket (Shishu/Kishore/Tarun)",
            "Fill business model, sales turnover, and expense projections",
            "Select preferred scheduled commercial bank or RRB",
            "Present finalized loan proposal for borrower confirmation"
        ]
    },
    {
        "id": "gov_gst_registration",
        "category": "business_msme",
        "category_name": "Business & Entrepreneurship Registrations",
        "title": "Goods & Services Tax (GST) Online Registration & Portal",
        "title_hi": "वस्तु एवं सेवा कर (जीएसटी) ऑनलाइन पंजीकरण एवं पोर्टल",
        "title_mr": "वस्तू व सेवा कर (जीएसटी) ऑनलाइन नोंदणी व परतावा पोर्टल",
        "level": "Central & State Governments",
        "department": "Goods and Services Tax Network (GSTN), Ministry of Finance",
        "portal_name": "Official GST Portal",
        "portal_url": "https://www.gst.gov.in",
        "benefits": "Mandatory 15-digit GSTIN enabling inter-state commerce, e-way bill generation, input tax credit (ITC) pass-through, and government tenders.",
        "eligibility": "Businesses with annual turnover exceeding ₹40 Lakh (goods) or ₹20 Lakh (services), or any enterprise engaged in e-commerce/inter-state supply.",
        "sla_days": 7,
        "fee": "₹0 (No government fee for registration)",
        "computer_use_supported": True,
        "keywords": ["gst", "gstin", "tax", "gst registration", "input tax credit", "e-way bill", "जीएसटी"],
        "required_documents": [
            {"id": "pan", "name": "PAN Card of Business / Proprietor", "type": "identity"},
            {"id": "aadhaar", "name": "Aadhaar Card of Authorized Signatory", "type": "identity"},
            {"id": "business_address", "name": "Electricity Bill / Legal Ownership Deed / Rent Agreement with NOC", "type": "property"},
            {"id": "bank_statement", "name": "Cancelled Cheque / Bank Statement with business name", "type": "bank"}
        ],
        "workflow_steps": [
            "Access gst.gov.in -> Services -> Registration -> New Registration",
            "Generate Temporary Reference Number (TRN) via mobile and email OTP",
            "Fill Part-B: Trade Name, Principal Place of Business, and HSN/SAC codes",
            "Upload premises consent letter and authorized signatory photograph",
            "Preview entire REG-01 application form before citizen EVC verification"
        ]
    },

    # ==================== 8. PENSIONS & SOCIAL SECURITY ====================
    {
        "id": "gov_jeevan_pramaan",
        "category": "pension_social_security",
        "category_name": "Pension & Social Security",
        "title": "Jeevan Pramaan - Digital Life Certificate for Pensioners",
        "title_hi": "जीवन प्रमाण - पेंशनभोगियों के लिए डिजिटल जीवन प्रमाण पत्र",
        "title_mr": "जीवन प्रमाण - निवृत्तीवेतनधारकांसाठी डिजिटल जीवन प्रमाणपत्र",
        "level": "Central & State Governments",
        "department": "Department of Pension & Pensioners' Welfare (DoPPW), Govt of India",
        "portal_name": "Jeevan Pramaan Portal",
        "portal_url": "https://jeevanpramaan.gov.in",
        "benefits": "Doorstep or mobile submission of mandatory annual life certificate for pensioners without physical visit to bank branch or treasury.",
        "eligibility": "All Central, State, Defence, Railway, Telecom, Postal, and EPFO EPS-95 pensioners.",
        "sla_days": 1,
        "fee": "₹0 (Completely Free via Face RD or Biometric)",
        "computer_use_supported": True,
        "keywords": ["jeevan pramaan", "life certificate", "pension", "pensioner", "eps-95", "sparsh", "digital certificate", "जीवन प्रमाण"],
        "required_documents": [
            {"id": "aadhaar", "name": "Pensioner Aadhaar Card", "type": "identity"},
            {"id": "ppo", "name": "Pension Payment Order (PPO) Number", "type": "pension"},
            {"id": "bank_passbook", "name": "Pension Disbursing Bank Account details", "type": "bank"}
        ],
        "workflow_steps": [
            "Open jeevanpramaan.gov.in Face RD / Web Application",
            "Input PPO Number, Sanctioning Authority (Central / State / Defence / EPFO)",
            "Select Disbursing Agency (Bank / Treasury / DPDO)",
            "Trigger biometric Face / Iris authentication with pensioner",
            "Generate instant Pramaan ID and SMS confirmation to disbursing bank"
        ]
    },
    {
        "id": "gov_atal_pension",
        "category": "pension_social_security",
        "category_name": "Pension & Social Security",
        "title": "Atal Pension Yojana (APY) - Guaranteed ₹1,000 to ₹5,000 Monthly Pension",
        "title_hi": "अटल पेंशन योजना (APY) - ₹1,000 से ₹5,000 गारंटीकृत मासिक पेंशन",
        "title_mr": "अटल पेन्शन योजना (APY) - दरमहा ₹१,००० ते ₹५,००० हमीचे निवृत्तीवेतन",
        "level": "Central Government",
        "department": "Pension Fund Regulatory and Development Authority (PFRDA)",
        "portal_name": "Protean / NSDL CRA Portal",
        "portal_url": "https://www.npscra.nsdl.co.in",
        "benefits": "Guaranteed monthly lifelong pension of ₹1,000, ₹2,000, ₹3,000, ₹4,000 or ₹5,000 from age 60, with pension continuation to spouse and corpus return to nominee.",
        "eligibility": "Any Indian citizen aged between 18 and 40 years holding a savings bank account, who is not an income tax payer.",
        "sla_days": 3,
        "fee": "Monthly auto-debit contribution based on joining age (e.g. ₹42 to ₹210/month at age 18)",
        "computer_use_supported": True,
        "keywords": ["atal pension", "apy", "pension", "pfrda", "social security", "retirement", "अटल पेन्शन योजना"],
        "required_documents": [
            {"id": "aadhaar", "name": "Aadhaar Card", "type": "identity"},
            {"id": "bank_passbook", "name": "Savings Bank Account details with auto-debit consent", "type": "bank"}
        ],
        "workflow_steps": [
            "Access NSDL APY Online Subscriber Registration",
            "Select pension tier (₹1,000 to ₹5,000)",
            "Map bank branch IFSC and account number",
            "Assign spouse and legal nominee particulars",
            "Review enrollment summary and PRAN generation acknowledgement"
        ]
    },
    {
        "id": "gov_epfo_services",
        "category": "pension_social_security",
        "category_name": "Pension & Social Security",
        "title": "EPFO Unified Member Portal - PF Claim & Advance, Passbook, UAN",
        "title_hi": "ईपीएफओ एकीकृत सदस्य पोर्टल - पीएफ निकासी, अग्रिम एवं पासबुक",
        "title_mr": "ईपीएफओ भविष्य निर्वाह निधी (PF) - ऑनलाइन रक्कम काढणे व पासबुक",
        "level": "Central Government",
        "department": "Employees' Provident Fund Organisation (EPFO), Ministry of Labour and Employment",
        "portal_name": "EPFO Member Portal",
        "portal_url": "https://unifiedportal-mem.epfindia.gov.in/memberinterface",
        "benefits": "Online full PF settlement, illness/construction advance (Form 31), EPS pension withdrawal (Form 10C), and real-time electronic passbook.",
        "eligibility": "Salaried employees holding an active Universal Account Number (UAN) with Aadhaar and bank details seeded.",
        "sla_days": 7,
        "fee": "₹0 (Completely Free)",
        "computer_use_supported": True,
        "keywords": ["epfo", "pf", "uan", "pf withdrawal", "provident fund", "pf passbook", "form 31", "भविष्य निर्वाह निधी"],
        "required_documents": [
            {"id": "uan", "name": "12-digit UAN number and password", "type": "pension"},
            {"id": "bank_cheque", "name": "Scanned Cancelled Cheque / Bank Passbook showing name and IFSC", "type": "bank"}
        ],
        "workflow_steps": [
            "Open EPFO Member Interface",
            "User verifies login with UAN credentials (Human Checkpoint)",
            "Select 'Online Services' -> 'Claim (Form-31, 19, 10C & 10D)'",
            "Verify bank account number digits",
            "Select claim purpose (e.g. Illness, House Construction, Job Exit)",
            "Upload cancelled cheque image",
            "Stop at Aadhaar OTP step for citizen approval"
        ]
    },

    # ==================== 9. TRANSPORT & VEHICLE SERVICES ====================
    {
        "id": "gov_sarathi_dl",
        "category": "transport_vehicles",
        "category_name": "Transport & Vehicle Services",
        "title": "Parivahan Sarathi - Learner's License (LL) & Driving License (DL)",
        "title_hi": "परिवहन सारथी - लर्नर लाइसेंस एवं ड्राइविंग लाइसेंस ऑनलाइन सेवा",
        "title_mr": "परिवहन सारथी - शिकाऊ व पक्के वाहन चालक परवाना (DL) ऑनलाइन",
        "level": "Central & State Governments",
        "department": "Ministry of Road Transport and Highways (MoRTH)",
        "portal_name": "Parivahan Sarathi Portal",
        "portal_url": "https://sarathi.parivahan.gov.in",
        "benefits": "Contactless Aadhaar-based Learner's License exam from home, Permanent DL booking, DL renewal, and address change.",
        "eligibility": "Age 16+ for gearless 50cc two-wheelers; Age 18+ for light motor vehicles (car/bike); Age 20+ for transport commercial vehicles.",
        "sla_days": 10,
        "fee": "₹150 to ₹200 (Learner's License); ₹200 to ₹700 (Permanent DL slot fee depending on state)",
        "computer_use_supported": True,
        "keywords": ["driving license", "dl", "learner license", "sarathi", "parivahan", "rto", "vehicle license", "ड्रायव्हिंग लायसन्स"],
        "required_documents": [
            {"id": "age_proof", "name": "Aadhaar Card / 10th Certificate / Birth Certificate", "type": "birth"},
            {"id": "address_proof", "name": "Aadhaar Card / Passport / Voter ID", "type": "address"},
            {"id": "medical_form1", "name": "Self Declaration Form 1 (and Form 1A for age 40+)", "type": "medical"}
        ],
        "workflow_steps": [
            "Open sarathi.parivahan.gov.in and select Home State",
            "Select 'Apply for Learner License' or 'Apply for Driving License'",
            "Authenticate with Aadhaar eKYC (enables contactless home exam)",
            "Select vehicle classes (MCWG, LMV)",
            "Upload medical self-declaration",
            "Review application form summary before statutory RTO payment"
        ]
    },
    {
        "id": "gov_vahan_rc",
        "category": "transport_vehicles",
        "category_name": "Transport & Vehicle Services",
        "title": "Parivahan Vahan - Vehicle RC Transfer, Fitness, & NOC",
        "title_hi": "परिवहन वाहन - वाहन आरसी ट्रांसफर, फिटनेस एवं एनओसी",
        "title_mr": "परिवहन वाहन - वाहन आरसी हस्तांतरण (नाव बदल), फिटनेस व एनओसी",
        "level": "Central & State Governments",
        "department": "Ministry of Road Transport and Highways (MoRTH)",
        "portal_name": "Parivahan Vahan Portal",
        "portal_url": "https://vahan.parivahan.gov.in",
        "benefits": "Official online ownership transfer (Form 29/30), hypothecation termination, road tax payment, and high security registration.",
        "eligibility": "Registered vehicle owners holding smart card RC and valid motor insurance policy.",
        "sla_days": 15,
        "fee": "₹150 to ₹500 depending on vehicle class",
        "computer_use_supported": True,
        "keywords": ["rc transfer", "vahan", "parivahan", "vehicle registration", "noc", "hypothecation", "वाहन आरसी"],
        "required_documents": [
            {"id": "rc_book", "name": "Original Registration Certificate (RC)", "type": "vehicle"},
            {"id": "insurance", "name": "Valid Motor Vehicle Third-Party / Comprehensive Insurance", "type": "insurance"},
            {"id": "puc", "name": "Valid Pollution Under Control (PUC) Certificate", "type": "vehicle"},
            {"id": "buyer_id", "name": "Buyer Aadhaar and Address Proof", "type": "identity"}
        ],
        "workflow_steps": [
            "Navigate to vahan.parivahan.gov.in",
            "Input Vehicle Registration Number and Chassis Last 5 Digits",
            "Select service: Transfer of Ownership / Hypothecation Removal",
            "Input buyer demographic details and sale agreement",
            "Review pre-filled forms (Form 29 / 30) for citizen approval"
        ]
    },

    # ==================== 10. GRIEVANCES, RTI & LEGAL ====================
    {
        "id": "gov_cpgrams_grievance",
        "category": "grievance_legal",
        "category_name": "Grievance Redressal & Legal Services",
        "title": "CPGRAMS - Centralized Public Grievance Redress and Monitoring System",
        "title_hi": "सीपीजीआरएएमएस - केंद्रीय लोक शिकायत निवारण एवं निगरानी प्रणाली",
        "title_mr": "सीपीजीआरएएमएस - केंद्रीय सार्वजनिक तक्रार निवारण व सनद प्रणाली",
        "level": "Central Government & All States",
        "department": "Department of Administrative Reforms and Public Grievances (DARPG)",
        "portal_name": "CPGRAMS Portal",
        "portal_url": "https://pgportal.gov.in",
        "benefits": "Statutory grievance tracking with escalation to Joint Secretary rank officers; mandatory resolution timeline within 21 to 30 days.",
        "eligibility": "Any citizen experiencing issues with government schemes, banking, pensions, railways, telecommunications, or civic infrastructure.",
        "sla_days": 30,
        "fee": "₹0 (Completely Free)",
        "computer_use_supported": True,
        "keywords": ["cpgrams", "grievance", "complaint", "pgportal", "complaint against officer", "tahsildar complaint", "तक्रार", "शिकायत"],
        "required_documents": [
            {"id": "complaint_letter", "name": "Factual description of grievance and reference numbers", "type": "text"},
            {"id": "supporting_evidence", "name": "Previous application receipts or rejection letters (PDF)", "type": "evidence"}
        ],
        "workflow_steps": [
            "Open pgportal.gov.in",
            "Select Ministry / Department (e.g. Agriculture, Railways, Banking, Telecom)",
            "Input structured citizen grievance text (max 2000 characters)",
            "Attach supporting PDF documents under 4 MB",
            "Review summary and generate official CPGRAMS registration docket number"
        ]
    },
    {
        "id": "gov_rti_online",
        "category": "grievance_legal",
        "category_name": "Grievance Redressal & Legal Services",
        "title": "RTI Online - Right to Information Application (Central & State)",
        "title_hi": "आरटीआई ऑनलाइन - सूचना का अधिकार आवेदन (केंद्र एवं राज्य)",
        "title_mr": "माहिती अधिकार (RTI) ऑनलाइन - शासकीय पारदर्शकता व माहिती अर्ज",
        "level": "Central & State Governments",
        "department": "Department of Personnel and Training (DoPT), Govt of India",
        "portal_name": "RTI Online Portal",
        "portal_url": "https://rtionline.gov.in",
        "benefits": "Statutory legal right to inspect government records, sanctioned funds, tender files, answer keys, and office files within 30 days.",
        "eligibility": "Any Indian citizen.",
        "sla_days": 30,
        "fee": "₹10 (Statutory fee; Exempted for BPL cardholders)",
        "computer_use_supported": True,
        "keywords": ["rti", "right to information", "rtionline", "information act", "public information officer", "माहिती अधिकार"],
        "required_documents": [
            {"id": "id_proof", "name": "Aadhaar Card / Voter ID", "type": "identity"},
            {"id": "bpl_card", "name": "BPL Card (if seeking fee exemption)", "type": "welfare"}
        ],
        "workflow_steps": [
            "Open rtionline.gov.in",
            "Select Public Authority (Central Ministry, Department, or PSU)",
            "Draft clear, precise questions seeking factual official records",
            "Attach supporting documentation if required",
            "Review draft and pause at ₹10 statutory payment for citizen execution"
        ]
    }
]

class GovernmentServicesDirectory:
    def __init__(self):
        self.catalog = GOVERNMENT_SERVICES_CATALOG

    def search(self, query: str, category: Optional[str] = None, level: Optional[str] = None) -> List[Dict[str, Any]]:
        """
        Intelligently searches across the universal catalog.
        Matches exact terms, keywords, synonyms, and domain categories.
        Ensures STRICT domain separation: asking about scholarships NEVER returns unrelated jobs or farm schemes.
        """
        q = query.lower().strip()
        results = []

        # Strong domain filters
        is_scholarship_query = any(w in q for w in ["scholarship", "nsp", "pragati", "aicte", "post-matric", "pre-matric", "fellowship", "शिष्यवृत्ती", "छात्रवृत्ति"])
        is_job_query = any(w in q for w in ["job", "recruitment", "naukri", "vacancy", "ssc", "upsc", "rrb", "cgl", "ias", "ips", "railway exam", "नौकरी", "भरती"])
        is_passport_query = any(w in q for w in ["passport", "tatkaal", "psk", "visa", "पारपत्र"])
        is_pan_query = any(w in q for w in ["pan card", "e-pan", "nsdl", "utiitsl", "पॅन कार्ड"])
        is_aadhaar_query = any(w in q for w in ["aadhaar", "uidai", "myaadhaar", "आधार"])
        is_pension_query = any(w in q for w in ["pension", "jeevan pramaan", "life certificate", "epfo", "pf", "atal pension", "निवृत्तीवेतन", "पेंशन"])
        is_farmer_query = any(w in q for w in ["kisan", "pm kisan", "crop insurance", "fasal bima", "kcc", "fertilizer", "drip", "शेती", "किसान"])
        is_vehicle_query = any(w in q for w in ["driving license", "dl", "rc", "parivahan", "sarathi", "vahan", "ड्रायव्हिंग"])

        for service in self.catalog:
            # Category match if explicitly requested
            if category and category != "all" and service["category"] != category:
                continue

            score = 0
            text_corpus = (
                f"{service['title']} {service['title_hi']} {service['title_mr']} "
                f"{service['department']} {service['portal_name']} {service['benefits']} "
                f"{' '.join(service['keywords'])}"
            ).lower()

            # Domain gating checks
            if is_scholarship_query:
                if service["category"] != "education_scholarships":
                    continue
                score += 15

            if is_job_query:
                if service["category"] != "employment_jobs":
                    continue
                score += 15

            if is_passport_query:
                if "passport" not in service["id"]:
                    continue
                score += 20

            if is_pan_query:
                if "pan" not in service["id"]:
                    continue
                score += 20

            if is_aadhaar_query:
                if "aadhaar" not in service["id"]:
                    continue
                score += 20

            if is_pension_query:
                if service["category"] != "pension_social_security":
                    continue
                score += 15

            if is_farmer_query:
                if service["category"] != "farmer_agriculture":
                    continue
                score += 15

            if is_vehicle_query:
                if service["category"] != "transport_vehicles":
                    continue
                score += 15

            # Keyword and token scoring
            words = q.split()
            for word in words:
                if len(word) >= 3:
                    if word in service["title"].lower():
                        score += 8
                    elif word in service["keywords"]:
                        score += 5
                    elif word in text_corpus:
                        score += 2

            if score > 0 or not q:
                item = dict(service)
                item["match_score"] = score
                results.append(item)

        # Sort by relevance score
        results.sort(key=lambda x: x.get("match_score", 0), reverse=True)
        return results

    def get_service(self, service_id: str) -> Optional[Dict[str, Any]]:
        return next((s for s in self.catalog if s["id"] == service_id), None)

    def get_categories(self) -> List[Dict[str, str]]:
        categories = {}
        for s in self.catalog:
            c = s["category"]
            if c not in categories:
                categories[c] = s["category_name"]
        return [{"id": k, "name": v} for k, v in categories.items()]

services_directory = GovernmentServicesDirectory()

