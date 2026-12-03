"""
Intelligent Career Guidance System - Adaptive Assessment Question Bank
Supports 5 distinct user groups:
1. School Students (Class 10, Class 12, Stream/Course selection)
2. College Students (Undergraduates, Diploma, Professional degrees)
3. Graduates (Recent grads, first job, competitive exams, further studies)
4. Working Professionals (Career advancement, reskilling, field transition)
5. Career Changers & Adult Users (Work breaks, self-taught, non-traditional)
"""

import json

ASSESSMENT_CATEGORIES = [
    {
        "id": "background",
        "name": "Background & Education",
        "description": "Your current career stage, qualification, and experience"
    },
    {
        "id": "aptitude",
        "name": "Cognitive Aptitude & Problem Solving",
        "description": "Core reasoning, analytical, numerical, and verbal abilities"
    },
    {
        "id": "interests",
        "name": "Domain & Technical Interests",
        "description": "Interest levels across modern technology, business, design, and science"
    },
    {
        "id": "work_preferences",
        "name": "Work Style & Environment",
        "description": "Your preferred working methodology, team dynamics, and learning modes"
    },
    {
        "id": "aspirations",
        "name": "Career Aspirations & Goals",
        "description": "Target outcomes, upskilling willingness, and short-term priorities"
    }
]

# Comprehensive, adaptive question bank
QUESTIONS = [
    # ----------------------------------------------------
    # SECTION 1: BACKGROUND & EDUCATION
    # ----------------------------------------------------
    {
        "id": "user_category",
        "question": "Which category best describes your current status?",
        "category_id": "background",
        "dimension": "user_category",
        "target_groups": ["all"],
        "type": "choice",
        "options": [
            {"value": "school", "label": "School Student (Class 10 or 12)"},
            {"value": "college", "label": "College / Diploma Student (Undergraduate / Polytechnic)"},
            {"value": "graduate", "label": "Recent Graduate (Seeking first job or further studies)"},
            {"value": "professional", "label": "Working Professional (Seeking growth or job change)"},
            {"value": "career_changer", "label": "Career Changer / Adult Learner (Transition or return to work)"}
        ]
    },
    {
        "id": "academic_stage",
        "question": "What is your highest or currently pursued qualification?",
        "category_id": "background",
        "dimension": "academic_stage",
        "target_groups": ["all"],
        "type": "choice",
        "options": [
            {"value": "10th", "label": "Class 10 (Secondary School)"},
            {"value": "12th_science", "label": "Class 12 - Science (PCM / PCB / PCMB)"},
            {"value": "12th_commerce", "label": "Class 12 - Commerce"},
            {"value": "12th_arts", "label": "Class 12 - Arts / Humanities"},
            {"value": "diploma", "label": "Polytechnic / Technical Diploma"},
            {"value": "undergrad_tech", "label": "Bachelor's Degree in Engineering / Technology (B.Tech / BE / BCA / B.Sc CS)"},
            {"value": "undergrad_nontech", "label": "Bachelor's Degree in Commerce / Arts / Science (B.Com / BBA / BA / B.Sc)"},
            {"value": "postgraduate", "label": "Master's Degree (MCA / MBA / M.Tech / M.Sc / MA)"},
            {"value": "vocational_self", "label": "Vocational / Self-Taught / Non-Traditional Background"}
        ]
    },
    {
        "id": "academic_performance_band",
        "question": "What is your approximate academic percentage or CGPA equivalent?",
        "category_id": "background",
        "dimension": "academic_performance",
        "target_groups": ["all"],
        "type": "choice",
        "options": [
            {"value": "85_plus", "label": "85% and above (or CGPA 8.5+)", "score": 95},
            {"value": "75_84", "label": "75% to 84% (or CGPA 7.5 to 8.4)", "score": 80},
            {"value": "60_74", "label": "60% to 74% (or CGPA 6.0 to 7.4)", "score": 67},
            {"value": "50_59", "label": "50% to 59% (or CGPA 5.0 to 5.9)", "score": 55},
            {"value": "below_50", "label": "Below 50% / Pass Class", "score": 45},
            {"value": "not_applicable", "label": "Not Applicable / Work Experience More Relevant", "score": 70}
        ]
    },
    {
        "id": "work_experience_band",
        "question": "How many years of professional or relevant work experience do you have?",
        "category_id": "background",
        "dimension": "experience_years",
        "target_groups": ["all"],
        "type": "choice",
        "options": [
            {"value": "0", "label": "None / Fresher", "score": 0},
            {"value": "1_2", "label": "1 to 2 Years (Early Career)", "score": 1.5},
            {"value": "3_5", "label": "3 to 5 Years (Mid-Level)", "score": 4.0},
            {"value": "5_plus", "label": "5+ Years (Senior / Experienced)", "score": 7.0},
            {"value": "not_applicable", "label": "Not Applicable", "score": 0}
        ]
    },
    {
        "id": "primary_subject_strength",
        "question": "Which subject or discipline do you feel strongest in?",
        "category_id": "background",
        "dimension": "subject_strength",
        "target_groups": ["all"],
        "type": "choice",
        "options": [
            {"value": "computer", "label": "Computer Science, Coding, IT"},
            {"value": "mathematics", "label": "Mathematics, Statistics & Logic"},
            {"value": "science", "label": "Physical & Natural Sciences"},
            {"value": "commerce", "label": "Commerce, Accounts & Economics"},
            {"value": "business", "label": "Business Management & Operations"},
            {"value": "design", "label": "Design, UI/UX & Creative Arts"},
            {"value": "languages", "label": "Languages, Writing & Communication"},
            {"value": "practical", "label": "Practical, Hands-on Technical Work"},
            {"value": "not_sure", "label": "Exploring / Not Sure"}
        ]
    },

    # ----------------------------------------------------
    # SECTION 2: COGNITIVE APTITUDE & PROBLEM SOLVING
    # ----------------------------------------------------
    {
        "id": "aptitude_logical",
        "question": "If all roses are flowers and some flowers fade quickly, can we conclude with certainty that all roses fade quickly?",
        "category_id": "aptitude",
        "dimension": "logical_reasoning",
        "target_groups": ["all"],
        "type": "objective",
        "options": [
            {"value": "A", "label": "Yes, all roses fade quickly", "score": 0},
            {"value": "B", "label": "No, the information is insufficient", "score": 100},
            {"value": "C", "label": "Only red roses fade quickly", "score": 0},
            {"value": "D", "label": "Not sure / Skip", "score": 50}
        ]
    },
    {
        "id": "aptitude_numerical",
        "question": "If 5 units of a resource cost ₹250, how much will 8 units cost at the same rate?",
        "category_id": "aptitude",
        "dimension": "numerical_reasoning",
        "target_groups": ["all"],
        "type": "objective",
        "options": [
            {"value": "A", "label": "₹350", "score": 0},
            {"value": "B", "label": "₹400", "score": 100},
            {"value": "C", "label": "₹450", "score": 0},
            {"value": "D", "label": "Not sure / Skip", "score": 50}
        ]
    },
    {
        "id": "aptitude_pattern",
        "question": "What number comes next in the sequence: 2, 4, 8, 16, ___?",
        "category_id": "aptitude",
        "dimension": "pattern_recognition",
        "target_groups": ["all"],
        "type": "objective",
        "options": [
            {"value": "A", "label": "24", "score": 0},
            {"value": "B", "label": "32", "score": 100},
            {"value": "C", "label": "30", "score": 0},
            {"value": "D", "label": "Not sure / Skip", "score": 50}
        ]
    },
    {
        "id": "aptitude_problem_solving",
        "question": "A production deliverable has an impending deadline, but a key component encounters a roadblock. What is the most effective approach?",
        "category_id": "aptitude",
        "dimension": "problem_solving",
        "target_groups": ["all"],
        "type": "objective",
        "options": [
            {"value": "A", "label": "Postpone the whole release without notifying stakeholders", "score": 0},
            {"value": "B", "label": "Isolate the roadblock, prioritize critical path items, and communicate a mitigation plan", "score": 100},
            {"value": "C", "label": "Ignore the bottleneck and ship untested changes", "score": 0},
            {"value": "D", "label": "Not sure / Skip", "score": 50}
        ]
    },
    {
        "id": "aptitude_verbal",
        "question": "Which word is closest in meaning to 'precise'?",
        "category_id": "aptitude",
        "dimension": "verbal_comprehension",
        "target_groups": ["all"],
        "type": "objective",
        "options": [
            {"value": "A", "label": "Accurate / Exact", "score": 100},
            {"value": "B", "label": "Ambiguous", "score": 0},
            {"value": "C", "label": "Delayed", "score": 0},
            {"value": "D", "label": "Not sure / Skip", "score": 50}
        ]
    },
    {
        "id": "aptitude_data",
        "question": "In a cohort of 80 participants, 25% are enrolled in an advanced track. How many participants are in the regular track?",
        "category_id": "aptitude",
        "dimension": "data_interpretation",
        "target_groups": ["all"],
        "type": "objective",
        "options": [
            {"value": "A", "label": "20", "score": 0},
            {"value": "B", "label": "60", "score": 100},
            {"value": "C", "label": "65", "score": 0},
            {"value": "D", "label": "Not sure / Skip", "score": 50}
        ]
    },
    {
        "id": "aptitude_analytical",
        "question": "If throughput increased from 100 tasks/hr to 130 tasks/hr, what was the percentage improvement?",
        "category_id": "aptitude",
        "dimension": "analytical_thinking",
        "target_groups": ["all"],
        "type": "objective",
        "options": [
            {"value": "A", "label": "15%", "score": 0},
            {"value": "B", "label": "30%", "score": 100},
            {"value": "C", "label": "35%", "score": 0},
            {"value": "D", "label": "Not sure / Skip", "score": 50}
        ]
    },

    # ----------------------------------------------------
    # SECTION 3: DOMAIN & TECHNICAL INTERESTS
    # ----------------------------------------------------
    {
        "id": "interest_technology",
        "question": "How interested are you in software programming, cloud systems, and computer engineering?",
        "category_id": "interests",
        "dimension": "interest_tech",
        "target_groups": ["all"],
        "type": "rating",
        "options": [
            {"value": "100", "label": "Very Interested (Enthusiastic builder/learner)", "score": 100},
            {"value": "75", "label": "Interested (Enjoy technology topics)", "score": 75},
            {"value": "50", "label": "Moderate / Neutral", "score": 50},
            {"value": "20", "label": "Low / Prefer other fields", "score": 20}
        ]
    },
    {
        "id": "interest_data_math",
        "question": "How interested are you in data science, artificial intelligence, and statistics?",
        "category_id": "interests",
        "dimension": "interest_data",
        "target_groups": ["all"],
        "type": "rating",
        "options": [
            {"value": "100", "label": "Very Interested (Love data insights & modeling)", "score": 100},
            {"value": "75", "label": "Interested (Curious about AI/Analytics)", "score": 75},
            {"value": "50", "label": "Moderate / Neutral", "score": 50},
            {"value": "20", "label": "Low / Prefer other fields", "score": 20}
        ]
    },
    {
        "id": "interest_business",
        "question": "How interested are you in business strategy, project management, and finance?",
        "category_id": "interests",
        "dimension": "interest_business",
        "target_groups": ["all"],
        "type": "rating",
        "options": [
            {"value": "100", "label": "Very Interested (Drawn to leadership & commerce)", "score": 100},
            {"value": "75", "label": "Interested (Like organizational planning)", "score": 75},
            {"value": "50", "label": "Moderate / Neutral", "score": 50},
            {"value": "20", "label": "Low / Prefer other fields", "score": 20}
        ]
    },
    {
        "id": "interest_design",
        "question": "How interested are you in UI/UX design, visual aesthetics, and creative user workflows?",
        "category_id": "interests",
        "dimension": "interest_design",
        "target_groups": ["all"],
        "type": "rating",
        "options": [
            {"value": "100", "label": "Very Interested (Creative design mindset)", "score": 100},
            {"value": "75", "label": "Interested (Appreciate good design)", "score": 75},
            {"value": "50", "label": "Moderate / Neutral", "score": 50},
            {"value": "20", "label": "Low / Prefer other fields", "score": 20}
        ]
    },
    {
        "id": "interest_healthcare",
        "question": "How interested are you in healthcare, biological sciences, and health informatics?",
        "category_id": "interests",
        "dimension": "interest_healthcare",
        "target_groups": ["all"],
        "type": "rating",
        "options": [
            {"value": "100", "label": "Very Interested", "score": 100},
            {"value": "75", "label": "Interested", "score": 75},
            {"value": "50", "label": "Moderate / Neutral", "score": 50},
            {"value": "20", "label": "Low Interest", "score": 20}
        ]
    },
    {
        "id": "interest_law_society",
        "question": "How interested are you in legal frameworks, regulatory compliance, and public policy?",
        "category_id": "interests",
        "dimension": "interest_law",
        "target_groups": ["all"],
        "type": "rating",
        "options": [
            {"value": "100", "label": "Very Interested", "score": 100},
            {"value": "75", "label": "Interested", "score": 75},
            {"value": "50", "label": "Moderate / Neutral", "score": 50},
            {"value": "20", "label": "Low Interest", "score": 20}
        ]
    },
    {
        "id": "interest_vocational",
        "question": "How interested are you in practical, applied, or hands-on equipment/technical work?",
        "category_id": "interests",
        "dimension": "interest_vocational",
        "target_groups": ["all"],
        "type": "rating",
        "options": [
            {"value": "100", "label": "Very Interested (Hands-on preference)", "score": 100},
            {"value": "75", "label": "Interested (Good with tools & setups)", "score": 75},
            {"value": "50", "label": "Moderate / Neutral", "score": 50},
            {"value": "20", "label": "Low Interest", "score": 20}
        ]
    },

    # ----------------------------------------------------
    # SECTION 4: WORK STYLE & PREFERENCES
    # ----------------------------------------------------
    {
        "id": "work_practical_vs_theory",
        "question": "What is your preferred mode of learning and execution?",
        "category_id": "work_preferences",
        "dimension": "pref_practical",
        "target_groups": ["all"],
        "type": "rating",
        "options": [
            {"value": "100", "label": "Mostly practical, project-based, hands-on", "score": 100},
            {"value": "75", "label": "Balanced mix of theory and real-world application", "score": 75},
            {"value": "50", "label": "Conceptual and analytical research", "score": 50},
            {"value": "20", "label": "Not sure / Flexible", "score": 50}
        ]
    },
    {
        "id": "work_team_preference",
        "question": "Which collaboration environment suits you best?",
        "category_id": "work_preferences",
        "dimension": "pref_teamwork",
        "target_groups": ["all"],
        "type": "rating",
        "options": [
            {"value": "100", "label": "Highly collaborative cross-functional team", "score": 100},
            {"value": "75", "label": "Small squad with independent tasks", "score": 75},
            {"value": "50", "label": "Mostly independent contributor with periodic check-ins", "score": 50},
            {"value": "20", "label": "Not sure / Adaptable", "score": 50}
        ]
    },
    {
        "id": "work_leadership_interest",
        "question": "Which role orientation sounds most appealing?",
        "category_id": "work_preferences",
        "dimension": "pref_leadership",
        "target_groups": ["all"],
        "type": "rating",
        "options": [
            {"value": "100", "label": "Leading initiatives, mentoring, and driving strategy", "score": 100},
            {"value": "75", "label": "Technical leadership or domain coordination", "score": 75},
            {"value": "50", "label": "Deep technical/functional specialist", "score": 50},
            {"value": "20", "label": "Not sure / Open", "score": 50}
        ]
    },
    {
        "id": "work_independent_preference",
        "question": "When tackling difficult problems or complex projects, what is your preferred working style?",
        "category_id": "work_preferences",
        "dimension": "pref_independent",
        "target_groups": ["all"],
        "type": "rating",
        "options": [
            {"value": "100", "label": "Deep independent focus with full ownership and autonomy", "score": 100},
            {"value": "75", "label": "Autonomous execution with periodic milestone check-ins", "score": 75},
            {"value": "50", "label": "Balanced between independent focus and group collaboration", "score": 50},
            {"value": "20", "label": "Prefer continuous group consensus and structured guidance", "score": 20}
        ]
    },

    # ----------------------------------------------------
    # SECTION 5: CAREER ASPIRATIONS & GOALS
    # ----------------------------------------------------
    {
        "id": "career_priority_goal",
        "question": "What is your primary goal from this career guidance platform?",
        "category_id": "aspirations",
        "dimension": "career_goal_type",
        "target_groups": ["all"],
        "type": "choice",
        "options": [
            {"value": "stream_choice", "label": "Choose the right academic stream or undergraduate course"},
            {"value": "first_job", "label": "Identify in-demand entry-level roles matching my profile"},
            {"value": "career_growth", "label": "Advance in my current field with high-value skills"},
            {"value": "career_switch", "label": "Transition smoothly into a higher-growth tech/business field"},
            {"value": "higher_studies", "label": "Prepare for postgraduate studies or competitive exams"},
            {"value": "flexible_pathway", "label": "Explore self-paced or non-traditional portfolio pathways"}
        ]
    },
    {
        "id": "upskilling_willingness",
        "question": "Are you willing to pursue specialized certifications or hands-on projects (3 to 6 months)?",
        "category_id": "aspirations",
        "dimension": "upskilling_readiness",
        "target_groups": ["all"],
        "type": "rating",
        "options": [
            {"value": "100", "label": "Yes, highly committed to self-learning and building projects", "score": 100},
            {"value": "75", "label": "Yes, if guided with structured milestones", "score": 75},
            {"value": "50", "label": "Moderate, have limited hours per week", "score": 50},
            {"value": "25", "label": "Prefer immediate job without further coursework", "score": 25}
        ]
    }
]


def get_assessment_questions(user_group="all"):
    """
    Returns questions filtered by user group or all questions.
    Valid user_group values: 'all', 'school', 'college', 'graduate', 'professional', 'career_changer'.
    """
    normalized_group = (user_group or "all").lower().strip()
    if normalized_group == "all":
        return QUESTIONS

    filtered = []
    for q in QUESTIONS:
        groups = q.get("target_groups", ["all"])
        if "all" in groups or normalized_group in groups:
            filtered.append(q)
    return filtered


def calculate_assessment_vector(answers, user_category=None):
    """
    Converts assessment answers into numerical feature vector for the ML model.
    Guarantees consistent mapping, handles N/A and missing values without penalizing.
    """
    answers = answers if isinstance(answers, dict) else {}

    # Detect user category
    category = user_category or answers.get("user_category") or "school"
    category = str(category).lower().strip()

    # Dimension mapping from questions to model features
    dimension_mapping = {
        "logical_reasoning": "aptitude_logical",
        "numerical_reasoning": "aptitude_numerical",
        "pattern_recognition": "aptitude_pattern",
        "problem_solving": "aptitude_problem_solving",
        "verbal_comprehension": "aptitude_verbal",
        "data_interpretation": "aptitude_data",
        "analytical_thinking": "aptitude_analytical",
        "interest_tech": "interest_tech",
        "interest_data": "interest_data",
        "interest_business": "interest_business",
        "interest_design": "interest_design",
        "interest_healthcare": "interest_healthcare",
        "interest_law": "interest_law",
        "interest_vocational": "interest_vocational",
        "pref_practical": "pref_practical",
        "pref_teamwork": "pref_teamwork",
        "pref_leadership": "pref_leadership",
        "pref_independent": "pref_independent",
        "upskilling_readiness": "upskilling_readiness"
    }

    # Baseline scores (50.0 is neutral)
    dimension_scores = {
        "aptitude_logical": 50.0,
        "aptitude_numerical": 50.0,
        "aptitude_pattern": 50.0,
        "aptitude_problem_solving": 50.0,
        "aptitude_verbal": 50.0,
        "aptitude_data": 50.0,
        "aptitude_analytical": 50.0,
        "interest_tech": 50.0,
        "interest_data": 50.0,
        "interest_business": 50.0,
        "interest_design": 50.0,
        "interest_healthcare": 50.0,
        "interest_law": 50.0,
        "interest_vocational": 50.0,
        "pref_practical": 50.0,
        "pref_teamwork": 50.0,
        "pref_leadership": 50.0,
        "pref_independent": 50.0,
        "academic_score": 70.0,
        "education_stage": "12th",
        "user_category": category,
        "experience_years": 0.0,
        "upskilling_readiness": 70.0,
        "is_10th": 0
    }

    # Track collected objective and rating scores
    collected_scores = {}

    for question in QUESTIONS:
        q_id = question["id"]
        answer = answers.get(q_id)

        if answer is None or answer == "":
            continue

        # Handle user category
        if q_id == "user_category":
            dimension_scores["user_category"] = str(answer).lower()
            continue

        # Handle academic stage
        if q_id == "academic_stage":
            stage_str = str(answer).strip().lower()
            if stage_str.startswith("10") or stage_str == "10th":
                dimension_scores["education_stage"] = "10th"
                dimension_scores["is_10th"] = 1
            elif "12" in stage_str:
                dimension_scores["education_stage"] = "12th"
                dimension_scores["is_10th"] = 0
            elif "diploma" in stage_str:
                dimension_scores["education_stage"] = "diploma"
                dimension_scores["is_10th"] = 0
            elif "undergrad" in stage_str or "college" in stage_str:
                dimension_scores["education_stage"] = "college"
                dimension_scores["is_10th"] = 0
            elif "postgraduate" in stage_str or "graduate" in stage_str:
                dimension_scores["education_stage"] = "graduate"
                dimension_scores["is_10th"] = 0
            else:
                dimension_scores["education_stage"] = stage_str
                dimension_scores["is_10th"] = 0
            continue

        # Handle academic performance band
        if q_id == "academic_performance_band":
            if answer == "not_applicable":
                dimension_scores["academic_score"] = 70.0
            else:
                for opt in question.get("options", []):
                    if str(opt.get("value")) == str(answer):
                        dimension_scores["academic_score"] = float(opt.get("score", 70.0))
                        break
            continue

        # Handle work experience band
        if q_id == "work_experience_band":
            for opt in question.get("options", []):
                if str(opt.get("value")) == str(answer):
                    dimension_scores["experience_years"] = float(opt.get("score", 0.0))
                    break
            continue

        # Map dimension to model feature
        dim = question.get("dimension")
        feature = dimension_mapping.get(dim)

        if not feature:
            continue

        # Score extraction
        q_type = question.get("type")
        for opt in question.get("options", []):
            if str(opt.get("value")) == str(answer) or str(opt.get("label")) == str(answer):
                score_val = float(opt.get("score", 50.0))
                collected_scores.setdefault(feature, []).append(score_val)
                break

    # Average collected scores per feature
    for feat, scores in collected_scores.items():
        if scores:
            dimension_scores[feat] = round(sum(scores) / len(scores), 1)

    # Compute Overall Aptitude Index
    aptitude_features = [
        "aptitude_logical",
        "aptitude_numerical",
        "aptitude_pattern",
        "aptitude_problem_solving",
        "aptitude_verbal",
        "aptitude_data",
        "aptitude_analytical"
    ]
    dimension_scores["overall_aptitude_index"] = round(
        sum(dimension_scores[name] for name in aptitude_features) / len(aptitude_features),
        1
    )

    return dimension_scores
