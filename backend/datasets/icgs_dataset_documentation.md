# Intelligent Career Guidance System (ICGS) - Dataset Documentation & Provenance

## 1. Executive Summary & Purpose
This document provides complete technical, methodological, and ethical documentation for datasets utilized by the **Intelligent Career Guidance System (ICGS)** for the MCA Major Project.

The primary objective of ICGS is to recommend suitable career pathways based on:
1. **Cognitive Aptitude & Reasoning** (Logical, Numerical, Pattern, Problem-Solving, Verbal, Data, Analytical)
2. **Domain & Technical Interests** (Technology, Data, Business, Design, Healthcare, Law, Vocational)
3. **Work Styles & Collaboration Preferences** (Practical/Hands-on, Teamwork, Leadership, Independent Execution)
4. **Academic Background & Readiness** (Academic Score, Education Stage, Work Experience, Upskilling Readiness)

---

## 2. Dataset Files in the Repository

| File Path | Nature / Provenance | Rows | Columns | Classes | Primary Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `backend/datasets/icgs_synthetic_demo.csv` | **Synthetic Domain Benchmark** (Calibrated distributions based on career archetypes) | 2,400 | 20 (19 features + `target_pathway`) | 20 | Baseline architecture validation, automated testing, demonstration |
| `backend/datasets/icgs_real_world_training.csv` | **Real-World Empirical Collection Template** | Schema defined | 20 | 20 | Target repository for consented student survey data |
| `backend/datasets/icgs_real_world_validation.csv` | **Real-World Holdout Validation Template** | Schema defined | 20 | 20 | Independent gold-standard test set for final MCA viva reporting |

---

## 3. Strict Separation of Synthetic and Real-World Data

> **Academic Integrity Notice:**  
> Synthetic datasets are generated from statistical distributions (Gaussian archetype profiles) to evaluate pipeline mechanics, class boundaries, and feature interactions.  
> Under no circumstances is synthetic test accuracy presented as empirical real-world validation of student career outcomes.

- **Synthetic Data Tagging:** All synthetic model runs record `dataset_source: "Calibrated Domain Dataset (icgs_synthetic_demo.csv)"` and include an explicit disclaimer in the model metadata.
- **Real-World Data Protocol:** Only datasets containing anonymized responses from enrolled students with verified ground-truth labels (career counselor assessment, graduation outcome, or verified major enrollment) may be tagged with `dataset_source: "Real-World Student Survey"`.

---

## 4. Feature Architecture & Specification

The model consumes **19 Core Features** (continuous numerical scale normalized from assessment questionnaire responses):

| Feature Name | Type | Value Range | Meaning & Measurement |
| :--- | :--- | :--- | :--- |
| `aptitude_logical` | Numerical | 0.0 - 100.0 | Deductive and propositional logic (Objective Syllogism) |
| `aptitude_numerical` | Numerical | 0.0 - 100.0 | Quantitative arithmetic, proportions, and cost ratios (Objective) |
| `aptitude_pattern` | Numerical | 0.0 - 100.0 | Sequence identification, spatial/numeric pattern recognition (Objective) |
| `aptitude_problem_solving` | Numerical | 0.0 - 100.0 | Systematic root-cause triage, error mitigation, risk analysis (Objective) |
| `aptitude_verbal` | Numerical | 0.0 - 100.0 | Vocabulary comprehension, semantic precision, communication (Objective) |
| `aptitude_data` | Numerical | 0.0 - 100.0 | Tabular interpretation, percentages, cohort ratio evaluation (Objective) |
| `aptitude_analytical` | Numerical | 0.0 - 100.0 | System throughput, metrics comparison, analytical growth calculation (Objective) |
| `interest_tech` | Numerical | 0.0 - 100.0 | Self-rated interest in software development, cloud systems, and computing |
| `interest_data` | Numerical | 0.0 - 100.0 | Self-rated interest in statistics, AI/ML, data pipelines, and analytics |
| `interest_business` | Numerical | 0.0 - 100.0 | Self-rated interest in commerce, product management, finance, marketing |
| `interest_design` | Numerical | 0.0 - 100.0 | Self-rated interest in UI/UX design, visual creative arts, prototyping |
| `interest_healthcare` | Numerical | 0.0 - 100.0 | Self-rated interest in biological sciences, medicine, health informatics |
| `interest_law` | Numerical | 0.0 - 100.0 | Self-rated interest in legal reasoning, compliance, public administration |
| `interest_vocational` | Numerical | 0.0 - 100.0 | Self-rated interest in applied mechanical/hardware technical trades |
| `pref_practical` | Numerical | 0.0 - 100.0 | Preference for hands-on building vs abstract academic theory |
| `pref_teamwork` | Numerical | 0.0 - 100.0 | Preference for collaborative group execution vs solo tasks |
| `pref_leadership` | Numerical | 0.0 - 100.0 | Preference for leadership, mentoring, coordination, and ownership |
| `academic_score` | Numerical | 35.0 - 100.0 | Historical academic performance (aggregate percentage / converted CGPA) |
| `is_10th` | Binary (0 or 1) | 0 or 1 | 1 if student is currently completing Class 10 (Secondary); 0 otherwise |

---

## 5. Target Career Pathway Classes (20 Classes)

| Pathway ID | Target User Group | Description |
| :--- | :--- | :--- |
| `puc-science` | School (Post-10th) | Pre-University / Class 11-12 Science (PCMC / PCMB) |
| `puc-commerce` | School (Post-10th) | Pre-University / Class 11-12 Commerce & Economics |
| `puc-arts` | School (Post-10th) | Pre-University / Class 11-12 Humanities, History, Psychology |
| `diploma-engineering` | School (Post-10th) | 3-Year Polytechnic Technical Diploma (Mechanical, Electrical, CS) |
| `iti-vocational` | School (Post-10th) | Industrial Training Institute Applied Technical Trades |
| `cs-software-engineering` | College / Undergrad | Bachelor's in CS / IT / Software Development |
| `data-science-ai` | College / Undergrad | Specialization in Data Science, Machine Learning & Statistics |
| `commerce-management` | College / Undergrad | B.Com / BBA / Business Administration & Marketing |
| `digital-design-uiux` | College / Undergrad | Human-Computer Interaction, UI/UX, Graphic & Product Design |
| `healthcare-allied-sciences`| College / Undergrad | Pharmacy, Nursing, Allied Health, Health Informatics |
| `law-legal-studies` | College / Undergrad | Integrated Law (BA LLB / BBA LLB) & Legal Studies |
| `cloud-devops` | Graduates / Entry Tech| CI/CD, Containerization, Infrastructure as Code, Cloud Ops |
| `cybersecurity` | Graduates / Entry Tech| Information Security, Penetration Testing, SOC Analysis |
| `finance-banking` | Graduates / Entry Tech| Financial Modeling, Investment Analysis, Banking Operations |
| `business-intelligence-analyst`| Graduates / Entry Tech| SQL, PowerBI, Tableau, Business KPI Analytics |
| `fullstack-web-dev` | Professionals / Changers| Modern Web Engineering (React, Node, Python, Cloud) |
| `ai-ml-specialist` | Professionals / Changers| Production AI/ML Engineering, Deep Learning, MLOps |
| `cloud-architect` | Professionals / Changers| Enterprise Cloud Solutions Architecture (AWS/Azure/GCP) |
| `product-management` | Professionals / Changers| Product Strategy, Roadmapping, Agile Leadership |
| `digital-marketing-specialist`| Professionals / Changers| Growth Marketing, SEO/SEM, Marketing Analytics |

---

## 6. Real-World Student Data Collection Protocol & Ethical Guidelines

When collecting genuine student responses for the final major project evaluation:

1. **Informed Consent:** Every participant must be informed that responses are collected strictly for academic research and career guidance model evaluation.
2. **Anonymization & Privacy:** No personally identifiable information (Student Name, Email, Phone, IP Address) is stored in the training CSV. Each record is assigned an anonymous token or row index.
3. **Ground-Truth Labeling:**
   - For enrolled students: Ground truth is verified by their declared major or counselor consultation outcome.
   - For graduates/professionals: Ground truth is their verified employment or domain track.
4. **Validation Integrity:** At least 20% of genuine responses must be isolated as an independent holdout test set before model training. Cross-validation (Stratified 5-Fold) must be reported with standard deviations.

