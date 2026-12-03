"""
Intelligent Career Guidance System - Recommendation Engine with ML Integration
Combines Scikit-learn multi-class Random Forest predictions with explainable career pathways,
multi-group guidance, skill-gap benchmarks, and structured roadmaps.
"""

import json
from assessment_bank import calculate_assessment_vector, QUESTIONS
from ml_engine import predict_pathways_ml

# Knowledge Base Definitions across all 5 User Categories
PATHWAYS_10TH_DICT = {
    "puc-science": {
        "id": "puc-science",
        "title": "PUC / Higher Secondary (Science Stream - PCMC / PCMB)",
        "category": "Higher Secondary (11th & 12th)",
        "target_user_group": "school",
        "why_template": "Your strong performance in logical reasoning, quantitative problem-solving, and interest in technology makes the Science stream the ideal foundation for engineering, research, or computing degrees.",
        "strengths_template": ["Analytical and logical deduction", "Mathematical problem-solving ability", "High aptitude for STEM disciplines"],
        "improvements": ["Consistent practice in numerical Physics problem-solving", "Deepening mathematical calculus foundations", "Time-management for entrance examinations"],
        "next_step": "Enroll in Class 11 / PUC Science with combinations such as PCMC (Physics, Chemistry, Maths, Computer Science) or PCMB (with Biology).",
        "prerequisites": "Pass in Class 10 with proficiency in Mathematics and General Science (typically 60%+ depending on institution cut-offs).",
        "core_skills": [
            {"name": "Mathematical Reasoning", "category": "Analytical"},
            {"name": "Scientific Method & Physics", "category": "Academic"},
            {"name": "Computer Fundamentals", "category": "Technical"},
            {"name": "Algorithmic Thinking", "category": "Cognitive"},
            {"name": "Self-Directed Study", "category": "Habits"}
        ],
        "learning_resources": ["NCERT Science & Mathematics Textbooks", "Khan Academy STEM Courses", "State PUC Board Question Banks"],
        "certifications": ["Basic Python / Scratch Programming", "National Science Olympiad Participation"],
        "entry_level_roles": ["Higher Secondary Student", "Foundation STEM Scholar"],
        "progression_paths": ["B.Tech / BE Engineering", "BCA / B.Sc Computer Science", "MBBS / BDS (with Biology)"],
        "alternative_careers": ["diploma-engineering", "puc-commerce"],
        "roadmap_stages": [
            {"number": 1, "title": "Strengthen Core Class 10 Fundamentals", "duration": "1–2 Months", "description": "Solidify Class 10 algebra, trigonometry, and basic mechanics before commencing Class 11.", "skills": ["Algebra & Trigonometry", "Newtonian Mechanics Basics", "Basic Algorithms"], "project": "Compile formula reference handbook and review foundational math concepts."},
            {"number": 2, "title": "Master Higher Secondary Foundation", "duration": "Class 11", "description": "Establish deep understanding in mechanics, organic chemistry, calculus, and programming basics.", "skills": ["Coordinate Geometry", "Object-Oriented Programming (Python/C++)", "Chemical Bonding"], "project": "Build small console utility programs and practical laboratory journals."},
            {"number": 3, "title": "Board & Entrance Examination Preparation", "duration": "Class 12", "description": "Balance Class 12 board curriculum with state/national entrance exam mock tests (KCET, JEE, CUET).", "skills": ["Mock Exam Time Management", "Numerical Problem Solving", "Speed & Accuracy"], "project": "Complete 10 full-length timed mock test series for target entrance exams."},
            {"number": 4, "title": "Undergraduate Counseling & Selection", "duration": "2–3 Months Post-12th", "description": "Participate in centralized counseling sessions based on verified ranks and admission criteria.", "skills": ["College & Branch Evaluation", "Application Documentation", "Interview Basics"], "project": "Compile comparison matrix of accredited universities, fees, and placement records."}
        ]
    },
    "puc-commerce": {
        "id": "puc-commerce",
        "title": "PUC / Higher Secondary (Commerce Stream)",
        "category": "Higher Secondary (11th & 12th)",
        "target_user_group": "school",
        "why_template": "Your aptitude for business economics, numerical reasoning, and organizational management makes Commerce an excellent pathway toward accounting, corporate finance, and business administration.",
        "strengths_template": ["Commercial awareness and numeracy", "Systematic logical thinking", "Interpersonal communication and presentation skills"],
        "improvements": ["Accountancy ledger precision and balancing", "Applied Business Economics principles", "Proficiency with spreadsheet software (Excel)"],
        "next_step": "Enroll in Class 11 / PUC Commerce with combinations such as EBAC (Economics, Business Studies, Accountancy, Computer Science or Statistics).",
        "prerequisites": "Pass in Class 10 with proficiency in Basic Mathematics and English.",
        "core_skills": [
            {"name": "Financial Numeracy & Accounting", "category": "Academic"},
            {"name": "Business Economics", "category": "Analytical"},
            {"name": "Spreadsheet Analysis (Excel)", "category": "Technical"},
            {"name": "Commercial Communication", "category": "Soft Skills"},
            {"name": "Critical Thinking", "category": "Cognitive"}
        ],
        "learning_resources": ["NCERT Accountancy & Business Studies", "Excel for Beginners (Coursera / YouTube)", "ICAI Foundation Prep Notes"],
        "certifications": ["TallyPrime Basics", "Microsoft Office Specialist (Excel)"],
        "entry_level_roles": ["Junior Accounts Assistant", "Office Admin Trainee"],
        "progression_paths": ["B.Com / BBA Degree", "Chartered Accountancy (CA Foundation)", "Company Secretary (CS)"],
        "alternative_careers": ["puc-arts", "puc-science"],
        "roadmap_stages": [
            {"number": 1, "title": "Foundation in Accounting & Business Principles", "duration": "Class 11 - Term 1", "description": "Understand double-entry bookkeeping, trial balance, and organizational structures.", "skills": ["Debit/Credit Fundamentals", "Business Law Basics", "Commerce Terms"], "project": "Prepare a simulated personal budget and ledger using Microsoft Excel."},
            {"number": 2, "title": "Advanced Commerce & Financial Statements", "duration": "Class 11 - Term 2", "description": "Study partnership accounts, company balance sheets, and macroeconomic principles.", "skills": ["Financial Statement Preparation", "Macroeconomics Concepts", "Business Case Studies"], "project": "Analyze the published annual report of an Indian public company."},
            {"number": 3, "title": "Professional Foundation & Board Prep", "duration": "Class 12", "description": "Prepare for Class 12 board examinations alongside CA Foundation or CUET registration.", "skills": ["Company Accounts & Auditing", "Business Mathematics", "Commercial Law"], "project": "Solve previous 5 years of board papers and attempt CA Foundation mock exams."}
        ]
    },
    "puc-arts": {
        "id": "puc-arts",
        "title": "PUC / Higher Secondary (Arts & Humanities Stream)",
        "category": "Higher Secondary (11th & 12th)",
        "target_user_group": "school",
        "why_template": "Your strong verbal expression, social awareness, and critical thinking make Humanities and Arts the ideal gateway for careers in law, public policy, civil services, journalism, and creative communication.",
        "strengths_template": ["Verbal articulation and essay synthesis", "Social sciences empathy and inquiry", "Critical text analysis and argumentation"],
        "improvements": ["Structuring comparative historical analysis", "Data-supported sociological arguments", "Formal debate and public presentation"],
        "next_step": "Enroll in Class 11 / PUC Arts with combinations such as History, Economics, Political Science, and Sociology or Psychology.",
        "prerequisites": "Pass in Class 10 with proficiency in Social Science and Languages.",
        "core_skills": [
            {"name": "Critical Discourse & Analysis", "category": "Cognitive"},
            {"name": "Essay Composition & Writing", "category": "Communication"},
            {"name": "Political & Social Awareness", "category": "Academic"},
            {"name": "Qualitative Research", "category": "Analytical"},
            {"name": "Public Speaking", "category": "Soft Skills"}
        ],
        "learning_resources": ["NCERT Political Science & Sociology Textbooks", "The Hindu / Indian Express Editorial Analysis", "Khan Academy World History"],
        "certifications": ["Creative Writing Certificate", "Model United Nations (MUN) Delegate"],
        "entry_level_roles": ["Content Research Intern", "Editorial Assistant"],
        "progression_paths": ["BA (Honours) / Integrated BA-LLB", "Journalism & Mass Media", "Civil Services (UPSC)"],
        "alternative_careers": ["puc-commerce", "law-legal-studies"],
        "roadmap_stages": [
            {"number": 1, "title": "Humanities Foundation & Critical Reading", "duration": "Class 11", "description": "Build deep appreciation for constitutional principles, macroeconomic policy, and social history.", "skills": ["Constitutional Framework", "Economic Policy Basics", "Expository Writing"], "project": "Write and publish an analytical essay on local civic governance."},
            {"number": 2, "title": "Entrance Preparation & Board Mastery", "duration": "Class 12", "description": "Master Class 12 humanities syllabus while preparing for competitive entrance tests (CLAT, CUET).", "skills": ["Legal Aptitude Basics", "General Knowledge Synthesis", "Speed Reading"], "project": "Participate in inter-school debate and complete 8 CLAT / CUET mock test papers."}
        ]
    },
    "diploma-engineering": {
        "id": "diploma-engineering",
        "title": "Polytechnic Diploma in Engineering (CS / Mechanical / Civil / EC)",
        "category": "Technical & Polytechnic",
        "target_user_group": "school",
        "why_template": "Your strong preference for practical, hands-on learning and technical problem-solving aligns perfectly with a 3-year polytechnic engineering diploma.",
        "strengths_template": ["Practical tool application", "Spatial reasoning and mechanical intuition", "Applied engineering problem-solving"],
        "improvements": ["Applied engineering mathematics (Calculus)", "Technical blueprint drafting", "Basic programming logic"],
        "next_step": "Apply for State Centralized Polytechnic Admission in computer science, electronics, or mechanical branches.",
        "prerequisites": "Class 10 pass with Mathematics and Science credits.",
        "core_skills": [
            {"name": "Applied Technical Troubleshooting", "category": "Technical"},
            {"name": "Engineering Drawing & CAD", "category": "Technical"},
            {"name": "Laboratory Safety & Tools", "category": "Practical"},
            {"name": "Applied Mathematics", "category": "Academic"},
            {"name": "Technical Documentation", "category": "Communication"}
        ],
        "learning_resources": ["State Board Polytechnic Curricula", "NPTEL Diploma Courses", "AutoCAD & TinkerCAD Basics"],
        "certifications": ["AutoCAD 2D Drafting", "Basic Electronics Assembly"],
        "entry_level_roles": ["Junior Diploma Engineer", "Technical Support Associate"],
        "progression_paths": ["Lateral Entry B.Tech (Direct 2nd Year)", "Technical Supervisor"],
        "alternative_careers": ["puc-science", "iti-vocational"],
        "roadmap_stages": [
            {"number": 1, "title": "Polytechnic Admissions & Department Choice", "duration": "Post-10th Summer", "description": "Review branch options (Computer Science, Electronics, Mechanical) and complete state counselling.", "skills": ["Branch Evaluation", "Applied Physics", "Basic Computing"], "project": "Complete a certified mini-course in technical troubleshooting."},
            {"number": 2, "title": "Diploma Curriculum & Lateral Entry Planning", "duration": "Years 1–3", "description": "Excel in polytechnic semester exams and prepare for Lateral Entry Entrance Test (LEET) for direct 2nd-year B.Tech admission.", "skills": ["Core Engineering Subjects", "Industrial Training Internship", "Final Year Diploma Project"], "project": "Build an operational hardware-software prototype for final year diploma exhibition."}
        ]
    },
    "iti-vocational": {
        "id": "iti-vocational",
        "title": "Industrial Training Institute (ITI) Vocational Trade",
        "category": "Vocational & Skilled Trades",
        "target_user_group": "school",
        "why_template": "Your high aptitude for hands-on, practical execution and vocational craftsmanship provides a direct path to recognized technician trades and rapid employment.",
        "strengths_template": ["Manual dexterity and tool handling", "Practical mechanical problem-solving", "Action-oriented troubleshooting"],
        "improvements": ["Electrical safety standards", "Technical schematic reading", "Basic computer literacy"],
        "next_step": "Apply for government or recognized private ITI admissions in trades like Electrician, Fitter, or Computer Operator (COPA).",
        "prerequisites": "Class 10 pass from a recognized board.",
        "core_skills": [
            {"name": "Machinery & Equipment Operation", "category": "Practical"},
            {"name": "Technical Schematic Reading", "category": "Technical"},
            {"name": "Industrial Safety Protocol", "category": "Compliance"},
            {"name": "Maintenance & Diagnostic Checks", "category": "Technical"},
            {"name": "Team Coordination", "category": "Soft Skills"}
        ],
        "learning_resources": ["Bharat Skills Portal (DGT)", "NIMI Instructional Manuals", "National Apprenticeship Training Portal"],
        "certifications": ["National Trade Certificate (NTC)", "National Apprenticeship Certificate (NAC)"],
        "entry_level_roles": ["Apprentice Technician", "Trade Certified Fitter/Electrician"],
        "progression_paths": ["Senior Plant Technician", "Self-Employed Technical Contractor"],
        "alternative_careers": ["diploma-engineering"],
        "roadmap_stages": [
            {"number": 1, "title": "Trade Enrollment & Workshop Groundwork", "duration": "Year 1", "description": "Master core workshop safety, measuring instruments, and basic electrical/mechanical trade theory.", "skills": ["Workshop Practice", "Tool Precision", "Trade Theory"], "project": "Complete all practical task sheets and achieve Grade A in first-year practical trade tests."},
            {"number": 2, "title": "Trade Specialization & Apprenticeship", "duration": "Year 2", "description": "Complete All India Trade Test (AITT) and secure a paid 1-year apprenticeship under the National Apprenticeship Promotion Scheme (NAPS).", "skills": ["Industrial Maintenance", "Troubleshooting", "NAPS Apprenticeship"], "project": "Obtain National Trade Certificate (NTC) and complete 12 months industrial apprenticeship."}
        ]
    }
}

PATHWAYS_12TH_AND_ABOVE_DICT = {
    # ----------------------------------------------------
    # COLLEGE & UNDERGRADUATE PATHWAYS
    # ----------------------------------------------------
    "cs-software-engineering": {
        "id": "cs-software-engineering",
        "title": "Software Engineering & Computer Science (B.Tech / BCA)",
        "category": "Information Technology & Software",
        "target_user_group": "college",
        "why_template": "Your outstanding scores in logical reasoning, algorithmic problem-solving, and technology interests make Computer Science and Software Engineering your highest matching pathway.",
        "strengths_template": ["Algorithmic logic and computational thinking", "Systematic debugging and problem decomposition", "High self-driven tech curiosity"],
        "improvements": ["Data structures and algorithm optimization (LeetCode / HackerRank)", "Version control using Git and GitHub", "Modern full-stack web architectures"],
        "next_step": "Enroll in BCA or B.Tech in Computer Science / Information Science, and begin hands-on programming with Python, Java, or C++.",
        "prerequisites": "Class 12 with Mathematics (for B.Tech/BCA in most universities).",
        "core_skills": [
            {"name": "Data Structures & Algorithms", "category": "Technical"},
            {"name": "Object-Oriented Programming (Java/Python/C++)", "category": "Technical"},
            {"name": "Database Systems & SQL", "category": "Technical"},
            {"name": "Git & Collaborative Development", "category": "Tools"},
            {"name": "Software Engineering Principles", "category": "Methodology"}
        ],
        "learning_resources": ["CS50 Introduction to Computer Science (Harvard)", "FreeCodeCamp Full-Stack Curriculum", "NeetCode 150 Algorithms"],
        "certifications": ["Meta Front-End / Back-End Developer Certificate", "Oracle Certified Java Associate"],
        "entry_level_roles": ["Associate Software Engineer", "Junior Frontend/Backend Developer", "QA Automation Trainee"],
        "progression_paths": ["Software Development Engineer (SDE II)", "Technical Lead", "Software Architect"],
        "alternative_careers": ["data-science-ai", "cloud-devops", "fullstack-web-dev"],
        "roadmap_stages": [
            {"number": 1, "title": "Programming & Algorithmic Foundations", "duration": "Months 1–4", "description": "Learn syntax, control flow, functions, and core OOP principles in Python or Java.", "skills": ["Python / Java Fundamentals", "OOP Concepts", "Basic Git"], "project": "Build an interactive CLI management tool with persistent file/database storage."},
            {"number": 2, "title": "Data Structures & Web Fundamentals", "duration": "Months 5–8", "description": "Master arrays, linked lists, stacks, queues, hash maps, alongside HTML/CSS/JavaScript and relational SQL.", "skills": ["Data Structures", "Relational Databases & SQL", "RESTful APIs"], "project": "Develop a full-stack CRUD application with authentication and MySQL database."},
            {"number": 3, "title": "Advanced Frameworks & Portfolio Projects", "duration": "Months 9–14", "description": "Build production-grade applications using React, Node.js or Spring Boot, and deploy them to cloud hosting.", "skills": ["React & Component Architecture", "Backend Frameworks", "Cloud Deployment"], "project": "Design and deploy a multi-user web application with CI/CD on Render or AWS."},
            {"number": 4, "title": "Interview Prep & Campus Placement", "duration": "Months 15–18", "description": "Solve LeetCode algorithmic problems, conduct mock technical interviews, and polish technical resume.", "skills": ["Technical Interview Problem Solving", "System Design Basics", "Behavioral Interviews"], "project": "Publish 3 polished GitHub repositories with comprehensive READMEs and live demo links."}
        ]
    },
    "data-science-ai": {
        "id": "data-science-ai",
        "title": "Data Science & Artificial Intelligence (B.Sc / B.Tech Data Science)",
        "category": "Data Science & Artificial Intelligence",
        "target_user_group": "college",
        "why_template": "Your strong analytical thinking, data interpretation abilities, and passion for mathematics and computing make Data Science and Applied AI your primary career match.",
        "strengths_template": ["Statistical and numerical reasoning", "Pattern recognition in complex data", "Curiosity for machine learning architectures"],
        "improvements": ["Exploratory Data Analysis using Pandas and NumPy", "Applied probability and linear algebra", "Machine learning model evaluation and tuning"],
        "next_step": "Enroll in a degree in Data Science, Computer Science, or Statistics; begin learning Python data science libraries (Pandas, Scikit-learn).",
        "prerequisites": "Class 12 with Mathematics or Statistics background.",
        "core_skills": [
            {"name": "Python for Data Analysis (Pandas, NumPy)", "category": "Technical"},
            {"name": "Applied Statistics & Probability", "category": "Analytical"},
            {"name": "Machine Learning Algorithms (Scikit-learn)", "category": "Technical"},
            {"name": "Data Visualization (Matplotlib, Seaborn)", "category": "Visual"},
            {"name": "SQL & Relational Querying", "category": "Technical"}
        ],
        "learning_resources": ["Kaggle Learn Micro-Courses", "Andrew Ng Machine Learning Specialization (Coursera)", "StatQuest with Josh Starmer"],
        "certifications": ["Google Data Analytics Professional Certificate", "IBM Data Science Professional Certificate"],
        "entry_level_roles": ["Junior Data Analyst", "Associate Machine Learning Engineer", "Business Intelligence Trainee"],
        "progression_paths": ["Data Scientist", "Senior AI Engineer", "Head of Data & Analytics"],
        "alternative_careers": ["cs-software-engineering", "business-intelligence-analyst", "ai-ml-specialist"],
        "roadmap_stages": [
            {"number": 1, "title": "Data Manipulation & Statistical Foundation", "duration": "Months 1–4", "description": "Master Python syntax, Pandas dataframes, NumPy arrays, descriptive statistics, and SQL joins.", "skills": ["Pandas & NumPy", "SQL Queries", "Descriptive Statistics"], "project": "Perform comprehensive Exploratory Data Analysis (EDA) on an open Kaggle dataset."},
            {"number": 2, "title": "Supervised & Unsupervised Machine Learning", "duration": "Months 5–8", "description": "Train, evaluate, and tune Scikit-learn models (Linear Regression, Random Forest, Logistic Regression, XGBoost).", "skills": ["Scikit-learn Pipelines", "Feature Engineering", "Hyperparameter Tuning"], "project": "Build an end-to-end predictive modeling pipeline with cross-validation and feature importance analysis."},
            {"number": 3, "title": "Model Deployment & Deep Learning Basics", "duration": "Months 9–12", "description": "Expose trained ML models through Flask/FastAPI REST endpoints and explore foundational neural networks.", "skills": ["FastAPI / Flask ML API", "Docker Basics", "PyTorch / TensorFlow Intro"], "project": "Deploy an interactive web application that serves machine learning predictions in real time."}
        ]
    },
    "commerce-management": {
        "id": "commerce-management",
        "title": "Business Administration, Commerce & Management (BBA / B.Com / MBA)",
        "category": "Business & Corporate Management",
        "target_user_group": "college",
        "why_template": "Your outstanding aptitude for commercial strategy, team collaboration, and organizational leadership makes Business Administration and Corporate Management your natural direction.",
        "strengths_template": ["Organizational leadership and teamwork", "Strategic commercial thinking", "Clear interpersonal and business communication"],
        "improvements": ["Financial modeling using advanced spreadsheets", "Digital marketing and analytics basics", "Operational process mapping"],
        "next_step": "Enroll in BBA or B.Com programs with specialization in Finance, Marketing, or Business Analytics.",
        "prerequisites": "Class 12 pass from any stream (Commerce or Mathematics preferred for top institutions).",
        "core_skills": [
            {"name": "Corporate Financial Analysis", "category": "Analytical"},
            {"name": "Strategic Management & Planning", "category": "Business"},
            {"name": "Team Leadership & Coordination", "category": "Soft Skills"},
            {"name": "Commercial Communication", "category": "Communication"},
            {"name": "Business Analytics & Dashboards", "category": "Technical"}
        ],
        "learning_resources": ["Harvard Business Review Case Studies", "Corporate Finance Institute (CFI) Free Courses", "Wharton Business Foundations (Coursera)"],
        "certifications": ["Certified Associate in Project Management (CAPM)", "HubSpot Inbound Marketing Certificate"],
        "entry_level_roles": ["Management Trainee", "Business Operations Associate", "Marketing Executive"],
        "progression_paths": ["Assistant Manager", "Operations Manager", "Chief Operating Officer (COO)"],
        "alternative_careers": ["finance-banking", "product-management", "digital-marketing-specialist"],
        "roadmap_stages": [
            {"number": 1, "title": "Foundations of Corporate Business", "duration": "Year 1", "description": "Master principles of management, business economics, financial accounting, and business communication.", "skills": ["Accounting Fundamentals", "Organizational Behavior", "Presentation Skills"], "project": "Conduct a comprehensive SWOT analysis and market sizing for an Indian startup."},
            {"number": 2, "title": "Specialization & Corporate Internship", "duration": "Year 2", "description": "Focus on chosen track (Finance, Marketing, Analytics) and complete a 2-month summer internship.", "skills": ["Financial Modeling", "Market Research", "Project Management"], "project": "Deliver an operational improvement proposal during your corporate internship."},
            {"number": 3, "title": "Campus Placements & CAT/MBA Prep", "duration": "Year 3", "description": "Participate in corporate recruitment drives or prepare for national MBA entrance examinations (CAT, XAT).", "skills": ["Group Discussion Strategy", "Case Interview Solving", "Corporate Etiquette"], "project": "Win an inter-college business case study competition."}
        ]
    },
    "digital-design-uiux": {
        "id": "digital-design-uiux",
        "title": "Digital Product Design & UI/UX (B.Des / Specialized Diploma)",
        "category": "Creative Technology & Product Design",
        "target_user_group": "college",
        "why_template": "Your creative visual thinking, user empathy, and passion for elegant technology experiences indicate great potential in Digital Product Design and UI/UX.",
        "strengths_template": ["Visual aesthetics and layout composition", "User empathy and observational inquiry", "Rapid prototyping and creative iteration"],
        "improvements": ["Mastering industry-standard design tools (Figma)", "User research methodologies and usability testing", "Basic front-end design constraints (HTML/CSS)"],
        "next_step": "Enroll in a B.Des in Interaction Design or specialized UI/UX certification program; start building a design portfolio in Figma.",
        "prerequisites": "Class 12 pass from any stream (Design aptitude tests like UCEED/NID for specialized design colleges).",
        "core_skills": [
            {"name": "UI/UX Design in Figma", "category": "Technical"},
            {"name": "User Research & Persona Building", "category": "Methodology"},
            {"name": "Wireframing & Interactive Prototyping", "category": "Technical"},
            {"name": "Information Architecture", "category": "Cognitive"},
            {"name": "Design Systems & Component Libraries", "category": "Design"}
        ],
        "learning_resources": ["Google UX Design Professional Certificate", "Refactoring UI (Adam Wathan & Steve Schoger)", "Figma Official YouTube Tutorials"],
        "certifications": ["Google UX Design Certificate", "Interaction Design Foundation (IxDF) Certification"],
        "entry_level_roles": ["Junior UI/UX Designer", "Product Design Intern", "Visual Designer"],
        "progression_paths": ["Product Designer", "Senior UX Strategist", "Head of Design / VP Design"],
        "alternative_careers": ["fullstack-web-dev", "product-management", "digital-marketing-specialist"],
        "roadmap_stages": [
            {"number": 1, "title": "Design Principles & Figma Mastery", "duration": "Months 1–3", "description": "Learn typography, hierarchy, color theory, spacing, and master Figma components and auto-layout.", "skills": ["Figma Auto-Layout", "Design Foundations", "Visual Hierarchy"], "project": "Redesign a popular mobile application with improved navigation and visual clarity."},
            {"number": 2, "title": "User Research & UX Methodologies", "duration": "Months 4–7", "description": "Conduct qualitative user interviews, build empathy maps, define user personas, and map user journeys.", "skills": ["User Journey Mapping", "Usability Testing", "Information Architecture"], "project": "Complete a full case study: from user interviews to high-fidelity clickable prototype."},
            {"number": 3, "title": "Design Systems & Live Portfolio", "duration": "Months 8–10", "description": "Build an accessible design system and publish a personal portfolio website showcasing 3 case studies.", "skills": ["Design Tokens", "Design System Maintenance", "Portfolio Presentation"], "project": "Publish a live design portfolio on Behance / custom web domain with 3 deep-dive case studies."}
        ]
    },
    "healthcare-allied-sciences": {
        "id": "healthcare-allied-sciences",
        "title": "Healthcare, Biotechnology & Allied Health Sciences",
        "category": "Healthcare & Life Sciences",
        "target_user_group": "college",
        "why_template": "Your high interest in biological sciences, analytical lab diagnostics, and helping communities navigate health needs makes Healthcare and Allied Sciences your top direction.",
        "strengths_template": ["Biological and scientific inquiry", "Careful methodical observation", "Empathy and service orientation"],
        "improvements": ["Biochemical laboratory protocols", "Biostatistics and medical research methods", "Healthcare technology data tools"],
        "next_step": "Enroll in degree programs such as B.Pharm, B.Sc Biotechnology, B.Sc Medical Laboratory Technology, or Nursing.",
        "prerequisites": "Class 12 Science with Biology / Chemistry.",
        "core_skills": [
            {"name": "Clinical & Laboratory Diagnostic Protocols", "category": "Technical"},
            {"name": "Biochemical & Physiological Principles", "category": "Academic"},
            {"name": "Healthcare Regulatory & Patient Safety", "category": "Compliance"},
            {"name": "Medical Records & Health Informatics", "category": "Technical"},
            {"name": "Empathetic Patient Communication", "category": "Soft Skills"}
        ],
        "learning_resources": ["Khan Academy Health and Medicine", "PubMed Central Open Access Research", "Coursera Medical Neuroscience & Pharmacology"],
        "certifications": ["Good Clinical Practice (GCP) Certificate", "Basic Life Support (BLS) Certified"],
        "entry_level_roles": ["Clinical Research Coordinator", "Medical Lab Technologist", "Quality Control Analyst"],
        "progression_paths": ["Senior Laboratory Scientist", "Healthcare Operations Manager", "Biomedical Research Lead"],
        "alternative_careers": ["data-science-ai", "law-legal-studies"],
        "roadmap_stages": [
            {"number": 1, "title": "Academic Health Foundation", "duration": "Years 1–2", "description": "Complete foundational courses in anatomy, pharmacology, microbiology, and clinical chemistry.", "skills": ["Lab Instrumentation", "Bio-Safety Protocols", "Physiology"], "project": "Complete structured laboratory workbooks and participate in campus health awareness camps."},
            {"number": 2, "title": "Hospital / Laboratory Clinical Rotations", "duration": "Years 3–4", "description": "Undergo clinical internships in accredited hospital pathology labs or pharmaceutical formulation facilities.", "skills": ["Sample Processing", "Diagnostic Reporting", "Regulatory Compliance"], "project": "Submit a clinical audit or undergraduate dissertation on diagnostic accuracy benchmarks."}
        ]
    },
    "law-legal-studies": {
        "id": "law-legal-studies",
        "title": "Corporate Law, Cyber Law & Legal Studies (BA-LLB / BBA-LLB)",
        "category": "Legal Practice & Regulatory Affairs",
        "target_user_group": "college",
        "why_template": "Your exceptional verbal comprehension, logical deduction, and interest in institutional justice and societal governance make Legal Studies your leading career pathway.",
        "strengths_template": ["Precise verbal and written argumentation", "Analytical statutory interpretation", "Ethical reasoning and public interest concern"],
        "improvements": ["Contract drafting and commercial clause precision", "Legal research using SCC Online / Manupatra", "Moot court advocacy and oral argument"],
        "next_step": "Prepare for national law entrance exams (CLAT, AILET, SLAT) to gain admission to 5-year integrated BA-LLB or BBA-LLB programs.",
        "prerequisites": "Class 12 pass from any stream (minimum 45–50% marks for entrance eligibility).",
        "core_skills": [
            {"name": "Statutory Interpretation & Case Law Analysis", "category": "Analytical"},
            {"name": "Contract Drafting & Commercial Negotiation", "category": "Technical"},
            {"name": "Oral Advocacy & Moot Court Presentation", "category": "Communication"},
            {"name": "Legal Research Tools (SCC Online, Manupatra)", "category": "Tools"},
            {"name": "Regulatory Compliance & Risk Assessment", "category": "Compliance"}
        ],
        "learning_resources": ["Supreme Court of India Landmark Judgments", "SCC Online Student Resource Hub", "Bar & Bench / LiveLaw Updates"],
        "certifications": ["Certificate in Cyber Law & Intellectual Property", "Commercial Contract Drafting Workshop"],
        "entry_level_roles": ["Legal Associate", "Corporate Compliance Executive", "Judicial Clerk"],
        "progression_paths": ["Senior Legal Counsel", "Partner in Law Firm", "Designated Senior Advocate / Judge"],
        "alternative_careers": ["commerce-management", "puc-arts"],
        "roadmap_stages": [
            {"number": 1, "title": "Law Entrance & Jurisprudence Groundwork", "duration": "Year 1", "description": "Crack CLAT or state law test and master constitutional law, legal theory, and law of contracts.", "skills": ["Constitutional Law", "Contract Law Basics", "Legal Research"], "project": "Participate in first-year intra-college moot court competition."},
            {"number": 2, "title": "Internships & Procedural Law", "duration": "Years 2–4", "description": "Intern with district court advocates, human rights organizations, and corporate law firms.", "skills": ["Drafting Petitions", "Corporate Governance", "Arbitration Basics"], "project": "Complete 3 distinct legal internships: Trial Court, NGO, and Corporate Law Department."},
            {"number": 3, "title": "Bar Examination & Career Induction", "duration": "Year 5", "description": "Graduate, clear All India Bar Examination (AIBE), and enroll with State Bar Council or join corporate legal team.", "skills": ["AIBE Examination", "Litigation Strategy", "Commercial Negotiation"], "project": "Clear AIBE and join a corporate law department or chamber as licensed advocate."}
        ]
    },

    # ----------------------------------------------------
    # GRADUATES & WORKING PROFESSIONALS PATHWAYS
    # ----------------------------------------------------
    "fullstack-web-dev": {
        "id": "fullstack-web-dev",
        "title": "Full-Stack Web Development & Modern Web Systems",
        "category": "Information Technology & Software",
        "target_user_group": "professional",
        "why_template": "Your proven problem-solving mindset, practical execution orientation, and technology interest position you for high-impact roles in modern Full-Stack engineering.",
        "strengths_template": ["End-to-end feature delivery", "Database design and API integration", "Practical architectural debugging"],
        "improvements": ["Cloud deployment & Docker containerization", "Automated unit & integration testing", "Microservices communication patterns"],
        "next_step": "Master modern full-stack frameworks (React/Next.js on frontend with Node.js, Python Flask/FastAPI, or Spring Boot on backend).",
        "prerequisites": "Foundational programming knowledge in JavaScript or Python.",
        "core_skills": [
            {"name": "React / Next.js Frontend Architecture", "category": "Technical"},
            {"name": "Node.js / Express / Python APIs", "category": "Technical"},
            {"name": "Relational & NoSQL Databases (Postgres/MySQL/MongoDB)", "category": "Technical"},
            {"name": "Docker & Container Basics", "category": "Tools"},
            {"name": "CI/CD & Automated Testing", "category": "Methodology"}
        ],
        "learning_resources": ["Full Stack Open (University of Helsinki)", "The Odin Project Full Stack JavaScript", "Egghead.io Pro Tutorials"],
        "certifications": ["AWS Certified Developer - Associate", "Meta Full-Stack Engineer Certificate"],
        "entry_level_roles": ["Full-Stack Developer", "Web Application Engineer", "Software Engineer"],
        "progression_paths": ["Senior Full-Stack Engineer", "Staff Engineer", "Engineering Manager"],
        "alternative_careers": ["cloud-devops", "cs-software-engineering", "product-management"],
        "roadmap_stages": [
            {"number": 1, "title": "Modern JavaScript & Component Architecture", "duration": "Month 1–2", "description": "Master ES6+, React state management, hooks, and responsive design systems.", "skills": ["React 19", "State Management", "TailwindCSS / Bootstrap"], "project": "Build an authenticated multi-page single page application with client-side caching."},
            {"number": 2, "title": "Scalable REST & GraphQL Backend Services", "duration": "Month 3–4", "description": "Build authenticated, rate-limited backend services with SQL transactions and database migrations.", "skills": ["Express / FastAPI", "JWT Auth & RBAC", "MySQL / PostgreSQL Optimization"], "project": "Design a complete RESTful API with automated Swagger docs and transaction safety."},
            {"number": 3, "title": "Production Deployment & Observability", "duration": "Month 5–6", "description": "Containerize the full-stack system with Docker and set up automated GitHub Actions CI/CD pipeline.", "skills": ["Docker Compose", "GitHub Actions CI/CD", "Cloud Deployment (AWS/Render)"], "project": "Deploy full-stack web application with automated testing and continuous deployment."}
        ]
    },
    "cloud-devops": {
        "id": "cloud-devops",
        "title": "Cloud Engineering & DevOps Infrastructure",
        "category": "Cloud Computing & Systems",
        "target_user_group": "graduate",
        "why_template": "Your aptitude for systems troubleshooting, automation preference, and strong analytical reasoning make Cloud Engineering and DevOps a lucrative, high-demand pathway.",
        "strengths_template": ["Infrastructure automation mindset", "System reliability and diagnostics", "Scripting and workflow optimization"],
        "improvements": ["Infrastructure as Code (Terraform)", "Kubernetes container orchestration", "Linux shell scripting and system internals"],
        "next_step": "Obtain an entry-level cloud certification (AWS Cloud Practitioner or Solutions Architect Associate) and master Linux & Docker.",
        "prerequisites": "Degree or diploma in computing, or practical background in systems/networking.",
        "core_skills": [
            {"name": "Linux Administration & Shell Scripting", "category": "Technical"},
            {"name": "Docker & Container Management", "category": "Technical"},
            {"name": "Kubernetes Orchestration", "category": "Technical"},
            {"name": "AWS / Azure Cloud Infrastructure", "category": "Cloud"},
            {"name": "CI/CD Pipelines (GitHub Actions / Jenkins)", "category": "Tools"}
        ],
        "learning_resources": ["KodeKloud DevOps Learning Paths", "AWS Skill Builder Free Tier", "A Cloud Guru / Linux Academy"],
        "certifications": ["AWS Certified Solutions Architect - Associate", "Certified Kubernetes Administrator (CKA)"],
        "entry_level_roles": ["Junior Cloud Engineer", "DevOps Trainee", "Site Reliability Associate"],
        "progression_paths": ["DevOps Engineer", "Senior Cloud Architect", "Director of Infrastructure / SRE"],
        "alternative_careers": ["fullstack-web-dev", "cybersecurity", "cloud-architect"],
        "roadmap_stages": [
            {"number": 1, "title": "Linux, Networking & Cloud Fundamentals", "duration": "Months 1–3", "description": "Master bash scripting, TCP/IP, DNS, SSH, and core AWS services (EC2, VPC, S3, IAM).", "skills": ["Linux CLI", "VPC Networking", "IAM Security"], "project": "Configure a hardened secure multi-tier virtual network on AWS with automated backup."},
            {"number": 2, "title": "Containers & CI/CD Automation", "duration": "Months 4–6", "description": "Package applications with multi-stage Dockerfiles and build automated CI/CD deployment pipelines.", "skills": ["Docker Multi-Stage", "GitHub Actions", "Terraform IaC Basics"], "project": "Automate complete application delivery from git push to production container deployment."},
            {"number": 3, "title": "Kubernetes & Cloud Certification", "duration": "Months 7–9", "description": "Deploy microservices to Kubernetes clusters with Helm charts and clear AWS Solutions Architect exam.", "skills": ["Kubernetes Manifests", "Helm Charts", "Prometheus & Grafana Monitoring"], "project": "Deploy an auto-scaling Kubernetes cluster with Prometheus metrics and alerting."}
        ]
    },
    "cybersecurity": {
        "id": "cybersecurity",
        "title": "Cybersecurity & Information Security Analysis",
        "category": "Cybersecurity & Governance",
        "target_user_group": "graduate",
        "why_template": "Your exceptional analytical logic, investigative attention to anomalies, and interest in system defense make Cybersecurity an ideal career pathway.",
        "strengths_template": ["Threat detection and anomaly recognition", "Methodical security auditing", "Strict adherence to compliance and ethics"],
        "improvements": ["Network penetration testing methodologies", "Security Information and Event Management (SIEM)", "Vulnerability assessment tools (Nmap, Wireshark, Burp Suite)"],
        "next_step": "Build hands-on networking and Linux skills, practice on platforms like TryHackMe, and prepare for CompTIA Security+ certification.",
        "prerequisites": "Degree in Computer Science, IT, Electronics, or relevant systems experience.",
        "core_skills": [
            {"name": "Network Protocols & Packet Analysis (Wireshark)", "category": "Technical"},
            {"name": "Vulnerability Assessment (Nmap, Burp Suite)", "category": "Technical"},
            {"name": "SIEM Tools & Log Analysis (Splunk)", "category": "Tools"},
            {"name": "Identity & Access Management (IAM)", "category": "Security"},
            {"name": "Incident Response & Forensics Basics", "category": "Methodology"}
        ],
        "learning_resources": ["TryHackMe Complete Beginner & SOC Paths", "Cybrary Security Courses", "OWASP Top 10 Security Guidelines"],
        "certifications": ["CompTIA Security+", "Certified Ethical Hacker (CEH)", "Blue Team Level 1 (BTL1)"],
        "entry_level_roles": ["SOC Analyst Tier 1", "Junior Cybersecurity Analyst", "Information Security Specialist"],
        "progression_paths": ["Senior Security Analyst", "Security Architect", "Chief Information Security Officer (CISO)"],
        "alternative_careers": ["cloud-devops", "cs-software-engineering"],
        "roadmap_stages": [
            {"number": 1, "title": "Networking & Security Fundamentals", "duration": "Months 1–3", "description": "Master the OSI model, subnetting, firewalls, cryptography fundamentals, and Linux security.", "skills": ["TCP/IP & Wireshark", "Symmetric/Asymmetric Encryption", "Linux Hardening"], "project": "Analyze packet captures and identify simulated intrusion attempts."},
            {"number": 2, "title": "SOC Operations & Threat Analysis", "duration": "Months 4–6", "description": "Learn log analysis with Splunk/Elastic, investigate security alerts, and execute incident response playbooks.", "skills": ["SIEM Log Analysis", "Threat Hunting", "Incident Response"], "project": "Configure a virtual home lab with pfSense firewall, Snort IDS, and Splunk forwarder."},
            {"number": 3, "title": "Certification & Professional Portfolio", "duration": "Months 7–9", "description": "Clear CompTIA Security+ or BTL1 exam and document security walkthroughs on GitHub or medium.", "skills": ["Vulnerability Scanning", "Compliance Frameworks (ISO 27001)", "Security Reporting"], "project": "Publish a comprehensive vulnerability assessment report of an authorized vulnerable machine."}
        ]
    },
    "business-intelligence-analyst": {
        "id": "business-intelligence-analyst",
        "title": "Business Intelligence & Analytics (Power BI / Tableau / SQL)",
        "category": "Data & Business Intelligence",
        "target_user_group": "graduate",
        "why_template": "Your balance of numerical acumen, business curiosity, and data interpretation makes Business Intelligence analysis a high-visibility, rewarding career choice.",
        "strengths_template": ["Data-driven storytelling", "Dashboard visual design", "Transforming complex metrics into executive insights"],
        "improvements": ["Advanced DAX queries in Power BI", "SQL data transformation (CTEs, Window Functions)", "Business KPI framing"],
        "next_step": "Master SQL and Power BI or Tableau; build interactive portfolio dashboards analyzing real-world sales, operations, or finance data.",
        "prerequisites": "Bachelor's degree in any discipline (Commerce, Science, Engineering, Business).",
        "core_skills": [
            {"name": "Advanced SQL & Data Modeling", "category": "Technical"},
            {"name": "Power BI / Tableau Dashboard Creation", "category": "Visual"},
            {"name": "DAX & Data Transformation (Power Query)", "category": "Technical"},
            {"name": "Executive KPI Storytelling", "category": "Communication"},
            {"name": "Spreadsheet Modeling (Excel)", "category": "Analytical"}
        ],
        "learning_resources": ["Maven Analytics Power BI Masterclass", "SQL for Data Analysis (Mode Analytics)", "Storytelling with Data (Cole Nussbaumer)"],
        "certifications": ["Microsoft Certified: Power BI Data Analyst Associate (PL-300)", "Tableau Desktop Specialist"],
        "entry_level_roles": ["BI Analyst", "Junior Data Analyst", "Reporting Analyst"],
        "progression_paths": ["Senior BI Consultant", "Analytics Manager", "Head of Business Intelligence"],
        "alternative_careers": ["data-science-ai", "commerce-management", "finance-banking"],
        "roadmap_stages": [
            {"number": 1, "title": "SQL Mastery & Data Extraction", "duration": "Months 1–2", "description": "Master joins, subqueries, aggregations, window functions, and CTEs to extract actionable datasets.", "skills": ["SQL Window Functions", "Data Aggregation", "Relational Schema"], "project": "Write complex analytical SQL queries against an eCommerce database to compute customer retention."},
            {"number": 2, "title": "Power BI Data Modeling & DAX", "duration": "Months 3–4", "description": "Build Star Schemas, utilize Power Query for cleaning, and write advanced DAX calculations.", "skills": ["Star Schema Modeling", "DAX Formulas", "Power Query ETL"], "project": "Design an executive dashboard tracking monthly revenue, churn, and regional performance."},
            {"number": 3, "title": "PL-300 Certification & Live Portfolio", "duration": "Months 5–6", "description": "Clear Microsoft PL-300 certification and publish interactive dashboards on NovyPro or GitHub.", "skills": ["Dashboard UX", "Data Governance", "Executive Presentation"], "project": "Publish 3 interactive BI portfolios with video walkthroughs demonstrating commercial insights."}
        ]
    },
    "finance-banking": {
        "id": "finance-banking",
        "title": "Corporate Finance, Investment Analysis & Banking",
        "category": "Finance, Banking & Fintech",
        "target_user_group": "graduate",
        "why_template": "Your exceptional numerical aptitude, analytical discipline, and deep interest in economic mechanisms make Corporate Finance and Investment Banking your premier career path.",
        "strengths_template": ["Financial statement analysis", "Quantitative valuation and risk assessment", "Commercial acumen and discipline"],
        "improvements": ["Three-statement financial modeling in Excel", "Discounted Cash Flow (DCF) valuation models", "Understanding capital markets and fintech innovations"],
        "next_step": "Enroll in a finance degree or prepare for CFA Level 1; master financial modeling and valuation in Excel.",
        "prerequisites": "Bachelor's degree in Commerce, Economics, Engineering, or Mathematics.",
        "core_skills": [
            {"name": "Three-Statement Financial Modeling", "category": "Analytical"},
            {"name": "DCF & Comparable Company Valuation", "category": "Technical"},
            {"name": "Financial Statement Analysis", "category": "Accounting"},
            {"name": "Capital Markets & Portfolio Management", "category": "Finance"},
            {"name": "Advanced Microsoft Excel", "category": "Tools"}
        ],
        "learning_resources": ["Corporate Finance Institute (CFI)", "Aswath Damodaran Valuation Lectures (NYU Stern)", "Wall Street Prep Financial Modeling"],
        "certifications": ["CFA Level 1 (Chartered Financial Analyst)", "NISM Certification Modules (Securities & Research)"],
        "entry_level_roles": ["Financial Analyst", "Credit Analyst", "Equity Research Associate"],
        "progression_paths": ["Senior Financial Analyst", "Investment Banker / Portfolio Manager", "Chief Financial Officer (CFO)"],
        "alternative_careers": ["commerce-management", "business-intelligence-analyst"],
        "roadmap_stages": [
            {"number": 1, "title": "Financial Accounting & Ratio Analysis", "duration": "Months 1–3", "description": "Analyze balance sheets, income statements, cash flow statements, and calculate financial health ratios.", "skills": ["DuPont Analysis", "Working Capital Metrics", "Cash Flow Modeling"], "project": "Prepare a 15-page financial health assessment of an Indian listed blue-chip firm."},
            {"number": 2, "title": "Financial Valuation & DCF Modeling", "duration": "Months 4–6", "description": "Forecast 5-year revenues, calculate WACC, project unlevered free cash flows, and build sensitivity tables.", "skills": ["DCF Modeling", "WACC Calculation", "Comparable Multiples"], "project": "Construct an dynamic, audited financial model with scenario toggle in Excel."},
            {"number": 3, "title": "CFA Level 1 Preparation & Placement", "duration": "Months 7–10", "description": "Prepare for CFA Level 1 exam curriculum (Ethics, Economics, Equity, Fixed Income) and campus interviews.", "skills": ["Portfolio Theory", "Fixed Income Math", "Corporate Finance Ethics"], "project": "Publish a comprehensive equity research report with a clear Buy/Hold/Sell thesis."}
        ]
    },
    "ai-ml-specialist": {
        "id": "ai-ml-specialist",
        "title": "Machine Learning Engineer & Applied AI Specialist",
        "category": "Advanced Technology & AI",
        "target_user_group": "professional",
        "why_template": "Your advanced analytical capabilities, strong mathematical problem-solving, and passion for state-of-the-art intelligent systems make Applied AI and Machine Learning your highest leverage path.",
        "strengths_template": ["Algorithmic mathematical deduction", "Model optimization and evaluation rigour", "Applied AI architecture design"],
        "improvements": ["Deep learning frameworks (PyTorch)", "MLOps deployment & monitoring (MLflow, BentoML)", "Large Language Model (LLM) fine-tuning and RAG architectures"],
        "next_step": "Deepen PyTorch and MLOps skills, build end-to-end AI applications combining transformers and embeddings, and contribute to open-source ML repositories.",
        "prerequisites": "Degree in Computer Science, Data Science, or strong software engineering experience.",
        "core_skills": [
            {"name": "PyTorch / TensorFlow Deep Learning", "category": "Technical"},
            {"name": "MLOps Pipelines (MLflow, Docker, FastAPI)", "category": "Technical"},
            {"name": "Transformer Models & RAG Architectures", "category": "AI"},
            {"name": "Feature Engineering & Model Optimization", "category": "Analytical"},
            {"name": "Vector Databases (Chroma, Pinecone, Qdrant)", "category": "Tools"}
        ],
        "learning_resources": ["DeepLearning.AI Specializations", "Fast.ai Practical Deep Learning for Coders", "Hugging Face NLP Course"],
        "certifications": ["TensorFlow Developer Certificate", "AWS Certified Machine Learning - Specialty"],
        "entry_level_roles": ["Machine Learning Engineer", "Applied AI Developer", "Data Scientist"],
        "progression_paths": ["Senior ML Engineer", "AI Research Scientist", "Chief AI Officer"],
        "alternative_careers": ["data-science-ai", "fullstack-web-dev", "cloud-architect"],
        "roadmap_stages": [
            {"number": 1, "title": "Deep Learning with PyTorch", "duration": "Months 1–3", "description": "Implement convolutional networks, recurrent architectures, and attention mechanisms from scratch.", "skills": ["PyTorch Tensors", "Backpropagation", "Custom Loss Functions"], "project": "Train an image classifier or sequence model with custom data augmentation in PyTorch."},
            {"number": 2, "title": "Generative AI, Transformers & RAG", "duration": "Months 4–6", "description": "Work with Hugging Face transformers, fine-tune open models, and build Retrieval Augmented Generation pipelines.", "skills": ["Hugging Face Transformers", "Embeddings & Vector DBs", "LangChain / LlamaIndex"], "project": "Build an intelligent enterprise document question-answering system using RAG."},
            {"number": 3, "title": "Production MLOps & Model Serving", "duration": "Months 7–9", "description": "Serve models using FastAPI, monitor drift with Evidently AI, and deploy to Kubernetes with Triton or Ray.", "skills": ["FastAPI Model Serving", "Model Monitoring & Drift", "Docker & Kubernetes ML"], "project": "Deploy an auto-scaling ML inference microservice with automated latency monitoring."}
        ]
    },
    "cloud-architect": {
        "id": "cloud-architect",
        "title": "Cloud Solutions Architect & Systems Strategist",
        "category": "Cloud Computing & Architecture",
        "target_user_group": "professional",
        "why_template": "Your extensive technical experience, strategic vision, and architectural problem-solving position you to design secure, resilient, enterprise-grade cloud ecosystems.",
        "strengths_template": ["High-level distributed systems design", "Cost optimization and architectural resilience", "Executive technical communication"],
        "improvements": ["Multi-cloud architecture patterns (AWS + Azure)", "Well-Architected Framework compliance reviews", "Enterprise migration strategies (6 Rs of migration)"],
        "next_step": "Pursue AWS Certified Solutions Architect - Professional or Azure Solutions Architect Expert; lead high-availability cloud migration initiatives.",
        "prerequisites": "5+ years of software, systems, or DevOps engineering experience.",
        "core_skills": [
            {"name": "Enterprise Cloud Architecture (AWS/Azure)", "category": "Cloud"},
            {"name": "High Availability & Disaster Recovery Design", "category": "Architecture"},
            {"name": "Cloud Security, Compliance & Governance", "category": "Security"},
            {"name": "Cost Optimization & FinOps", "category": "Business"},
            {"name": "Executive Technical Leadership", "category": "Soft Skills"}
        ],
        "learning_resources": ["AWS Well-Architected Framework Documentation", "Adrian Cantrill AWS Certification Courses", "Designing Data-Intensive Applications (Martin Kleppmann)"],
        "certifications": ["AWS Certified Solutions Architect - Professional", "Microsoft Certified: Azure Solutions Architect Expert"],
        "entry_level_roles": ["Cloud Consultant", "Lead Systems Architect", "Principal Cloud Engineer"],
        "progression_paths": ["Chief Architect", "VP of Infrastructure", "Chief Technology Officer (CTO)"],
        "alternative_careers": ["cloud-devops", "fullstack-web-dev", "ai-ml-specialist"],
        "roadmap_stages": [
            {"number": 1, "title": "Architectural Patterns & Distributed Systems", "duration": "Months 1–3", "description": "Master event-driven architectures, microservices boundaries, CQRS, and zero-trust security.", "skills": ["Distributed Systems", "Zero Trust Architecture", "Event-Driven Messaging"], "project": "Draft a complete architectural blueprint for a fault-tolerant multi-region payment gateway."},
            {"number": 2, "title": "FinOps, Security Governance & Migrations", "duration": "Months 4–6", "description": "Formulate enterprise migration plans, evaluate cost anomalies, and implement automated compliance guardrails.", "skills": ["FinOps Principles", "Migration Strategies", "Compliance Automation"], "project": "Design a legacy-to-cloud migration roadmap with complete TCO analysis and risk matrix."},
            {"number": 3, "title": "Professional Architecture Certification", "duration": "Months 7–9", "description": "Attain AWS Solutions Architect Professional credential and establish thought leadership through whitepapers.", "skills": ["Exam Synthesis", "Whitepaper Publication", "Architectural Review Board"], "project": "Conduct an architectural review of an open-source enterprise platform against Well-Architected pillars."}
        ]
    },
    "product-management": {
        "id": "product-management",
        "title": "Technical Product Manager & Product Leader",
        "category": "Product Leadership & Strategy",
        "target_user_group": "professional",
        "why_template": "Your exceptional combination of leadership instincts, user empathy, commercial perspective, and technology comprehension makes Product Management your natural calling.",
        "strengths_template": ["Cross-functional alignment and stakeholder management", "Customer empathy and product discovery", "Translating market needs into actionable specifications"],
        "improvements": ["Product analytics frameworks (Mixpanel, Amplitude)", "Prioritization frameworks (RICE, Kano Model)", "Writing comprehensive Product Requirement Documents (PRDs)"],
        "next_step": "Enroll in product leadership coursework; build mock PRDs and lead agile product discovery initiatives within your team or organization.",
        "prerequisites": "Bachelor's degree with 2+ years experience in tech, design, or business operations.",
        "core_skills": [
            {"name": "Product Discovery & User Interviewing", "category": "Methodology"},
            {"name": "Product Analytics (Mixpanel, Amplitude, GA4)", "category": "Technical"},
            {"name": "Feature Prioritization (RICE, MoSCoW)", "category": "Strategy"},
            {"name": "PRD Writing & User Story Definition", "category": "Communication"},
            {"name": "Agile / Scrum Product Ownership", "category": "Management"}
        ],
        "learning_resources": ["Inspired by Marty Cagan", "Reforge Product Strategy Series", "Lenny's Newsletter & Podcast"],
        "certifications": ["Product School Certified Product Manager (CPM)", "Scrum.org Professional Scrum Product Owner (PSPO)"],
        "entry_level_roles": ["Associate Product Manager (APM)", "Technical Product Owner", "Product Analyst"],
        "progression_paths": ["Product Manager (PM)", "Senior Product Manager", "Head of Product / VP Product"],
        "alternative_careers": ["commerce-management", "digital-design-uiux", "business-intelligence-analyst"],
        "roadmap_stages": [
            {"number": 1, "title": "Product Discovery & Market Sizing", "duration": "Months 1–3", "description": "Formulate problem statements, conduct user discovery interviews, and quantify Total Addressable Market (TAM).", "skills": ["User Discovery", "Market Sizing", "Competitive Teardowns"], "project": "Author a detailed product teardown highlighting growth opportunities for a leading app."},
            {"number": 2, "title": "PRD Crafting & Roadmap Execution", "duration": "Months 4–6", "description": "Write crisp PRDs, define North Star Metrics, write Jira user stories, and manage sprint releases with engineering.", "skills": ["PRD Documentation", "Agile Sprints", "Metric Definition"], "project": "Write an end-to-end PRD for an innovative feature including wireframes, edge cases, and launch criteria."},
            {"number": 3, "title": "Product Analytics & Growth Experimentation", "duration": "Months 7–9", "description": "Set up funnel analytics, run A/B testing experiments, and present product reviews to executive leadership.", "skills": ["A/B Testing", "Funnel Conversion", "Executive Storytelling"], "project": "Design, run, and report results of a multi-variant onboarding conversion experiment."}
        ]
    },
    "digital-marketing-specialist": {
        "id": "digital-marketing-specialist",
        "title": "Digital Marketing, SEO & Growth Marketing",
        "category": "Digital Marketing & Growth",
        "target_user_group": "career_changer",
        "why_template": "Your creative communication, social media understanding, and analytical orientation make Digital Marketing an accessible, high-opportunity field for career growth and transitions.",
        "strengths_template": ["Creative content ideation", "Audience engagement intuition", "Data-driven performance analysis"],
        "improvements": ["Search Engine Optimization (SEO) technical auditing", "Paid advertising optimization (Google Ads, Meta Ads)", "Marketing automation tools (HubSpot, Mailchimp)"],
        "next_step": "Acquire Google Ads & Analytics certifications; manage a live campaign or blog to build a demonstrable track record.",
        "prerequisites": "Any educational background; strong communication and willingness to learn analytical tools.",
        "core_skills": [
            {"name": "Search Engine Optimization (Technical & On-Page)", "category": "Marketing"},
            {"name": "Performance Marketing (Google & Meta Ads)", "category": "Advertising"},
            {"name": "Google Analytics 4 & Tag Manager", "category": "Analytics"},
            {"name": "Content Strategy & Copywriting", "category": "Creative"},
            {"name": "Email Marketing Automation", "category": "Tools"}
        ],
        "learning_resources": ["Google Digital Garage", "HubSpot Academy Free Certifications", "Backlinko SEO Guides by Brian Dean"],
        "certifications": ["Google Ads Search & Display Certification", "HubSpot Inbound Marketing Certification"],
        "entry_level_roles": ["Digital Marketing Executive", "SEO Specialist", "Social Media Coordinator"],
        "progression_paths": ["Performance Marketing Manager", "Growth Lead", "Chief Marketing Officer (CMO)"],
        "alternative_careers": ["commerce-management", "digital-design-uiux", "product-management"],
        "roadmap_stages": [
            {"number": 1, "title": "SEO Foundations & Content Writing", "duration": "Months 1–2", "description": "Learn keyword research, on-page optimization, content structure, and basic technical SEO audit principles.", "skills": ["Keyword Research", "On-Page SEO", "Content Optimization"], "project": "Launch a niche WordPress/Substack blog and rank 3 articles on Google first page."},
            {"number": 2, "title": "PPC Advertising & Social Campaigns", "duration": "Months 3–4", "description": "Set up Google Search Ads, Meta Business Manager, audience targeting, and conversion pixel tracking.", "skills": ["Google Ads", "Meta Ads Manager", "Conversion Tracking"], "project": "Manage a simulated or small-budget ad campaign with measurable ROI and click-through metrics."},
            {"number": 3, "title": "Analytics, Automation & Portfolio", "duration": "Months 5–6", "description": "Master GA4 custom events, build email drip campaigns, and assemble a client/employer portfolio.", "skills": ["GA4 Reports", "Email Automation", "Case Study Compilation"], "project": "Publish a comprehensive growth case study showcasing lead generation results."}
        ]
    }
}

# Unified Complete Knowledge Base combining all pathways
ALL_PATHWAYS_DICT = {**PATHWAYS_10TH_DICT, **PATHWAYS_12TH_AND_ABOVE_DICT}


def get_pathway_by_id(pathway_id):
    """Retrieves a pathway dictionary by ID from knowledge base or fallback."""
    return ALL_PATHWAYS_DICT.get(pathway_id)


def generate_recommendations(student_profile, assessment):
    """
    Evaluates student assessment and profile using Scikit-learn Machine Learning inference
    combined with the structured multi-group pathway knowledge base.
    """
    profile_data = student_profile or {}
    assessment_data = assessment or {}
    answers = assessment_data.get("answers") or {}

    # Extract user category from answers, profile, or default to school
    user_cat = (
        answers.get("user_category") or
        profile_data.get("user_category") or
        assessment_data.get("user_category") or
        "school"
    )
    user_cat = str(user_cat).lower().strip()

    # Extract quantitative assessment vector
    vector = calculate_assessment_vector(answers, user_category=user_cat)

    # Determine stage label
    stage = vector.get("education_stage") or profile_data.get("education") or "12th"
    is_10th = "10" in str(stage).lower() or user_cat == "school_10"

    category_labels = {
        "school": "School Student (Class 10 / 12)",
        "college": "College / Undergraduate Student",
        "graduate": "Recent Graduate",
        "professional": "Working Professional",
        "career_changer": "Career Changer / Adult Learner"
    }
    stage_label = category_labels.get(user_cat, "General Career Explorer")

    # Run ML Model Inference
    ml_predictions, top_drivers = predict_pathways_ml(vector, stage, user_cat)

    evaluated_candidates = []
    for pred in ml_predictions:
        p_id = pred["pathway_id"]
        kb_entry = ALL_PATHWAYS_DICT.get(p_id)
        if not kb_entry:
            continue

        raw_ml_prob = pred["ml_probability"]
        suitability_score = pred["suitability_score"]
        match_level = pred["match_level"]

        # Construct personalized why statement incorporating ML drivers
        driver_texts = [f"{d['dimension']} ({int(d['user_score'])}%)" for d in top_drivers]
        driver_clause = f" Your top assessment drivers included: {', '.join(driver_texts)}." if driver_texts else ""

        evaluated_candidates.append({
            "id": kb_entry["id"],
            "title": kb_entry["title"],
            "category": kb_entry["category"],
            "target_user_group": kb_entry.get("target_user_group", "all"),
            "match_percentage": suitability_score,  # Transparent suitability score (0-100)
            "suitability_score": suitability_score,
            "match_level": match_level,
            "ml_probability": raw_ml_prob,
            "why_recommended": kb_entry["why_template"] + driver_clause,
            "relevant_strengths": kb_entry["strengths_template"],
            "areas_for_improvement": kb_entry["improvements"],
            "next_educational_step": kb_entry["next_step"],
            "prerequisites_and_eligibility": kb_entry["prerequisites"],
            "core_skills": kb_entry["core_skills"],
            "learning_resources": kb_entry.get("learning_resources", []),
            "certifications": kb_entry.get("certifications", []),
            "entry_level_roles": kb_entry.get("entry_level_roles", []),
            "progression_paths": kb_entry.get("progression_paths", []),
            "alternative_careers": kb_entry.get("alternative_careers", []),
            "roadmap_stages": kb_entry["roadmap_stages"]
        })

    # Sort descending by suitability score
    evaluated_candidates.sort(key=lambda x: x["suitability_score"], reverse=True)

    top_choice = evaluated_candidates[0] if evaluated_candidates else None
    other_choices = evaluated_candidates[1:4] if len(evaluated_candidates) > 1 else []

    return {
        "education_level": stage_label,
        "user_category": user_cat,
        "ml_metadata": {
            "model_type": "Scikit-learn Random Forest Classifier Pipeline",
            "overall_aptitude_index": vector.get("overall_aptitude_index", 50.0),
            "top_drivers": top_drivers,
            "dimension_scores": vector,
            "scientific_disclaimer": (
                "Predictions and suitability scores are generated by algorithmic matching and domain benchmarks. "
                "They represent guidance indicators, not guaranteed career or employment outcomes."
            )
        },
        "top_recommendation": top_choice,
        "other_options": other_choices,
        "all_recommendations": evaluated_candidates
    }


# Structured skill mapping to quantitative assessment dimensions
APTITUDE_SKILL_MAPPINGS = {
    # Analytical & Math
    "mathematical reasoning": ("aptitude_numerical", 85.0, "Objective Numerical Assessment"),
    "applied mathematics": ("aptitude_numerical", 80.0, "Applied Math Reasoning"),
    "applied statistics & probability": ("aptitude_data", 85.0, "Data & Statistics Assessment"),
    "financial numeracy & accounting": ("aptitude_numerical", 85.0, "Financial Reasoning Assessment"),
    "business economics": ("aptitude_analytical", 80.0, "Economic & Business Reasoning"),
    "critical thinking": ("aptitude_logical", 85.0, "Logical & Critical Analysis"),
    "algorithmic thinking": ("aptitude_logical", 85.0, "Algorithmic Pattern Evaluation"),
    "scientific method & physics": ("aptitude_analytical", 80.0, "Scientific & Analytical Reasoning"),
    "applied technical troubleshooting": ("aptitude_problem_solving", 80.0, "Applied Problem Solving"),
    "critical discourse & analysis": ("aptitude_verbal", 85.0, "Verbal & Critical Text Analysis"),
    "essay composition & writing": ("aptitude_verbal", 80.0, "Verbal Expression Assessment"),
    "political & social awareness": ("aptitude_verbal", 75.0, "Social Inquiry & Verbal Analysis"),
    "qualitative research": ("aptitude_analytical", 80.0, "Analytical Research Assessment"),
    "public speaking": ("aptitude_verbal", 80.0, "Verbal & Communication Assessment"),
    "commercial communication": ("aptitude_verbal", 80.0, "Commercial Verbal Communication"),
    "technical documentation": ("aptitude_verbal", 80.0, "Technical Communication Assessment"),
    "team coordination": ("pref_teamwork", 80.0, "Collaborative Style Preference"),
    "team leadership & coordination": ("pref_leadership", 85.0, "Leadership & Team Preference"),
    "self-directed study": ("upskilling_readiness", 80.0, "Self-Directed Learning Assessment"),
    "empathetic patient communication": ("aptitude_verbal", 85.0, "Interpersonal Verbal Assessment"),
    "oral advocacy & moot court presentation": ("aptitude_verbal", 85.0, "Advocacy & Verbal Reasoning"),
    "statutory interpretation & case law analysis": ("aptitude_logical", 85.0, "Logical Statutory Reasoning"),
    "data visualization (matplotlib, seaborn)": ("aptitude_data", 80.0, "Data Interpretation Assessment"),
    "business analytics & dashboards": ("aptitude_data", 80.0, "Data Analytics Assessment"),
    "strategic management & planning": ("aptitude_analytical", 80.0, "Strategic Planning Assessment"),
    "feature prioritization (rice, moscow)": ("aptitude_logical", 80.0, "Logical Prioritization Evaluation"),
    "prd writing & user story definition": ("aptitude_verbal", 80.0, "Product Specification Reasoning"),
    "product discovery & user interviewing": ("aptitude_verbal", 80.0, "Qualitative User Interviewing"),
    "content strategy & copywriting": ("aptitude_verbal", 80.0, "Verbal Content Assessment"),
    "contract drafting & commercial negotiation": ("aptitude_logical", 85.0, "Contract Logic & Negotiation"),
    "corporate financial analysis": ("aptitude_numerical", 85.0, "Quantitative Financial Assessment"),
    "capital markets & portfolio management": ("aptitude_numerical", 85.0, "Capital Markets Analysis"),
    "spreadsheet analysis (excel)": ("aptitude_data", 80.0, "Spreadsheet & Data Logic"),
    "spreadsheet modeling (excel)": ("aptitude_data", 80.0, "Spreadsheet Financial Modeling"),
    "medical records & health informatics": ("aptitude_data", 75.0, "Health Informatics Data Logic"),
    "industrial safety protocol": ("pref_practical", 80.0, "Safety Compliance & Practical Focus"),
    "laboratory safety & tools": ("pref_practical", 80.0, "Laboratory Protocol Assessment"),
    "engineering drawing & cad": ("aptitude_pattern", 80.0, "Spatial Pattern & Blueprint Reasoning"),
    "technical schematic reading": ("aptitude_pattern", 80.0, "Schematic Pattern Analysis"),
    "machinery & equipment operation": ("pref_practical", 80.0, "Hands-On Equipment Execution"),
    "maintenance & diagnostic checks": ("aptitude_problem_solving", 80.0, "Diagnostic Problem Solving"),
    "regulatory compliance & risk assessment": ("aptitude_analytical", 80.0, "Regulatory Analytical Review"),
}


def _resolve_pathway_entry(target_recommendation_id, all_recs, fallback_top=None):
    """
    Resolves any of the 20 pathways in ALL_PATHWAYS_DICT.
    First checks evaluated recommendations (to preserve ML suitability score),
    then falls back directly to ALL_PATHWAYS_DICT so every single one of the
    20 career pathways is accessible for Skill Gap Analysis and Career Roadmap.
    """
    if target_recommendation_id:
        for r in all_recs:
            if r["id"] == target_recommendation_id:
                return r
        kb_entry = ALL_PATHWAYS_DICT.get(target_recommendation_id)
        if kb_entry:
            return {
                "id": kb_entry["id"],
                "title": kb_entry["title"],
                "category": kb_entry["category"],
                "target_user_group": kb_entry.get("target_user_group", "all"),
                "match_percentage": None,
                "suitability_score": None,
                "why_recommended": kb_entry.get("why_template", ""),
                "core_skills": kb_entry.get("core_skills", []),
                "learning_resources": kb_entry.get("learning_resources", []),
                "certifications": kb_entry.get("certifications", []),
                "entry_level_roles": kb_entry.get("entry_level_roles", []),
                "progression_paths": kb_entry.get("progression_paths", []),
                "alternative_careers": kb_entry.get("alternative_careers", []),
                "next_educational_step": kb_entry.get("next_step", "Begin foundational coursework."),
                "prerequisites_and_eligibility": kb_entry.get("prerequisites", ""),
                "roadmap_stages": kb_entry.get("roadmap_stages", []),
            }
    return fallback_top or (all_recs[0] if all_recs else None)


def analyze_skill_gap(student_profile, assessment, target_recommendation_id=None, student_id=None):
    """
    Evidence-based, career-pathway-based competency readiness analysis.
    Supports ALL 20 career pathways dynamically.
    Combines:
    1. Objective cognitive & analytical aptitude test question scores.
    2. Career Roadmap milestone project completions from user_roadmap_progress.
    3. Self-declared profile skills and academic qualifications.
    4. Explicit practical lab / portfolio requirements for unassessed technical skills.
    Never assigns arbitrary 0% failure or fake percentages to unassessed skills.
    """
    recs = generate_recommendations(student_profile, assessment)
    all_recs = recs.get("all_recommendations") or []
    rec_by_id = {r["id"]: r for r in all_recs}

    selected = _resolve_pathway_entry(
        target_recommendation_id,
        all_recs,
        recs.get("top_recommendation")
    )

    if not selected:
        return {
            "selected_career": "No Recommendation Available",
            "category": "General",
            "overall_readiness_percentage": 0,
            "skills_analysis": [],
            "recommended_learning": [],
            "certifications": [],
            "actionable_next_step": "Complete profile and assessment to view skill gap analysis."
        }

    profile_data = student_profile or {}
    declared_skills_raw = (profile_data.get("skills") or "").lower()
    declared_skills_list = [s.strip() for s in declared_skills_raw.replace(";", ",").split(",") if s.strip()]

    # Extract assessment vectors
    assessment_data = assessment or {}
    answers = assessment_data.get("answers") or {}
    user_cat = (
        answers.get("user_category") or
        profile_data.get("user_category") or
        assessment_data.get("user_category") or
        "school"
    )
    user_cat = str(user_cat).lower().strip()
    vector = calculate_assessment_vector(answers, user_category=user_cat)

    academic_score = float(vector.get("academic_score", 70.0))
    experience_years = float(vector.get("experience_years", 0.0))

    # Fetch verified roadmap milestone completions for this student and career
    completed_stages = set()
    if student_id:
        try:
            from db import get_db_connection
            conn = get_db_connection()
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                SELECT stage_number FROM user_roadmap_progress
                WHERE student_id = %s AND career_id = %s AND is_completed = 1
                """,
                (student_id, selected["id"])
            )
            for r in cursor.fetchall():
                completed_stages.add(int(r["stage_number"]))
            cursor.close()
            conn.close()
        except Exception:
            pass

    target_skills = selected.get("core_skills", [])
    roadmap_stages = selected.get("roadmap_stages", [])
    skills_analysis = []
    assessed_readiness_values = []

    for idx, skill in enumerate(target_skills):
        skill_name = skill["name"]
        skill_name_lower = skill_name.lower().strip()
        category = skill.get("category", "General")
        required_level = float(skill.get("required_level", 85.0))

        # 1. Match to Career Roadmap stage
        matched_stage_num = 1
        matched_stage_title = roadmap_stages[0]["title"] if roadmap_stages else "Foundational Stage"
        matched_stage_project = roadmap_stages[0].get("project", "") if roadmap_stages else ""

        for r_stage in roadmap_stages:
            stage_skills = [s.lower() for s in r_stage.get("skills", [])]
            if any(s_item in skill_name_lower or skill_name_lower in s_item for s_item in stage_skills):
                matched_stage_num = r_stage.get("number", 1)
                matched_stage_title = r_stage.get("title", "")
                matched_stage_project = r_stage.get("project", "")
                break

        # Check evidence sources
        is_stage_completed = matched_stage_num in completed_stages
        mapped_dim = APTITUDE_SKILL_MAPPINGS.get(skill_name_lower)
        is_declared_in_profile = any(
            decl in skill_name_lower or any(word in decl for word in skill_name_lower.split() if len(word) > 3)
            for decl in declared_skills_list
        )

        current_proficiency = None
        is_assessed = False
        evidence_type = "practical_needed"
        evidence_badge = "Portfolio Project Needed"
        evidence_method = "Practical Lab or Portfolio Project Required"
        evidence_detail = "General aptitude test evaluates cognitive reasoning. Build a portfolio project or complete Career Roadmap stage to benchmark."
        feedback = f"Recommended Project: {matched_stage_project or 'Hands-on practical demonstration'}"

        # TIER 1 EVIDENCE: Career Roadmap Stage Completion (Verified hands-on execution)
        if is_stage_completed:
            current_proficiency = 95.0
            is_assessed = True
            gap_percentage_points = 0.0
            readiness_pct = 100.0
            status = "Target Achieved"
            status_code = "achieved"
            priority = "Target Met"
            evidence_type = "roadmap_milestone"
            evidence_badge = f"Roadmap Stage {matched_stage_num} Completed"
            evidence_method = f"Verified via Career Roadmap (Stage {matched_stage_num}: {matched_stage_title})"
            evidence_detail = f"Verified by completing Roadmap Stage {matched_stage_num}. Practical milestone '{matched_stage_project}' validates competency."
            feedback = f"Great work! You completed Roadmap Stage {matched_stage_num} which verifies this practical capability."
            assessed_readiness_values.append(readiness_pct)

        # TIER 2 EVIDENCE: Objective Cognitive & Analytical Aptitude Test
        elif mapped_dim:
            dim_key, default_req, method_label = mapped_dim
            required_level = float(skill.get("required_level", default_req))
            raw_val = float(vector.get(dim_key, 50.0))
            current_proficiency = round(raw_val, 1)
            is_assessed = True
            evidence_type = "aptitude_test"

            gap_percentage_points = max(0.0, round(required_level - current_proficiency, 1))
            readiness_pct = min(100.0, max(0.0, round((current_proficiency / required_level) * 100.0, 1)))
            assessed_readiness_values.append(readiness_pct)

            if gap_percentage_points == 0.0:
                status = "Target Achieved"
                status_code = "achieved"
                priority = "Target Met"
                evidence_badge = "Aptitude Test Verified"
                evidence_method = f"Objective Assessment Vector ({method_label})"
                evidence_detail = f"Objective Assessment ({method_label}) demonstrated strong aptitude, meeting the benchmark for this competency."
                feedback = f"Assessment score on {method_label} meets or exceeds the target benchmark ({int(required_level)}%)."
            else:
                status = "Priority Gap"
                status_code = "priority"
                priority = "High Priority"
                evidence_badge = "Aptitude Gap Identified"
                evidence_method = f"Objective Assessment Vector ({method_label})"
                evidence_detail = f"Assessment Question ({method_label}) highlighted this as a priority focus area. Targeted study and exercises recommended."
                feedback = f"Targeted practice in {method_label} recommended to build strength toward the {int(required_level)}% benchmark."

        # TIER 3 EVIDENCE: Self-Declared Profile Skills with Academic Baseline
        elif is_declared_in_profile:
            academic_bonus = min(15.0, max(0.0, (academic_score - 50.0) * 0.3))
            exp_bonus = min(10.0, experience_years * 2.5)
            estimated_val = 70.0 + academic_bonus + exp_bonus
            current_proficiency = round(min(90.0, estimated_val), 1)
            is_assessed = True
            evidence_type = "profile_declared"
            evidence_badge = "Self-Declared in Profile"
            evidence_method = "Self-Reported Profile Skill + Academic Baseline"

            gap_percentage_points = max(0.0, round(required_level - current_proficiency, 1))
            readiness_pct = min(100.0, max(0.0, round((current_proficiency / required_level) * 100.0, 1)))
            assessed_readiness_values.append(readiness_pct)

            if gap_percentage_points == 0.0:
                status = "Target Achieved"
                status_code = "achieved"
                priority = "Target Met"
                evidence_detail = f"Declared in profile and supported by {user_cat} academic qualification."
                feedback = f"Self-reported in profile skills and supported by {user_cat} academic qualification."
            else:
                status = "Priority Gap"
                status_code = "priority"
                priority = "High Priority"
                evidence_detail = f"Declared in profile; advanced project recommended to reach full {int(required_level)}% target."
                feedback = f"Declared in profile skills. Practical project recommended to master target benchmark."

        # TIER 4: Practical & Specialized Domain Tool (Unassessed in general test)
        else:
            gap_percentage_points = None
            readiness_pct = 0.0
            status = "Practical Verification Required"
            status_code = "not_assessed"
            priority = "Practical Evaluation Required"
            evidence_type = "practical_needed"
            evidence_badge = "Portfolio Project Needed"
            evidence_method = "Practical Lab or Portfolio Project Verification Required"
            evidence_detail = (
                "General aptitude test evaluates cognitive reasoning. Technical execution tools "
                "require hands-on project proof or completing Career Roadmap stages."
            )
            feedback = f"Recommended Project: {matched_stage_project or 'Hands-on practical demonstration'}"

        skills_analysis.append({
            "name": skill_name,
            "skill_name": skill_name,
            "category": category,
            "required_proficiency": required_level,
            "current_proficiency": current_proficiency,
            "gap_percentage_points": gap_percentage_points,
            "gap": gap_percentage_points,
            "readiness_percentage": readiness_pct,
            "percentage": readiness_pct,
            "status": status,
            "status_code": status_code,
            "priority": priority,
            "is_assessed": is_assessed,
            "evidence_type": evidence_type,
            "evidence_badge": evidence_badge,
            "evidence_method": evidence_method,
            "evidence_detail": evidence_detail,
            "feedback": feedback,
            "roadmap_stage_number": matched_stage_num,
            "roadmap_stage_title": matched_stage_title,
            "roadmap_project": matched_stage_project
        })

    # Overall readiness score: average of assessed skills (or None if none assessed yet)
    if assessed_readiness_values:
        overall_readiness = round(sum(assessed_readiness_values) / len(assessed_readiness_values), 1)
    elif selected.get("match_percentage") is not None:
        overall_readiness = round(float(selected.get("match_percentage")), 1)
    else:
        overall_readiness = None

    # Build full list of ALL 20 pathways so student can switch to any career pathway
    all_pathways_list = []
    # Recommended pathways first (ordered by suitability score)
    seen_ids = set()
    for r in all_recs:
        pid = r["id"]
        if pid in ALL_PATHWAYS_DICT and pid not in seen_ids:
            seen_ids.add(pid)
            all_pathways_list.append({
                "id": pid,
                "title": ALL_PATHWAYS_DICT[pid]["title"],
                "category": ALL_PATHWAYS_DICT[pid]["category"],
                "target_user_group": ALL_PATHWAYS_DICT[pid].get("target_user_group", "all"),
                "is_recommended": True,
                "match_percentage": r.get("suitability_score") or r.get("match_percentage")
            })
    # Remaining pathways from the 20-pathway knowledge base
    for pid, p_entry in ALL_PATHWAYS_DICT.items():
        if pid not in seen_ids:
            seen_ids.add(pid)
            all_pathways_list.append({
                "id": pid,
                "title": p_entry["title"],
                "category": p_entry["category"],
                "target_user_group": p_entry.get("target_user_group", "all"),
                "is_recommended": False,
                "match_percentage": None
            })

    # Keep alternative_careers populated with all other 19 pathways for backward compatibility
    alt_careers = [p for p in all_pathways_list if p["id"] != selected["id"]]

    kb_selected = ALL_PATHWAYS_DICT.get(selected["id"], {})
    career_description = (
        kb_selected.get("why_template")
        or selected.get("why_recommended")
        or f"Explore required competencies, skill gaps, and learning milestones for {selected['title']}."
    )
    suggested_projects = [
        {
            "stage": st.get("number", idx + 1),
            "stage_title": st.get("title", ""),
            "project": st.get("project", "")
        }
        for idx, st in enumerate(roadmap_stages)
        if st.get("project")
    ]

    return {
        "selected_career": selected["title"],
        "career_id": selected["id"],
        "category": selected["category"],
        "career_description": career_description,
        "match_percentage": selected.get("match_percentage"),
        "is_recommended_pathway": selected["id"] in rec_by_id,
        "overall_readiness_percentage": overall_readiness,
        "assessed_skills_count": len(assessed_readiness_values),
        "target_achieved_count": len([s for s in skills_analysis if s["status_code"] == "achieved"]),
        "minor_gaps_count": len([s for s in skills_analysis if s["status_code"] == "minor_gap"]),
        "priority_gaps_count": len([s for s in skills_analysis if s["status_code"] == "priority"]),
        "not_assessed_count": len([s for s in skills_analysis if s["status_code"] == "not_assessed"]),
        "total_skills_count": len(skills_analysis),
        "skills_analysis": skills_analysis,
        "recommended_learning": selected.get("learning_resources", []),
        "certifications": selected.get("certifications", []),
        "suggested_projects": suggested_projects,
        "roadmap_stages": roadmap_stages,
        "entry_level_roles": selected.get("entry_level_roles", kb_selected.get("entry_level_roles", [])),
        "actionable_next_step": selected.get("next_educational_step", kb_selected.get("next_step", "Begin foundational coursework.")),
        "all_pathways": all_pathways_list,
        "alternative_careers": alt_careers
    }


def generate_career_roadmap(student_profile, assessment, target_recommendation_id=None, student_id=None):
    """
    Returns sequential, 5-stage milestone-based roadmap for ANY of the 20 target careers.
    Stages:
    1. Foundation
    2. Core Skills
    3. Practical Projects
    4. Advanced Learning
    5. Internship / Placement Preparation
    """
    recs = generate_recommendations(student_profile, assessment)
    all_recs = recs.get("all_recommendations") or []

    selected = _resolve_pathway_entry(
        target_recommendation_id,
        all_recs,
        recs.get("top_recommendation")
    )

    if not selected:
        return {
            "target_career": "Assessment Required",
            "category": "General",
            "stages": [],
            "skill_development": []
        }

    # Fetch skill gap data to provide actual skill levels for the Skill Development Chart
    skill_gap_result = analyze_skill_gap(student_profile, assessment, selected["id"], student_id=student_id)
    skills_analysis = skill_gap_result.get("skills_analysis", [])

    skill_development = []
    for s in skills_analysis:
        req = float(s.get("required_proficiency", 85.0))
        cur = float(s.get("current_proficiency") or 0.0)
        gap = max(0.0, round(req - cur, 1))
        skill_development.append({
            "name": s.get("name"),
            "category": s.get("category", "Core"),
            "current_level": cur,
            "target_level": req,
            "gap": gap,
            "is_assessed": s.get("is_assessed", False),
            "status": s.get("status_code", "not_assessed")
        })

    # Build the standardized 5 stages
    existing_stages = selected.get("roadmap_stages", [])
    core_skills = selected.get("core_skills", [])
    skill_names = [cs["name"] for cs in core_skills]

    s1_skills = [skill_names[0]] if len(skill_names) > 0 else ["Foundational Principles"]
    s2_skills = skill_names[1:3] if len(skill_names) > 2 else (skill_names[1:] if len(skill_names) > 1 else ["Core Practical Tools"])
    s3_skills = [skill_names[2]] if len(skill_names) > 2 else ["Practical Lab Execution"]
    s4_skills = skill_names[3:] if len(skill_names) > 3 else ["Advanced Specialization"]
    s5_skills = ["Technical Problem Solving", "Resume & Portfolio Presentation", "Placement Interviews"]

    five_stages = [
        {
            "number": 1,
            "stage_name": "Foundation",
            "title": existing_stages[0]["title"] if len(existing_stages) > 0 else f"Foundations of {selected['title']}",
            "duration": existing_stages[0].get("duration", "Months 1–3") if len(existing_stages) > 0 else "Months 1–3",
            "learning_objectives": "Master fundamental principles, core terminology, and foundational concepts required for this career pathway.",
            "skills": existing_stages[0].get("skills", s1_skills) if len(existing_stages) > 0 else s1_skills,
            "project": existing_stages[0].get("project", "Complete foundational exercises and an introductory concept review.") if len(existing_stages) > 0 else "Introductory concept project.",
            "description": existing_stages[0].get("description", "Establish solid domain fundamentals.") if len(existing_stages) > 0 else "Establish solid domain fundamentals."
        },
        {
            "number": 2,
            "stage_name": "Core Skills",
            "title": existing_stages[1]["title"] if len(existing_stages) > 1 else f"Core Competencies & Frameworks",
            "duration": existing_stages[1].get("duration", "Months 4–7") if len(existing_stages) > 1 else "Months 4–7",
            "learning_objectives": "Develop hands-on proficiency in industry-standard tools, libraries, workflows, and core methodologies.",
            "skills": existing_stages[1].get("skills", s2_skills) if len(existing_stages) > 1 else s2_skills,
            "project": existing_stages[1].get("project", "Build a structured module application implementing key industry techniques.") if len(existing_stages) > 1 else "Structured core skills project.",
            "description": existing_stages[1].get("description", "Master day-to-day technical tools.") if len(existing_stages) > 1 else "Master day-to-day technical tools."
        },
        {
            "number": 3,
            "stage_name": "Practical Projects",
            "title": f"Applied Hands-on Projects & Lab Practice",
            "duration": "Months 8–11",
            "learning_objectives": "Apply your knowledge by building end-to-end, functional projects that solve authentic real-world problems.",
            "skills": s3_skills + ["Git / Version Control", "Project Documentation"],
            "project": f"Deliver a complete, production-grade milestone project for {selected['title']}.",
            "description": "Bridge theoretical skills with concrete project execution to establish verifiable capability."
        },
        {
            "number": 4,
            "stage_name": "Advanced Skills",
            "title": existing_stages[2]["title"] if len(existing_stages) > 2 else f"Advanced Specialization & System Design",
            "duration": existing_stages[2].get("duration", "Months 12–15") if len(existing_stages) > 2 else "Months 12–15",
            "learning_objectives": "Master advanced topics, architecture, scalability, optimization, and industry compliance.",
            "skills": existing_stages[2].get("skills", s4_skills) if len(existing_stages) > 2 else s4_skills,
            "project": existing_stages[2].get("project", "Design and benchmark an advanced enterprise-grade solution.") if len(existing_stages) > 2 else "Advanced specialized capstone project.",
            "description": existing_stages[2].get("description", "Deepen technical expertise.") if len(existing_stages) > 2 else "Deepen technical expertise."
        },
        {
            "number": 5,
            "stage_name": "Internship / Job Preparation",
            "title": "Internship, Placement & Career Transition",
            "duration": "Months 16–18",
            "learning_objectives": "Complete internship assignments, participate in recruitment drives, and polish professional portfolio.",
            "skills": s5_skills,
            "project": "Publish a live showcase portfolio and complete mock technical & behavioral interviews.",
            "description": "Prepare for real-world employment, campus placements, and professional industry onboarding."
        }
    ]

    return {
        "target_career": selected["title"],
        "career_id": selected["id"],
        "category": selected["category"],
        "education_level": recs.get("education_level", "All Pathways"),
        "stages": five_stages,
        "total_stages": len(five_stages),
        "skill_development": skill_development,
        "learning_resources": selected.get("learning_resources", [])
    }


def compare_careers(career_ids):
    """
    Compares 2 to 3 careers side by side across skills, prerequisites, certifications,
    entry-level roles, and progression pathways.
    """
    if not isinstance(career_ids, list):
        career_ids = [career_ids]

    results = []
    for c_id in career_ids[:3]:
        entry = ALL_PATHWAYS_DICT.get(c_id)
        if entry:
            results.append({
                "id": entry["id"],
                "title": entry["title"],
                "category": entry["category"],
                "target_user_group": entry.get("target_user_group", "all"),
                "prerequisites": entry["prerequisites"],
                "core_skills": [s["name"] for s in entry.get("core_skills", [])],
                "learning_resources": entry.get("learning_resources", []),
                "certifications": entry.get("certifications", []),
                "entry_level_roles": entry.get("entry_level_roles", []),
                "progression_paths": entry.get("progression_paths", []),
                "alternative_careers": entry.get("alternative_careers", []),
                "total_stages": len(entry.get("roadmap_stages", []))
            })

    return results
