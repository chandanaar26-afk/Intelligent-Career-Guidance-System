# Intelligent Career Guidance System (ICGS) — Complete Technical Project Analysis

**Project Location:** `C:\Intelligent-Career-Guidance-System`  
**Document Purpose:** Verified, source-code-grounded technical reference for preparing an MCA Final-Year Project Report (~40–45 pages).  
**Extraction Date:** December 2026  
**Verification Standard:** Every file path, route, database column, ML hyperparameter, dataset metric, and feature status in this document was extracted directly from the existing codebase, live MySQL database (`career_guidance`), and serialized model artifact (`backend/models/career_ml_model.joblib`). No metrics, endpoints, or features were fabricated.

---

## Table of Contents

1. [Project Overview and Objectives](#1-project-overview-and-objectives)
2. [Complete Frontend Architecture and Technologies](#2-complete-frontend-architecture-and-technologies)
3. [Complete Backend Architecture and Technologies](#3-complete-backend-architecture-and-technologies)
4. [Implemented Frontend Pages and Components](#4-implemented-frontend-pages-and-components)
5. [Flask API Endpoints, HTTP Methods and Functionality](#5-flask-api-endpoints-http-methods-and-functionality)
6. [Actual MySQL Database Schema, Tables, Columns and Relationships](#6-actual-mysql-database-schema-tables-columns-and-relationships)
7. [Authentication and Authorization Implementation](#7-authentication-and-authorization-implementation)
8. [Assessment Module, Questions, Categories and Feature Mapping](#8-assessment-module-questions-categories-and-feature-mapping)
9. [ML Model Architecture, Training Process and Prediction Workflow](#9-ml-model-architecture-training-process-and-prediction-workflow)
10. [Actual Model Feature Names and Career Classes](#10-actual-model-feature-names-and-career-classes)
11. [Dataset Details, Dataset Source and Evaluation Methodology](#11-dataset-details-dataset-source-and-evaluation-methodology)
12. [Actual Accuracy, Precision, Recall and F1-Score (With Evidence)](#12-actual-accuracy-precision-recall-and-f1-score-with-evidence)
13. [Career Recommendation Implementation](#13-career-recommendation-implementation)
14. [Career Comparison Implementation](#14-career-comparison-implementation)
15. [Skill-Gap Analysis Methodology and Implementation](#15-skill-gap-analysis-methodology-and-implementation)
16. [Career Roadmap Generation and Progress Tracking](#16-career-roadmap-generation-and-progress-tracking)
17. [Admin Dashboard and Administrative Functionalities](#17-admin-dashboard-and-administrative-functionalities)
18. [System Architecture, Data-Flow Descriptions and Diagrams](#18-system-architecture-data-flow-descriptions-and-diagrams)
19. [Error Handling, Validation and Security Implementation](#19-error-handling-validation-and-security-implementation)
20. [Actual Testing Performed and Observed Results](#20-actual-testing-performed-and-observed-results)
21. [Deployment Architecture and Outstanding Deployment Requirements](#21-deployment-architecture-and-outstanding-deployment-requirements)
22. [Feature Implementation Status Matrix (Implemented vs. Partially Implemented vs. Proposed)](#22-feature-implementation-status-matrix)
23. [Application Screenshots Index](#23-application-screenshots-index)

---

## 1. Project Overview and Objectives

### 1.1 Overview
The **Intelligent Career Guidance System (ICGS)**, branded in the UI as **CareerGuide**, is a full-stack web application designed to guide students and professionals across five educational and career stages:
1. School Students (Class 10 / 12)
2. College / Undergraduate Students
3. Recent Graduates
4. Working Professionals
5. Career Changers / Adult Learners

The system replaces generic static career advice with a structured, data-driven pipeline:
- Collects student academic background, skills, and interests via a profile module.
- Administers a 25-question adaptive competency, interest, and work-style assessment.
- Transforms assessment answers into a standardized **22-dimensional numerical feature vector**.
- Evaluates the vector through a trained **Scikit-Learn Random Forest pipeline** (`StandardScaler` + `RandomForestClassifier`) across **20 career pathway classes**.
- Explains career recommendations using top assessment driver dimensions.
- Performs a **4-tier evidence-based Skill Gap Analysis** across career pathways without fabricating scores for unassessed practical tools.
- Generates a **5-stage interactive Career Roadmap** with persistent MySQL progress tracking and downloadable **ReportLab PDF Career Guidance Reports**.
- Provides a role-protected **Admin Console** with live SVG pie-chart analytics, date-filtered student registration lookup, user management, and ML model performance monitoring.

### 1.2 Objectives
1. Provide a unified, responsive web portal for career discovery across 20 educational and professional pathways.
2. Quantify cognitive aptitude, domain interests, work preferences, and academic readiness into a consistent 22-feature machine learning input vector.
3. Deliver transparent, explainable multi-class career recommendations rather than opaque labels.
4. Connect career recommendations directly to evidence-based skill gap benchmarking and persistent 5-stage milestone roadmaps.
5. Enable administrators to monitor system usage, filter registrations and model activities by calendar date, manage users, and audit ML model versions.
6. Maintain strict role-based access control (RBAC) separating unauthenticated visitors, authenticated students, and system administrators.

---

## 2. Complete Frontend Architecture and Technologies

### 2.1 Technology Stack (`frontend/package.json`)
| Package | Version | Role |
| :--- | :--- | :--- |
| `react` | `^19.2.8` | Component-based UI framework (functional components + hooks) |
| `react-dom` | `^19.2.8` | DOM rendering engine |
| `react-router-dom` | `^7.18.4` | Client-side routing (`BrowserRouter`, `Routes`, `Route`, `useNavigate`, `useSearchParams`) |
| `bootstrap` | `^5.3.8` | Responsive 12-column grid, cards, forms, modals, alerts, badges |
| `vite` | `^8.3.0` | Fast ES-module dev server and production bundler |
| `@vitejs/plugin-react` | `^6.1.1` | React JSX transform & Fast Refresh plugin |
| `oxlint` | `^1.81.0` | Fast static JavaScript/JSX linter |

### 2.2 Architectural Patterns
- **Single-Page Application (SPA):** Entry point `frontend/src/main.jsx` mounts `<App />` inside `#root` and imports Bootstrap CSS.
- **Role-Aware Shell Layouts:**
  - Public pages use `Navbar.jsx` (top navigation bar; on `/` displays only the `CareerGuide` brand and a single role-aware `Dashboard` button).
  - Authenticated student pages use `DashboardLayout.jsx` wrapping `Sidebar.jsx` (fixed 380px dark-navy left sidebar on desktop, collapsible drawer on mobile) + main content container.
  - Admin pages use `AdminLayout.jsx` wrapping `AdminSidebar.jsx` + admin workspace container.
- **Route Guards:**
  - `ProtectedRoute.jsx` checks `localStorage.getItem("token")`; redirects unauthenticated requests to `/student-login`.
  - `AdminRoute.jsx` checks both JWT token presence and `student.role === "admin"`; redirects unauthorized users to `/dashboard` or `/student-login`.
- **State & Persistence:** Local component state (`useState`, `useEffect`, `useMemo`, `useCallback`) combined with `localStorage` (`token`, `student`, `studentId`) and live REST API fetches (`fetch`) to the Flask backend.
- **Centralized Visual Asset Registry:** `frontend/src/utils/careerImages.js` maps all 20 pathway IDs to local visual assets in `frontend/public/images/careers/` (11 optimized photorealistic JPGs + 6 domain SVG illustrations) with graceful `onError` fallback (`fallback.svg`).
- **Styling Layer:** Bootstrap 5 utilities supplemented by `index.css` (833 lines), `App.css` (2,888 lines), `styles/sidebar.css` (121 lines), `styles/adminDashboard.css` (312 lines), and `styles/designTokens.css` (49 lines).

---

## 3. Complete Backend Architecture and Technologies

### 3.1 Technology Stack (`backend/requirements.txt`)
| Package | Requirement | Role |
| :--- | :--- | :--- |
| `Flask` | `>=3.0.0` | Lightweight Python WSGI web framework and REST API router |
| `Flask-Cors` | `>=4.0.0` | Cross-Origin Resource Sharing middleware |
| `mysql-connector-python` | `>=8.0.0` | Official MySQL database driver with parameterized queries |
| `python-dotenv` | `>=1.0.0` | Loads database and JWT configuration from `backend/.env` |
| `PyJWT` | `>=2.8.0` | HS256 JWT token generation and verification |
| `Werkzeug` | `>=3.0.0` | Salted password hashing (`generate_password_hash`, `check_password_hash`) |
| `scikit-learn` | `>=1.4.0` | `Pipeline`, `StandardScaler`, `RandomForestClassifier`, evaluation metrics |
| `pandas` | `>=2.0.0` | DataFrame construction for ML training and inference |
| `numpy` | `>=1.24.0` | Numerical array calculations and synthetic benchmark generation |
| `joblib` | `>=1.3.0` | Serialization/deserialization of `.joblib` ML model bundles |
| `reportlab` | `>=4.0.0` | Server-side PDF Career Guidance Report generation |

### 3.2 Backend Modular File Structure (`backend/*.py` — 14 files)
| File | Lines | Responsibility |
| :--- | :---: | :--- |
| `app.py` | 2,058 | Main Flask application, 34 REST endpoints, JWT & RBAC decorators, error handling |
| `recommendation_engine.py` | 1,231 | 20-pathway knowledge base (`ALL_PATHWAYS_DICT`), recommendations, 4-tier skill gap engine, 5-stage roadmap generator, career comparison |
| `ml_engine.py` | 768 | Active model loader, singleton cache, 22-feature inference (`predict_pathways_ml`), dataset validation, stratified 5-fold CV, training & evaluation pipeline |
| `assessment_bank.py` | 602 | 5 assessment categories, 25 curated questions, scoring & 22-feature vector conversion (`calculate_assessment_vector`) |
| `pdf_generator.py` | 315 | Multi-section ReportLab PDF builder (`generate_career_pdf`) |
| `migrate_db.py` | 250 | Schema migration script creating/upgrading the 10 MySQL tables |
| `train_model.py` | 118 | CLI script to train, evaluate, and register the ML model in `model_versions` |
| `init_admin.py` | 93 | Utility script to seed default administrator account |
| `db.py` | 18 | MySQL connection factory reading `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT` from `.env` |
| `test_system.py` | 361 | Automated system test suite |
| `test_system_improvements.py` | 86 | Automated verification suite for ML integrity, RBAC, roadmap, and analytics |
| `inspect_db.py` | 24 | Read-only database inspection helper |
| `inspect_model.py` | 14 | Read-only `.joblib` model bundle inspection helper |
| `find_icons.py` | 0 | Empty utility file (unused) |

---

## 4. Implemented Frontend Pages and Components

### 4.1 Frontend Routes (`frontend/src/App.jsx`)
| Route | Component | Guard | Purpose |
| :--- | :--- | :---: | :--- |
| `/` | `Home` (`App.jsx`) | Public | Blue-and-white landing page (hero, How It Works, 8 pathway cards, core features, CTA, footer) |
| `/student-login` | `StudentLogin.jsx` | Public | Email/password login; stores JWT & redirects by role (`admin` → `/admin`, `student` → `/dashboard`) |
| `/student-register` | `StudentRegister.jsx` | Public | Student registration with full name, email, password, and user category |
| `/education-selection` | `EducationSelection.jsx` | Public | Gateway choosing After Class 10 vs. After Class 12 / College |
| `/after-10th` | `After10th.jsx` | Public | Visual explorer for 5 post-10th streams (PUC Science/Commerce/Arts, Polytechnic, ITI) |
| `/after-12th` | `After12th.jsx` | Public | Visual explorer for 6 post-12th degree pathways |
| `/compare` | `CareerComparison.jsx` | Public | Side-by-side comparison of up to 3 careers across all 20 pathways |
| `/dashboard` | `StudentDashboard.jsx` | `ProtectedRoute` | Student overview, KPI gauges, top match card, saved career goals, PDF download |
| `/profile` | `StudentProfile.jsx` | `ProtectedRoute` | 4-section student profile editor (Personal, Education, Skills & Interests, Career Preferences) |
| `/assessment` | `Assessment.jsx` | `ProtectedRoute` | Simplified 25-question assessment with red skipped-question tracking & pre-submit review |
| `/recommendations` | `Recommendations.jsx` | `ProtectedRoute` | Top 3 career matches, suitability scores, strengths, skills to develop, PDF download, feedback modal |
| `/skill-gap` | `SkillGap.jsx` | `ProtectedRoute` | Dropdown-based Skill Gap Analysis across 17 career pathways (10th/12th excluded), progress bars, resources & certs |
| `/career-roadmap` | `CareerRoadmap.jsx` | `ProtectedRoute` | 5-stage visual vertical timeline with MySQL-persisted completion switches |
| `/admin` | `AdminDashboard.jsx` | `AdminRoute` | 4 SVG pie charts + calendar date picker for student registrations |
| `/admin/users` | `AdminUsers.jsx` | `AdminRoute` | User directory with search, filters, status toggle, and role assignment |
| `/admin/careers` | `AdminCareers.jsx` | `AdminRoute` | Read-only viewer of the 20 career pathways knowledge base |
| `/admin/questions` | `AdminQuestions.jsx` | `AdminRoute` | Viewer of the 25 assessment questions bank |
| `/admin/models` | `AdminModels.jsx` | `AdminRoute` | Active model overview, 4 core metrics, 5-step pipeline diagram, date-based activity history |
| `/admin/feedback` | `AdminFeedback.jsx` | `AdminRoute` | Viewer of student ratings and feedback comments |

### 4.2 Shared Reusable Components (`frontend/src/components/`)
- `Navbar.jsx` (239 lines): Adaptive top navigation bar; renders minimal blue header with only `CareerGuide` brand + smart `Dashboard` icon on `/`, and full authenticated links inside the app.
- `Sidebar.jsx` (189 lines): Fixed dark-navy student navigation sidebar with avatar initials, 8 main links, conditional Admin Console link, and logout button.
- `DashboardLayout.jsx` (74 lines): Responsive shell pairing `Sidebar` with mobile topbar and page header.
- `ProtectedRoute.jsx` (14 lines) & `AdminRoute.jsx` (26 lines): Client-side route guards.
- `RadialGauge.jsx` (95 lines): Pure SVG circular progress gauge used on `StudentDashboard` and `StudentProfile`.
- `AdminLayout.jsx` (76 lines) & `AdminSidebar.jsx` (144 lines): Dedicated administration shell and sidebar.

---

## 5. Flask API Endpoints, HTTP Methods and Functionality

All **34 implemented routes** extracted directly from `backend/app.py`:

| # | Method | Endpoint | Auth | Handler | Functionality |
| :-: | :---: | :--- | :---: | :--- | :--- |
| 1 | `GET` | `/` | Public | `home` | Health check and API metadata index |
| 2 | `GET` | `/test-db` | Public | `test_db` | Verifies live MySQL connection |
| 3 | `POST` | `/api/auth/register` | Public | `register` | Registers new student (validates email/password, hashes password, returns JWT) |
| 4 | `POST` | `/api/auth/login` | Public | `login` | Authenticates user, checks `status != 'inactive'`, returns HS256 JWT (24h expiry) |
| 5 | `GET` | `/api/auth/me` | JWT | `get_current_user_info` | Returns authenticated user object |
| 6 | `GET` | `/api/students/<student_id>/profile` | JWT | `get_profile` | Retrieves student profile from `student_profiles` (IDOR-protected) |
| 7 | `POST` | `/api/students/<student_id>/profile` | JWT | `upsert_profile` | Inserts or updates student profile & syncs `user_category` in `students` |
| 8 | `GET` | `/api/assessment/questions` | Public | `get_questions_api` | Returns 5 categories and 25 questions from `assessment_bank.py` |
| 9 | `POST` | `/api/assessments` | JWT | `save_assessment` | Persists assessment answers JSON into `assessments` |
| 10 | `GET` | `/api/assessments/<student_id>` | JWT | `get_assessment` | Fetches student's latest saved assessment responses |
| 11 | `GET` | `/api/recommendations/<student_id>` | JWT | `get_recommendations_api` | Runs Random Forest inference & returns top match, other options, and drivers |
| 12 | `GET` | `/api/skill-gap/<student_id>` | JWT | `get_skill_gap_api` | Computes 4-tier evidence skill gap for `?career_id=` (supports all 20 pathways) |
| 13 | `GET` | `/api/career-roadmap/<student_id>` | JWT | `get_career_roadmap_api` | Generates 5-stage career roadmap for `?career_id=` (supports all 20 pathways) |
| 14 | `GET` | `/api/career-roadmap/progress/<student_id>` | JWT | `get_roadmap_progress` | Retrieves completed stages from `user_roadmap_progress` |
| 15 | `POST` | `/api/career-roadmap/progress` | JWT | `save_roadmap_progress` | Upserts stage completion status (`ON DUPLICATE KEY UPDATE`) |
| 16 | `GET` | `/api/career-goals/<student_id>` | JWT | `get_saved_goals` | Lists student's bookmarked career goals |
| 17 | `POST` | `/api/career-goals` | JWT | `add_saved_goal` | Bookmarks a career pathway to `saved_career_goals` |
| 18 | `DELETE` | `/api/career-goals/<goal_id>` | JWT | `delete_saved_goal` | Removes a saved career goal (ownership verified) |
| 19 | `POST` | `/api/careers/compare` | Public | `compare_careers_endpoint` | Compares 2–3 pathway IDs side by side |
| 20 | `POST` | `/api/feedback` | JWT | `submit_feedback` | Saves 1–5 rating and optional comment into `user_feedback` |
| 21 | `GET` | `/api/reports/career-guidance-pdf/<student_id>` | JWT | `download_career_pdf` | Streams generated ReportLab PDF report |
| 22 | `GET` | `/api/students/<student_id>/dashboard` | JWT | `get_dashboard` | Aggregates profile completion, assessment status, top recommendation, and stage counts |
| 23 | `GET` | `/api/admin/overview` | JWT + Admin | `admin_overview` | Returns totals, category distribution, recent users/assessments, active model |
| 24 | `GET` | `/api/admin/users` | JWT + Admin | `admin_get_users` | Lists users with search, category, role, and status filters |
| 25 | `PUT` | `/api/admin/users/<target_user_id>/status` | JWT + Admin | `admin_toggle_user_status` | Activates or deactivates a user account and writes to `admin_audit_logs` |
| 26 | `PUT` | `/api/admin/users/<target_user_id>/role` | JWT + Admin | `admin_update_user_role` | Updates user role (`student` / `admin`) and logs audit event |
| 27 | `GET` | `/api/admin/careers` | JWT + Admin | `admin_get_careers` | Returns all 20 career pathways from `ALL_PATHWAYS_DICT` |
| 28 | `GET` | `/api/admin/models` | JWT + Admin | `admin_get_models` | Returns all `model_versions` with enriched metrics and `total_predictions` |
| 29 | `GET` | `/api/admin/models/activity-history` | JWT + Admin | `admin_model_activity_history` | Returns training runs, audit logs, and predictions for `?date=YYYY-MM-DD` |
| 30 | `GET` | `/api/admin/analytics` | JWT + Admin | `admin_analytics` | Returns aggregated student, assessment, category, and pathway analytics (`?range=7d\|30d\|90d\|custom`) |
| 31 | `GET` | `/api/admin/students/by-date` | JWT + Admin | `admin_get_students_by_date` | Returns students registered on `?date=YYYY-MM-DD` |
| 32 | `POST` | `/api/admin/models/train` | JWT + Admin | `admin_trigger_training` | Triggers Random Forest training pipeline, archives version, logs audit entry |
| 33 | `POST` | `/api/admin/models/activate` | JWT + Admin | `admin_activate_model` | Marks a `version_id` active, reloads model in memory, logs audit entry |
| 34 | `GET` | `/api/admin/feedback` | JWT + Admin | `admin_get_feedback` | Lists all submitted student feedback with average rating |

---

## 6. Actual MySQL Database Schema, Tables, Columns and Relationships

**Database Name:** `career_guidance` (10 tables verified via `SHOW TABLES` and `DESCRIBE`).

| Table | Live Rows | Primary Key | Foreign Keys | Purpose |
| :--- | :---: | :--- | :--- | :--- |
| `students` | 12 | `student_id` (INT AI) | None (`email` UNIQUE) | Core user authentication, role (`student`/`admin`), `status`, `user_category`, `created_at` |
| `student_profiles` | 8 | `profile_id` (INT AI) | `student_id` → `students.student_id` | Academic background, occupation, `experience_years`, `skills`, `interests`, `academic_performance`, `certifications`, `career_preferences` |
| `assessments` | 21 | `assessment_id` (INT AI) | `student_id` → `students.student_id` | Stores submitted assessment answers (JSON in `future_goal`), `pathway`, `user_category`, `ml_recommendation_json`, `created_at` |
| `user_roadmap_progress` | 19 | `progress_id` (INT AI) | `student_id` → `students.student_id` | Tracks `career_id`, `stage_number`, `task_index`, `is_completed`, `target_date`, `notes`, `updated_at` |
| `saved_career_goals` | 1 | `goal_id` (INT AI) | `student_id` → `students.student_id` | Bookmarked `career_id`, `career_title`, `category`, `match_percentage`, `notes`, `saved_at` |
| `user_feedback` | 1 | `feedback_id` (INT AI) | `student_id` → `students.student_id` | Stores `career_id`, `rating`, `helpfulness_rating`, `feedback_text`, `submitted_at` |
| `model_versions` | 7 | `version_id` (INT AI) | Logical `created_by` → `students` | Model registry: `version_tag` (UNIQUE), `model_type`, `dataset_source`, `training_samples`, `train_accuracy`, `val_accuracy`, `macro_f1`, `metrics_json`, `file_path`, `is_active` |
| `admin_audit_logs` | 6 | `log_id` (INT AI) | Logical `admin_id` → `students` | Audit trail: `admin_email`, `action`, `target_type`, `target_id`, `details`, `created_at` |
| `career_knowledge_base` | 0 | `career_id` (VARCHAR 100) | None | Schema created for DB-backed careers (currently served from `recommendation_engine.py`) |
| `assessment_questions` | 0 | `question_id` (VARCHAR 100) | None | Schema created for DB-backed question bank (currently served from `assessment_bank.py`) |

---

## 7. Authentication and Authorization Implementation

- **Password Storage:** Passwords are never stored in plain text. `register()` hashes passwords via `werkzeug.security.generate_password_hash()` and `login()` verifies them via `check_password_hash()`.
- **JWT Token Lifecycle:** On login/registration, Flask issues an HS256-signed JWT via `PyJWT` containing `student_id`, `email`, `role`, and `exp` (24-hour expiration).
- **Server-Side Token Verification (`@token_required`):**
  1. Parses `Authorization: Bearer <token>`.
  2. Decodes token with `JWT_SECRET` (`HS256`), returning `401` on missing, expired, or invalid tokens.
  3. Queries `students` in MySQL on every protected request to verify the account still exists, is not `inactive` (`403`), and fetches the authoritative `role`.
  4. **IDOR Prevention:** Whenever a route includes `<int:student_id>`, `@token_required` verifies `int(route_student_id) == int(current_student_id) or current_user["role"] == "admin"`, returning `403 Forbidden` otherwise.
- **Role-Based Access Control (`@admin_required`):** Chained after `@token_required` on all `/api/admin/*` endpoints; rejects non-admin users with `403 Forbidden`.
- **Frontend Session Handling:** JWT and user metadata are stored in `localStorage` (`token`, `student`, `studentId`) and cleared on logout.

---

## 8. Assessment Module, Questions, Categories and Feature Mapping

### 8.1 Five Assessment Categories (`backend/assessment_bank.py`)
1. `background` — Background & Education (5 choice questions)
2. `aptitude` — Cognitive Aptitude & Problem Solving (7 objective multiple-choice questions with verified correct answers)
3. `interests` — Domain & Technical Interests (7 four-point rating questions)
4. `work_preferences` — Work Style & Environment (4 four-point rating questions)
5. `aspirations` — Career Aspirations & Goals (2 questions: 1 choice + 1 rating)

**Total:** **25 curated questions** (`user_groups = ["all"]`).

### 8.2 Feature Mapping Logic (`calculate_assessment_vector`)
- **7 Objective Aptitude Questions** (`aptitude_logical`, `aptitude_numerical`, `aptitude_pattern`, `aptitude_problem_solving`, `aptitude_verbal`, `aptitude_data`, `aptitude_analytical`): Graded objectively against answer keys (`100.0` if correct, `0.0` if incorrect; neutral `50.0` baseline if skipped).
- **7 Domain Interest Ratings** (`interest_technology` → `interest_tech`, `interest_data_math` → `interest_data`, `interest_business`, `interest_design`, `interest_healthcare`, `interest_law_society` → `interest_law`, `interest_vocational`): Mapped to `0–100` numeric scale.
- **3 Work Style Preferences** (`pref_practical`, `pref_teamwork`, `pref_leadership`, plus `pref_independent` tracked in vector).
- **5 Context & Academic Features:** `academic_score` (from `academic_performance_band`), `experience_years` (from `work_experience_band`), `upskilling_readiness`, `is_10th` (binary flag), and `stage_code` (`0` = 10th, `1` = 12th/school, `2` = college/diploma, `3` = graduate, `4` = professional, `5` = career_changer).
- **Skipped Question Handling (Frontend `Assessment.jsx`):** Leaving a question unanswered marks it **red (`! N`)** in the Question Matrix, displays a dynamic skipped counter and review shortcut, clears red immediately upon answering, shows a pre-submission review prompt listing all unanswered numbers, and strips empty/unanswered keys before `POST /api/assessments` so skipped questions are never silently converted into answers.

---

## 9. ML Model Architecture, Training Process and Prediction Workflow

### 9.1 Verified Pipeline Architecture (`backend/models/career_ml_model.joblib`)
Extracted directly via `pipe.steps`:
1. **`scaler`:** `sklearn.preprocessing.StandardScaler()` — zero-mean, unit-variance feature scaling.
2. **`classifier`:** `sklearn.ensemble.RandomForestClassifier`:
   - `n_estimators = 150`
   - `max_depth = 14`
   - `min_samples_split = 3`
   - `min_samples_leaf = 1`
   - `criterion = 'gini'`
   - `random_state = 42`
   - `class_weight = None`

### 9.2 Training Process (`train_and_evaluate_model` in `ml_engine.py`)
1. Accepts either an uploaded CSV DataFrame (validated by `validate_dataset_df`) or the calibrated 20-class reference dataset (`generate_comprehensive_synthetic_data(n_samples_per_class=120)` → 2,400 rows).
2. Performs an **80/20 stratified train-test split** (`train_test_split(..., test_size=0.2, stratify=s_y, random_state=42)` → **1,920 training / 480 holdout test** samples) with zero data leakage.
3. Fits the `StandardScaler` + `RandomForestClassifier` pipeline on training data only.
4. Evaluates holdout test Accuracy, Top-3 Accuracy, Macro/Weighted Precision, Recall, F1-score, per-class metrics, 20×20 confusion matrix, feature importances, and 5-Fold Stratified Cross-Validation.
5. Serializes the bundle (`model`, `feature_names`, `target_classes`, metrics, metadata) with `joblib.dump()` and registers a new row in `model_versions`.

### 9.3 Prediction Workflow (`predict_pathways_ml`)
1. Loads the active model singleton from disk (`career_ml_model.joblib`, falling back to `career_ml_model_backup.joblib` if needed; never silently retrains).
2. Builds a single-row `pandas.DataFrame` aligned to the exact 22 `feature_names`.
3. Runs `pipeline.predict_proba(df_input)[0]` across all 20 classes.
4. Filters eligible pathways by the student's `user_category` / `education_stage` cohort for primary recommendations.
5. Computes transparent `suitability_score = int(round(prob * 100))`, `match_level` (`High Match` ≥ 0.25, `Good Match` ≥ 0.12, `Exploratory Match` < 0.12), and top 3 driving dimensions (`feature_importance × student_score`).

---

## 10. Actual Model Feature Names and Career Classes

### 10.1 Exact 22 Feature Names (`bundle["feature_names"]`)
1. `aptitude_logical`  2. `aptitude_numerical`  3. `aptitude_pattern`  4. `aptitude_problem_solving`  5. `aptitude_verbal`  6. `aptitude_data`  7. `aptitude_analytical`  8. `interest_tech`  9. `interest_data`  10. `interest_business`  11. `interest_design`  12. `interest_healthcare`  13. `interest_law`  14. `interest_vocational`  15. `pref_practical`  16. `pref_teamwork`  17. `pref_leadership`  18. `academic_score`  19. `is_10th`  20. `experience_years`  21. `stage_code`  22. `upskilling_readiness`

### 10.2 Exact 20 Target Career Pathway Classes (`bundle["target_classes"]`)
| Group | Pathway IDs |
| :--- | :--- |
| **Post-10th / School (5)** | `puc-science`, `puc-commerce`, `puc-arts`, `diploma-engineering`, `iti-vocational` |
| **College / Undergraduate (6)** | `cs-software-engineering`, `data-science-ai`, `commerce-management`, `digital-design-uiux`, `healthcare-allied-sciences`, `law-legal-studies` |
| **Graduate / Early Career (4)** | `cloud-devops`, `cybersecurity`, `finance-banking`, `business-intelligence-analyst` |
| **Professional / Career Changer (5)** | `fullstack-web-dev`, `ai-ml-specialist`, `cloud-architect`, `product-management`, `digital-marketing-specialist` |

---

## 11. Dataset Details, Dataset Source and Evaluation Methodology

### 11.1 Dataset Files in `backend/datasets/`
| File | Size | Rows | Role |
| :--- | :---: | :---: | :--- |
| `icgs_synthetic_demo.csv` | 255.7 KB | 2,400 | Calibrated 20-class domain benchmark dataset (120 rows/class) |
| `icgs_real_world_training.csv` | 1.0 KB | 7 | Small real-world sample schema reference |
| `icgs_real_world_validation.csv` | 0.8 KB | 5 | Small real-world validation sample reference |
| `icgs_dataset_documentation.md` | 8.0 KB | — | Dataset schema and calibration documentation |

### 11.2 Academic Disclosure (Extracted Verbatim from Active `metrics_json`)
> *"NOTICE: Evaluated on calibrated domain dataset for architecture validation. Not empirical longitudinal career proof."*

### 11.3 Evaluation Methodology
- **Holdout Split:** 80% Training (`1,920` samples, 96/class) / 20% Testing (`480` samples, 24/class), stratified across all 20 classes (`random_state=42`).
- **Metrics Computed:** Train Accuracy, Holdout Test Accuracy, Per-Class Precision/Recall/F1/Support, Macro Precision/Recall/F1, Weighted F1, Top-3 Accuracy, 20×20 Confusion Matrix, and Stratified 5-Fold Cross-Validation.

---

## 12. Actual Accuracy, Precision, Recall and F1-Score (With Evidence)

**Active Model Record:** `version_id = 7`, `version_tag = admin_train_20261120_074909`, `created_at = 2026-11-20 13:19:12`  
**Artifact File:** `backend/models/career_ml_model.joblib` (10,501.5 KB); backup: `career_ml_model_backup.joblib` (3,781.3 KB).

### 12.1 Overall Holdout Test Metrics (480 Test Samples)
| Metric | Value |
| :--- | :---: |
| **Training Accuracy** (1,920 samples) | `1.0000` (100.0%) |
| **Holdout Test Accuracy** (480 samples) | **`0.9750` (97.50%)** |
| **Macro Precision** (mean of 20 classes) | **`0.9759` (97.59%)** |
| **Macro Recall** (mean of 20 classes) | **`0.9750` (97.50%)** |
| **Macro F1-Score** | **`0.9751` (97.51%)** |
| **Weighted F1-Score** | **`0.9751` (97.51%)** |

*(Note: Historical version `version_id = 2`, `icgs_v2_calibrated_benchmark`, trained on an alternate 2,400-row CSV import, achieved `0.9250` test accuracy and `0.9262` macro F1.)*

### 12.2 Complete Per-Class Holdout Evaluation (`support = 24` per class, Total = `480`)
| Career Pathway Class | Precision | Recall | F1-Score | Support |
| :--- | :---: | :---: | :---: | :---: |
| `ai-ml-specialist` | 1.0000 | 1.0000 | 1.0000 | 24 |
| `business-intelligence-analyst` | 1.0000 | 1.0000 | 1.0000 | 24 |
| `cloud-architect` | 0.9583 | 0.9583 | 0.9583 | 24 |
| `cloud-devops` | 1.0000 | 1.0000 | 1.0000 | 24 |
| `commerce-management` | 1.0000 | 1.0000 | 1.0000 | 24 |
| `cs-software-engineering` | 1.0000 | 1.0000 | 1.0000 | 24 |
| `cybersecurity` | 1.0000 | 1.0000 | 1.0000 | 24 |
| `data-science-ai` | 1.0000 | 1.0000 | 1.0000 | 24 |
| `digital-design-uiux` | 1.0000 | 1.0000 | 1.0000 | 24 |
| `digital-marketing-specialist` | 1.0000 | 1.0000 | 1.0000 | 24 |
| `diploma-engineering` | 0.8214 | 0.9583 | 0.8846 | 24 |
| `finance-banking` | 1.0000 | 1.0000 | 1.0000 | 24 |
| `fullstack-web-dev` | 0.9583 | 0.9583 | 0.9583 | 24 |
| `healthcare-allied-sciences` | 1.0000 | 1.0000 | 1.0000 | 24 |
| `iti-vocational` | 0.9091 | 0.8333 | 0.8696 | 24 |
| `law-legal-studies` | 1.0000 | 1.0000 | 1.0000 | 24 |
| `product-management` | 1.0000 | 1.0000 | 1.0000 | 24 |
| `puc-arts` | 0.9583 | 0.9583 | 0.9583 | 24 |
| `puc-commerce` | 0.9565 | 0.9167 | 0.9362 | 24 |
| `puc-science` | 0.9565 | 0.9167 | 0.9362 | 24 |

---

## 13. Career Recommendation Implementation

Implemented in `generate_recommendations()` ([recommendation_engine.py](file:///c:/Intelligent-Career-Guidance-System/backend/recommendation_engine.py)) and rendered in [Recommendations.jsx](file:///c:/Intelligent-Career-Guidance-System/frontend/src/pages/Recommendations.jsx):
- Combines the student's latest MySQL assessment answers and `student_profiles` data.
- Invokes `predict_pathways_ml()` to rank eligible pathways descending by suitability score.
- Enriches each candidate with `why_recommended` (template + top assessment drivers), `relevant_strengths`, `areas_for_improvement`, `core_skills`, `next_educational_step`, `prerequisites_and_eligibility`, `learning_resources`, `certifications`, and `entry_level_roles`.
- Frontend displays the **Top 3 Recommended Pathways** (Match #1 featured banner card with pathway image + Matches #2 and #3 side-by-side), one-click **Add to Goals**, **Rate Guidance** feedback modal, **Download PDF Report**, and direct navigation to Roadmap, Skill Gap, and Comparison.

---

## 14. Career Comparison Implementation

Implemented in `compare_careers()` ([recommendation_engine.py](file:///c:/Intelligent-Career-Guidance-System/backend/recommendation_engine.py)) via `POST /api/careers/compare` and rendered in [CareerComparison.jsx](file:///c:/Intelligent-Career-Guidance-System/frontend/src/pages/CareerComparison.jsx):
- Allows selecting up to **3 pathways simultaneously** from all 20 supported pathways.
- Renders a visual comparison matrix with pathway header images comparing Category, Core Skills, Prerequisites, Certifications, Entry-Level Roles, Career Progression, and Immediate Next Steps.

---

## 15. Skill-Gap Analysis Methodology and Implementation

Implemented in `analyze_skill_gap()` ([recommendation_engine.py](file:///c:/Intelligent-Career-Guidance-System/backend/recommendation_engine.py)) and [SkillGap.jsx](file:///c:/Intelligent-Career-Guidance-System/frontend/src/pages/SkillGap.jsx):
- **Dynamic Pathway Resolution:** `_resolve_pathway_entry()` resolves any of the 20 pathways from `ALL_PATHWAYS_DICT`. On the frontend, 10th/12th/PUC education-level options are filtered out of the Skill Gap dropdown menu so students select strictly among career pathways (17 career pathways), while backend 10th/12th eligibility logic remains intact.
- **4-Tier Evidence-Based Verification Model:**
  1. **Tier 1 — Roadmap Milestone Verified (`roadmap_milestone`):** Queries `user_roadmap_progress` (`is_completed = 1`); completing a roadmap stage automatically verifies its mapped competency (`95%` / Target Met).
  2. **Tier 2 — Objective Aptitude Test (`aptitude_test`):** Maps cognitive/analytical competencies via `APTITUDE_SKILL_MAPPINGS` to objective assessment scores.
  3. **Tier 3 — Self-Declared Profile Skills (`profile_declared`):** Matches competencies declared in `student_profiles.skills`, adjusted by academic performance and experience.
  4. **Tier 4 — Practical Lab / Recommended Skill (`practical_needed`):** Specialized tools (e.g., Docker, Figma, Wireshark, PyTorch) are explicitly marked **To Build / Recommended Practical Skill** with suggested hands-on projects—never assigned a fabricated percentage or arbitrary 0%.

---

## 16. Career Roadmap Generation and Progress Tracking

Implemented in `generate_career_roadmap()` ([recommendation_engine.py](file:///c:/Intelligent-Career-Guidance-System/backend/recommendation_engine.py)) and [CareerRoadmap.jsx](file:///c:/Intelligent-Career-Guidance-System/frontend/src/pages/CareerRoadmap.jsx):
- Generates a standardized **5-stage career timeline** dynamically tailored to any selected pathway:
  1. **Stage 1: Foundation**
  2. **Stage 2: Core Skills**
  3. **Stage 3: Practical Projects**
  4. **Stage 4: Advanced Learning**
  5. **Stage 5: Internship & Placement Preparation**
- Each stage displays duration, learning objectives, skills/activities, and a concrete milestone project deliverable.
- Toggling any stage switch sends `POST /api/career-roadmap/progress`, persisting state in MySQL (`user_roadmap_progress`) and immediately recalculating overall completion percentage and Tier-1 Skill Gap verification.

---

## 17. Admin Dashboard and Administrative Functionalities

Protected by both frontend `AdminRoute` and backend `@token_required` + `@admin_required`:
1. **Visual Analytics Dashboard ([AdminDashboard.jsx](file:///c:/Intelligent-Career-Guidance-System/frontend/src/pages/admin/AdminDashboard.jsx)):**
   - 4 live pure-SVG doughnut/pie charts populated from `GET /api/admin/analytics`:
     - Student Registration Statistics (Active vs. Inactive)
     - Career Recommendation Distribution
     - Assessment Completion Statistics (Completed vs. Pending)
     - Student Education Category Distribution
   - **Calendar Date Picker (`GET /api/admin/students/by-date?date=YYYY-MM-DD`):** Fetches students registered on a specific date on demand with Clear Filter and empty-state messaging.
2. **ML Model Management ([AdminModels.jsx](file:///c:/Intelligent-Career-Guidance-System/frontend/src/pages/admin/AdminModels.jsx)):**
   - Displays active Random Forest specifications (22 features, 20 classes, version tag, last trained date, live prediction count), 4 holdout metrics with plain-language explanations, a 5-step visual pipeline flow, and a **Date-Based Model Activity & History** search (`GET /api/admin/models/activity-history?date=YYYY-MM-DD`).
3. **User Management ([AdminUsers.jsx](file:///c:/Intelligent-Career-Guidance-System/frontend/src/pages/admin/AdminUsers.jsx)):** Search/filter users, toggle `active`/`inactive` status, update `student`/`admin` role (logged in `admin_audit_logs`).
4. **Career KB, Question Bank & Feedback Viewers:** `AdminCareers.jsx`, `AdminQuestions.jsx`, `AdminFeedback.jsx`.

---

## 18. System Architecture, Data-Flow Descriptions and Diagrams

All 9 Mermaid diagram source files are saved in `docs_assets/diagrams/`:

1. [01_system_architecture.mmd](file:///c:/Intelligent-Career-Guidance-System/docs_assets/diagrams/01_system_architecture.mmd) — 4-Tier System Architecture
2. [02_context_diagram.mmd](file:///c:/Intelligent-Career-Guidance-System/docs_assets/diagrams/02_context_diagram.mmd) — Context Diagram
3. [03_dfd_level_0.mmd](file:///c:/Intelligent-Career-Guidance-System/docs_assets/diagrams/03_dfd_level_0.mmd) — DFD Level 0
4. [04_dfd_level_1.mmd](file:///c:/Intelligent-Career-Guidance-System/docs_assets/diagrams/04_dfd_level_1.mmd) — DFD Level 1
5. [05_er_diagram.mmd](file:///c:/Intelligent-Career-Guidance-System/docs_assets/diagrams/05_er_diagram.mmd) — Actual 10-Table ER Diagram
6. [06_student_use_case.mmd](file:///c:/Intelligent-Career-Guidance-System/docs_assets/diagrams/06_student_use_case.mmd) — Student Use-Case Diagram
7. [07_admin_use_case.mmd](file:///c:/Intelligent-Career-Guidance-System/docs_assets/diagrams/07_admin_use_case.mmd) — Admin Use-Case Diagram
8. [08_activity_diagram.mmd](file:///c:/Intelligent-Career-Guidance-System/docs_assets/diagrams/08_activity_diagram.mmd) — Activity Diagram
9. [09_sequence_diagram.mmd](file:///c:/Intelligent-Career-Guidance-System/docs_assets/diagrams/09_sequence_diagram.mmd) — Sequence Diagram

### Key Architecture Diagram (Embedded Reference)
```mermaid
flowchart TB
    Client["React 19 + Vite 8 + Bootstrap 5 SPA"] <-->|"REST + Bearer JWT"| Flask["Flask REST API (34 Endpoints)"]
    Flask <-->|"Parameterized SQL"| MySQL[("MySQL: career_guidance\n(10 Tables)")]
    Flask --> ML["Scikit-Learn Pipeline\n(StandardScaler + RandomForest\n150 Trees | 22 Features | 20 Classes)"]
    ML --> Rec["Recommendations, 4-Tier Skill Gap,\n5-Stage Roadmap & PDF Report"]
```

---

## 19. Error Handling, Validation and Security Implementation

- **SQL Injection Prevention:** All MySQL queries in `app.py` and `recommendation_engine.py` use parameterized placeholders (`%s`) with tuple arguments.
- **Input Validation:** Registration validates email regex, duplicate email uniqueness (`409`), and minimum password length; profile validates numeric `academic_performance` (0–100); date endpoints validate strict `YYYY-MM-DD` format (`400` on invalid dates).
- **Authentication & Authorization:** Salted password hashes (`Werkzeug`), HS256 JWT tokens, active-status enforcement, IDOR ownership checks on `/<student_id>`, and `@admin_required` RBAC on all `/api/admin/*` routes.
- **Frontend Resilience:** Loading spinners, explicit error banners with retry buttons, empty-state cards, `onError` image fallbacks (`handleCareerImageError`), and safe `try/catch` JSON parsing of `localStorage`.

---

## 20. Actual Testing Performed and Observed Results

| Test Suite / Check | Method | Result | Evidence |
| :--- | :--- | :---: | :--- |
| **Database Connectivity & Schema** | `SHOW TABLES`, `DESCRIBE`, `COUNT(*)` | **PASS** | 10 tables verified; 12 students, 21 assessments, 19 roadmap progress rows, 7 model versions, 6 audit logs |
| **ML Model Artifact Integrity** | `get_model_bundle()` | **PASS** | `career_ml_model.joblib` loaded; 22 features, 20 classes, `RandomForestClassifier(n_estimators=150, max_depth=14)` |
| **15 Core & Admin REST Endpoints** | Flask `test_client()` | **PASS** | All student & admin routes returned `200 OK`; student access to `/api/admin/overview` blocked with `403 Forbidden` |
| **All 20 Pathways Skill Gap & Roadmap** | Python API loop over `ALL_PATHWAYS_DICT` | **PASS** | 20/20 pathways resolved dynamically with 20 distinct skill sets and 5 roadmap stages each |
| **Frontend Production Build** | `npm --prefix frontend run build` | **PASS** | Compiled 55 modules in `604ms` with 0 errors (`dist/assets/index-*.js` & `.css`) |
| **Live Browser Rendering & Screenshots** | Chrome DevTools via `browser` subagent | **PASS** | Live screenshots captured across Public, Student, and Admin routes (see Section 23) |

---

## 21. Deployment Architecture and Outstanding Deployment Requirements

### Current Local Architecture
- **Frontend:** Vite dev server (`http://127.0.0.1:5173`) or static `frontend/dist` build.
- **Backend:** Flask server (`http://127.0.0.1:5000`) running inside `backend/venv`.
- **Database:** Local MySQL server (`career_guidance`) configured via `backend/.env` (`.env` is properly excluded in `.gitignore`).

### Outstanding Requirements Before Public Cloud Production Deployment
1. **Externalize Frontend API Base URL:** Replace 32 hardcoded `http://127.0.0.1:5000` occurrences in `frontend/src/` with `import.meta.env.VITE_API_BASE_URL`.
2. **Disable Flask Debug Mode:** Replace `debug=True` in `backend/app.py` with environment-controlled `FLASK_DEBUG` (default `False`).
3. **Configure Production WSGI Server:** Add `gunicorn` (Linux) or `waitress` (Windows) to `backend/requirements.txt`.
4. **Restrict CORS Policy:** Replace wildcard `origins: "*"` with the deployed frontend origin URL.
5. **Remove Hardcoded JWT Fallback Secret:** Require `JWT_SECRET` strictly from environment variables and fail fast if unset.
6. **Enable HTTPS & Managed Database Backups:** Terminate TLS via reverse proxy (Nginx/Render/Cloudflare) and schedule automated `mysqldump` backups.

---

## 22. Feature Implementation Status Matrix

| Feature | Status | Notes |
| :--- | :---: | :--- |
| Student Registration, JWT Login, RBAC & IDOR Protection | **Implemented** | Verified in `app.py` and route guards |
| 4-Section Student Profile Management | **Implemented** | Full MySQL persistence in `student_profiles` |
| 25-Question Adaptive Assessment with Red Skipped Tracking | **Implemented** | Pre-submit review & omitted unanswered keys |
| 22-Feature / 20-Class Random Forest Inference & Explainability | **Implemented** | 97.5% holdout accuracy on calibrated dataset |
| Top 3 Career Recommendations & ReportLab PDF Export | **Implemented** | Verified end-to-end |
| Side-by-Side Career Comparison (up to 3 of 20 Pathways) | **Implemented** | Visual header images + comparison matrix |
| 4-Tier Evidence-Based Skill Gap Analysis (Dropdown Selector) | **Implemented** | Excludes 10th/12th in UI; connects to Roadmap progress |
| 5-Stage Interactive Career Roadmap with MySQL Persistence | **Implemented** | Timeline UI + live stage completion switches |
| Admin Pie-Chart Analytics & Date-Based Student/Model Search | **Implemented** | 4 SVG pie charts + parameterized date queries |
| DB-Backed Career Knowledge Base & Assessment Questions Tables | **Partially Implemented** | MySQL tables (`career_knowledge_base`, `assessment_questions`) exist (0 rows); active runtime reads from Python dictionaries (`recommendation_engine.py`, `assessment_bank.py`) |
| Admin UI Controls for Model Retraining / CSV Upload | **Partially Implemented** | Backend endpoints `/api/admin/models/train` and `/api/admin/models/activate` are implemented; `AdminModels.jsx` was intentionally simplified to read-only overview, metrics, pipeline flow, and date history |
| Empirical Longitudinal Student Outcome Dataset | **Proposed / Future** | Current model is validated on a 2,400-row calibrated domain dataset |
| Live Job-Market / Salary API & Counselor Chat | **Proposed / Future** | Planned future enhancements |
| Cloud Production Deployment (WSGI + Env API URL + Restricted CORS) | **Proposed / Pending** | Local demonstration ready; 6 production items listed in Section 21 |

---

## 23. Application Screenshots Index

All live screenshots captured from the running application are stored in `docs_assets/screenshots/`:

1. `01_landing_page.png` — Public Blue & White Landing Page (`/`)
2. `02_student_login.png` — Student Login Page (`/student-login`)
3. `03_student_register.png` — Student Registration Page (`/student-register`)
4. `04_student_dashboard.png` — Authenticated Student Dashboard (`/dashboard`)
5. `05_student_profile.png` — Student Profile Page (`/profile`)
6. `06_education_selection.png` — Education Selection Page (`/education-selection`)
7. `07_career_assessment.png` — Simplified 25-Question Career Assessment (`/assessment`)
8. `08_career_recommendations.png` — Top 3 Career Recommendations (`/recommendations`)
9. `09_career_comparison.png` — Side-by-Side Career Comparison (`/compare`)
10. `10_skill_gap_analysis.png` — Skill Gap Analysis with Career Dropdown (`/skill-gap`)
11. `11_career_roadmap.png` — 5-Stage Interactive Career Roadmap (`/career-roadmap`)
12. `12_admin_dashboard.png` — Admin Analytics Dashboard with 4 Pie Charts & Date Picker (`/admin`)
13. `13_admin_model_evaluation.png` — Admin ML Model Management & Date-Based History (`/admin/models`)
