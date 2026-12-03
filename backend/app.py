import os
import re
import json
from datetime import datetime, timedelta, timezone
from functools import wraps
from flask import Flask, request, jsonify, Response, send_file
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import jwt

from db import get_db_connection
from recommendation_engine import (
    generate_recommendations,
    analyze_skill_gap,
    generate_career_roadmap,
    compare_careers,
    ALL_PATHWAYS_DICT,
    get_pathway_by_id
)
from assessment_bank import (
    get_assessment_questions,
    ASSESSMENT_CATEGORIES,
    QUESTIONS
)
from ml_engine import (
    get_model_bundle,
    reload_model,
    train_and_evaluate_model,
    validate_dataset_df,
    enrich_model_metadata,
    MODEL_DIR,
    MODEL_PATH
)
from pdf_generator import generate_career_pdf

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

JWT_SECRET = os.getenv("JWT_SECRET", "career-guidance-secret-key-mca-2026")


# --------------------------------------------------
# JWT AUTHENTICATION & RBAC DECORATORS
# --------------------------------------------------

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        auth_header = request.headers.get("Authorization")

        if auth_header:
            parts = auth_header.split(" ")
            if len(parts) == 2 and parts[0].lower() == "bearer":
                token = parts[1]

        if not token:
            return jsonify({"message": "Authentication token is missing. Please log in."}), 401

        try:
            payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            current_student_id = payload.get("student_id")
        except jwt.ExpiredSignatureError:
            return jsonify({"message": "Session has expired. Please log in again."}), 401
        except jwt.InvalidTokenError:
            return jsonify({"message": "Invalid authentication token. Please log in again."}), 401

        # Look up student in database to verify active status and current role
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT student_id, full_name, email, role, status, user_category
            FROM students
            WHERE student_id = %s
            """,
            (current_student_id,)
        )
        current_user = cursor.fetchone()
        cursor.close()
        conn.close()

        if not current_user:
            return jsonify({"message": "Account no longer exists."}), 401

        if current_user.get("status") == "inactive":
            return jsonify({"message": "Your account has been deactivated. Please contact support."}), 403

        # IDOR prevention: if route specifies student_id, check ownership or admin role
        route_student_id = kwargs.get("student_id")
        if route_student_id is not None:
            if int(route_student_id) != int(current_student_id) and current_user.get("role") != "admin":
                return jsonify({"message": "Access denied: You are not authorized to view this record."}), 403

        return f(current_user, *args, **kwargs)

    return decorated


def admin_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        # f must be called after token_required where current_user is passed as first argument
        current_user = args[0] if args else None
        if not current_user or current_user.get("role") != "admin":
            return jsonify({"message": "Access denied: Administrator privileges required."}), 403
        return f(*args, **kwargs)

    return decorated


def get_student_db_records(student_id):
    """Helper to fetch profile and latest assessment for a given student."""
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    cursor.execute(
        """
        SELECT * FROM student_profiles
        WHERE student_id = %s
        ORDER BY profile_id DESC
        LIMIT 1
        """,
        (student_id,)
    )
    profile = cursor.fetchone()

    cursor.execute(
        """
        SELECT * FROM assessments
        WHERE student_id = %s
        ORDER BY assessment_id DESC
        LIMIT 1
        """,
        (student_id,)
    )
    assessment_raw = cursor.fetchone()

    cursor.close()
    connection.close()

    assessment = None
    if assessment_raw:
        answers_dict = {}
        raw_future = assessment_raw.get("future_goal") or ""
        if str(raw_future).startswith("{"):
            try:
                answers_dict = json.loads(raw_future)
            except Exception:
                answers_dict = {}

        if not answers_dict:
            answers_dict = {
                "subjects": assessment_raw.get("subjects") or "",
                "interests": assessment_raw.get("interests") or "",
                "strengths": assessment_raw.get("strengths") or "",
                "problemSolving": assessment_raw.get("problem_solving") or "",
                "technology": assessment_raw.get("technology_interest") or "",
                "workStyle": assessment_raw.get("work_style") or "",
                "skills": assessment_raw.get("skills") or "",
                "careerGoal": assessment_raw.get("career_goal") or "",
                "learning": assessment_raw.get("learning_style") or "",
                "future": assessment_raw.get("future_goal") or ""
            }

        assessment = {
            "assessment_id": assessment_raw.get("assessment_id"),
            "pathway": assessment_raw.get("pathway"),
            "user_category": assessment_raw.get("user_category") or "school",
            "created_at": str(assessment_raw.get("created_at")),
            "answers": answers_dict
        }

    return profile, assessment


# --------------------------------------------------
# SYSTEM HEALTH & ROOT
# --------------------------------------------------

@app.route("/")
def home():
    return jsonify({
        "status": "online",
        "service": "Intelligent Career Guidance System API",
        "version": "2.0.0",
        "supported_user_groups": [
            "School Students (10th/12th)",
            "College Students (Undergraduate/Diploma)",
            "Graduates (Entry-level / Higher Ed)",
            "Working Professionals (Advancement / Transition)",
            "Career Changers & Adult Learners"
        ],
        "endpoints": [
            "/api/auth/register",
            "/api/auth/login",
            "/api/auth/me",
            "/api/students/<id>/profile",
            "/api/assessment/questions",
            "/api/assessments",
            "/api/recommendations/<id>",
            "/api/skill-gap/<id>",
            "/api/career-roadmap/<id>",
            "/api/career-roadmap/progress",
            "/api/career-goals",
            "/api/careers/compare",
            "/api/reports/career-guidance-pdf/<id>",
            "/api/admin/overview",
            "/api/admin/users",
            "/api/admin/models"
        ]
    })


@app.route("/test-db")
def test_db():
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        cursor.execute("SELECT DATABASE()")
        database = cursor.fetchone()
        cursor.close()
        connection.close()

        return jsonify({
            "message": "MySQL Connected Successfully!",
            "database": database[0] if database else "unknown"
        })
    except Exception as e:
        return jsonify({
            "message": "MySQL Connection Failed",
            "error": str(e)
        }), 500


# --------------------------------------------------
# AUTHENTICATION: REGISTER, LOGIN, CURRENT USER
# --------------------------------------------------

@app.route("/api/auth/register", methods=["POST"])
def register():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"message": "Request body is required"}), 400

        full_name = (data.get("full_name") or "").strip()
        email = (data.get("email") or "").strip().lower()
        password = data.get("password") or ""
        user_category = (data.get("user_category") or "school").strip().lower()

        valid_categories = ["school", "college", "graduate", "professional", "career_changer"]
        if user_category not in valid_categories:
            user_category = "school"

        if not full_name:
            return jsonify({"message": "Full name is required"}), 400

        if not email or not re.match(r"[^@]+@[^@]+\.[^@]+", email):
            return jsonify({"message": "Please enter a valid email address"}), 400

        if len(password) < 6:
            return jsonify({"message": "Password must be at least 6 characters long"}), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("SELECT student_id FROM students WHERE email = %s", (email,))
        if cursor.fetchone():
            cursor.close()
            connection.close()
            return jsonify({"message": "An account with this email address already exists. Please log in instead."}), 409

        password_hash = generate_password_hash(password)

        cursor.execute(
            """
            INSERT INTO students (full_name, email, password_hash, role, status, user_category)
            VALUES (%s, %s, %s, 'student', 'active', %s)
            """,
            (full_name, email, password_hash, user_category)
        )
        connection.commit()
        student_id = cursor.lastrowid

        cursor.close()
        connection.close()

        token = jwt.encode(
            {
                "student_id": student_id,
                "email": email,
                "role": "student",
                "exp": datetime.now(timezone.utc) + timedelta(hours=24)
            },
            JWT_SECRET,
            algorithm="HS256"
        )

        return jsonify({
            "message": "Account registered successfully",
            "token": token,
            "student": {
                "student_id": student_id,
                "full_name": full_name,
                "email": email,
                "role": "student",
                "user_category": user_category
            }
        }), 201

    except Exception as e:
        return jsonify({"message": "Registration failed due to a server error", "error": str(e)}), 500


@app.route("/api/auth/login", methods=["POST"])
def login():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"message": "Request body is required"}), 400

        email = (data.get("email") or "").strip().lower()
        password = data.get("password") or ""

        if not email or not password:
            return jsonify({"message": "Email and password are required"}), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT student_id, full_name, email, password_hash, role, status, user_category
            FROM students
            WHERE email = %s
            """,
            (email,)
        )
        student = cursor.fetchone()
        cursor.close()
        connection.close()

        if not student or not check_password_hash(student["password_hash"], password):
            return jsonify({"message": "Invalid email or password. Please verify credentials."}), 401

        if student.get("status") == "inactive":
            return jsonify({"message": "Your account has been deactivated. Please contact support."}), 403

        role = student.get("role") or "student"
        user_cat = student.get("user_category") or "school"

        token = jwt.encode(
            {
                "student_id": student["student_id"],
                "email": student["email"],
                "role": role,
                "exp": datetime.now(timezone.utc) + timedelta(hours=24)
            },
            JWT_SECRET,
            algorithm="HS256"
        )

        return jsonify({
            "message": "Login successful",
            "token": token,
            "student": {
                "student_id": student["student_id"],
                "full_name": student["full_name"],
                "email": student["email"],
                "role": role,
                "user_category": user_cat
            }
        }), 200

    except Exception as e:
        return jsonify({"message": "Login failed due to a server error", "error": str(e)}), 500


@app.route("/api/auth/me", methods=["GET"])
@token_required
def get_current_user_info(current_user):
    return jsonify({
        "status": "authenticated",
        "user": current_user
    }), 200


# --------------------------------------------------
# STUDENT & PROFESSIONAL PROFILES
# --------------------------------------------------

@app.route("/api/students/<int:student_id>/profile", methods=["GET"])
@token_required
def get_profile(current_user, student_id):
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                p.*,
                s.full_name,
                s.email,
                s.role,
                s.status,
                s.user_category AS student_user_category
            FROM students s
            LEFT JOIN student_profiles p ON s.student_id = p.student_id
            WHERE s.student_id = %s
            ORDER BY p.profile_id DESC
            LIMIT 1
            """,
            (student_id,)
        )
        record = cursor.fetchone()
        cursor.close()
        connection.close()

        if not record:
            return jsonify({"message": "Student not found"}), 404

        # Clean JSON serializations
        if record.get("date_of_birth"):
            record["date_of_birth"] = str(record["date_of_birth"])
        if record.get("academic_performance") is not None:
            record["academic_performance"] = float(record["academic_performance"])
        if record.get("experience_years") is not None:
            record["experience_years"] = float(record["experience_years"])
        if record.get("created_at"):
            record["created_at"] = str(record["created_at"])
        if record.get("updated_at"):
            record["updated_at"] = str(record["updated_at"])

        has_profile = record.get("profile_id") is not None

        return jsonify({
            "message": "Profile retrieved successfully",
            "has_profile": has_profile,
            "profile": record
        }), 200

    except Exception as e:
        return jsonify({"message": "Failed to retrieve student profile", "error": str(e)}), 500


@app.route("/api/students/<int:student_id>/profile", methods=["POST"])
@token_required
def upsert_profile(current_user, student_id):
    try:
        data = request.get_json()
        if not data:
            return jsonify({"message": "Request body is required"}), 400

        phone = (data.get("phone") or "").strip()
        date_of_birth = data.get("date_of_birth") or None
        education = (data.get("education") or "").strip()
        user_category = (data.get("user_category") or current_user.get("user_category") or "school").strip().lower()
        current_occupation = (data.get("current_occupation") or "").strip()
        degree_major = (data.get("degree_major") or "").strip()
        institution_or_company = (data.get("institution_or_company") or "").strip()
        skills = (data.get("skills") or "").strip()
        interests = (data.get("interests") or "").strip()
        career_preferences = (data.get("career_preferences") or "").strip()
        certifications = (data.get("certifications") or "").strip()
        preferred_work_environment = (data.get("preferred_work_environment") or "").strip()

        # Validate experience
        exp_raw = data.get("experience_years")
        try:
            experience_years = float(exp_raw) if exp_raw not in (None, "") else 0.0
        except ValueError:
            experience_years = 0.0

        # Validate academic performance
        academic_performance = data.get("academic_performance")
        if academic_performance not in (None, ""):
            try:
                academic_performance = float(academic_performance)
                if academic_performance < 0 or academic_performance > 100:
                    return jsonify({"message": "Academic performance percentage must be between 0 and 100"}), 400
            except ValueError:
                return jsonify({"message": "Academic performance must be a valid numeric percentage"}), 400
        else:
            academic_performance = None

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("SELECT student_id FROM students WHERE student_id = %s", (student_id,))
        if not cursor.fetchone():
            cursor.close()
            connection.close()
            return jsonify({"message": "Student not found"}), 404

        # Update category on student record as well
        cursor.execute("UPDATE students SET user_category = %s WHERE student_id = %s", (user_category, student_id))

        cursor.execute("SELECT profile_id FROM student_profiles WHERE student_id = %s ORDER BY profile_id DESC LIMIT 1", (student_id,))
        existing_profile = cursor.fetchone()

        if existing_profile:
            profile_id = existing_profile["profile_id"]
            cursor.execute(
                """
                UPDATE student_profiles
                SET phone = %s,
                    date_of_birth = %s,
                    education = %s,
                    user_category = %s,
                    current_occupation = %s,
                    experience_years = %s,
                    degree_major = %s,
                    institution_or_company = %s,
                    skills = %s,
                    interests = %s,
                    academic_performance = %s,
                    career_preferences = %s,
                    certifications = %s,
                    preferred_work_environment = %s,
                    updated_at = NOW()
                WHERE profile_id = %s
                """,
                (
                    phone, date_of_birth, education, user_category, current_occupation,
                    experience_years, degree_major, institution_or_company, skills,
                    interests, academic_performance, career_preferences, certifications,
                    preferred_work_environment, profile_id
                )
            )
            message = "Profile updated successfully"
        else:
            cursor.execute(
                """
                INSERT INTO student_profiles
                (
                    student_id, phone, date_of_birth, education, user_category,
                    current_occupation, experience_years, degree_major, institution_or_company,
                    skills, interests, academic_performance, career_preferences,
                    certifications, preferred_work_environment, created_at, updated_at
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW(), NOW())
                """,
                (
                    student_id, phone, date_of_birth, education, user_category,
                    current_occupation, experience_years, degree_major, institution_or_company,
                    skills, interests, academic_performance, career_preferences,
                    certifications, preferred_work_environment
                )
            )
            profile_id = cursor.lastrowid
            message = "Profile created successfully"

        connection.commit()
        cursor.close()
        connection.close()

        return jsonify({
            "message": message,
            "profile_id": profile_id
        }), 200

    except Exception as e:
        return jsonify({"message": "Failed to save profile", "error": str(e)}), 500


# --------------------------------------------------
# ADAPTIVE ASSESSMENT
# --------------------------------------------------

@app.route("/api/assessment/questions", methods=["GET"])
def get_questions_api():
    try:
        user_group = request.args.get("category", "all")
        questions = get_assessment_questions(user_group)

        return jsonify({
            "status": "success",
            "categories": ASSESSMENT_CATEGORIES,
            "questions": questions
        }), 200

    except Exception as e:
        return jsonify({"message": "Failed to fetch assessment questions", "error": str(e)}), 500


@app.route("/api/assessments", methods=["POST"])
@token_required
def save_assessment(current_user):
    try:
        data = request.get_json()
        if not data:
            return jsonify({"message": "Request body is required"}), 400

        student_id = data.get("student_id") or current_user["student_id"]
        # Enforce IDOR
        if int(student_id) != int(current_user["student_id"]) and current_user.get("role") != "admin":
            return jsonify({"message": "Access denied"}), 403

        pathway = (data.get("pathway") or "general").strip()
        user_cat = (data.get("user_category") or current_user.get("user_category") or "school").strip()
        answers = data.get("answers", {})

        serialized_answers = json.dumps(answers)

        subjects = str(answers.get("primary_subject_strength") or answers.get("subjects") or "")
        interests = str(answers.get("interest_technology") or answers.get("interests") or "")
        strengths = str(answers.get("academic_performance_band") or answers.get("strengths") or "")
        problem_solving = str(answers.get("aptitude_problem_solving") or answers.get("problemSolving") or "")
        technology_interest = str(answers.get("interest_technology") or answers.get("technology") or "")
        work_style = str(answers.get("work_practical_vs_theory") or answers.get("workStyle") or "")
        skills = str(answers.get("skills") or "")
        career_goal = str(answers.get("career_priority_goal") or answers.get("careerGoal") or "")
        learning_style = str(answers.get("work_practical_vs_theory") or answers.get("learning") or "")
        future_goal = serialized_answers

        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO assessments
            (
                student_id, pathway, user_category, is_adaptive, subjects,
                interests, strengths, problem_solving, technology_interest,
                work_style, skills, career_goal, learning_style, future_goal, created_at
            )
            VALUES (%s, %s, %s, 1, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW())
            """,
            (
                student_id, pathway, user_cat, subjects, interests,
                strengths, problem_solving, technology_interest, work_style,
                skills, career_goal, learning_style, future_goal
            )
        )
        connection.commit()
        assessment_id = cursor.lastrowid
        cursor.close()
        connection.close()

        return jsonify({
            "message": "Assessment saved successfully",
            "assessment_id": assessment_id
        }), 201

    except Exception as e:
        return jsonify({"message": "Failed to save assessment", "error": str(e)}), 500


@app.route("/api/assessments/<int:student_id>", methods=["GET"])
@token_required
def get_assessment(current_user, student_id):
    try:
        profile, assessment = get_student_db_records(student_id)

        if not assessment:
            return jsonify({
                "message": "No assessment records found for this student",
                "has_assessment": False
            }), 404

        return jsonify({
            "message": "Assessment retrieved successfully",
            "has_assessment": True,
            "assessment": assessment
        }), 200

    except Exception as e:
        return jsonify({"message": "Failed to retrieve assessment", "error": str(e)}), 500


# --------------------------------------------------
# RECOMMENDATIONS, SKILL GAP, ROADMAP
# --------------------------------------------------

@app.route("/api/recommendations/<int:student_id>", methods=["GET"])
@token_required
def get_recommendations_api(current_user, student_id):
    try:
        profile, assessment = get_student_db_records(student_id)

        if not assessment:
            education_level = (profile.get("education") if profile else None) or "12th"
            empty_recs = generate_recommendations(profile, {"pathway": education_level, "answers": {}, "user_category": current_user.get("user_category")})
            return jsonify({
                "has_assessment": False,
                "message": "Career assessment not completed yet. Showing exploratory guidance based on standard curriculum.",
                "data": empty_recs
            }), 200

        recs = generate_recommendations(profile, assessment)

        return jsonify({
            "has_assessment": True,
            "message": "Recommendations generated successfully based on assessment and profile.",
            "data": recs
        }), 200

    except Exception as e:
        return jsonify({"message": "Failed to generate career recommendations", "error": str(e)}), 500


@app.route("/api/skill-gap/<int:student_id>", methods=["GET"])
@token_required
def get_skill_gap_api(current_user, student_id):
    try:
        target_id = request.args.get("career_id")
        profile, assessment = get_student_db_records(student_id)

        if not assessment and not profile:
            return jsonify({
                "has_assessment": False,
                "message": "Please complete your profile or assessment to view personalized skill gap analysis.",
                "data": {
                    "selected_career": "Assessment Required",
                    "skills_analysis": [],
                    "recommended_learning": []
                }
            }), 200

        gap_data = analyze_skill_gap(profile, assessment, target_id, student_id=student_id)

        return jsonify({
            "has_assessment": assessment is not None,
            "message": "Skill gap analysis completed",
            "data": gap_data
        }), 200

    except Exception as e:
        return jsonify({"message": "Failed to generate skill gap analysis", "error": str(e)}), 500


@app.route("/api/career-roadmap/<int:student_id>", methods=["GET"])
@token_required
def get_career_roadmap_api(current_user, student_id):
    try:
        target_id = request.args.get("career_id")
        profile, assessment = get_student_db_records(student_id)

        if not assessment and not profile:
            return jsonify({
                "has_assessment": False,
                "message": "Please complete assessment to generate your personalized career roadmap.",
                "data": {
                    "target_career": "Assessment Required",
                    "category": "General",
                    "stages": []
                }
            }), 200

        roadmap_data = generate_career_roadmap(profile, assessment, target_id, student_id=student_id)

        return jsonify({
            "has_assessment": assessment is not None,
            "message": "Career roadmap generated successfully",
            "data": roadmap_data
        }), 200

    except Exception as e:
        return jsonify({"message": "Failed to generate career roadmap", "error": str(e)}), 500


# --------------------------------------------------
# MYSQL ROADMAP PROGRESS PERSISTENCE
# --------------------------------------------------

@app.route("/api/career-roadmap/progress/<int:student_id>", methods=["GET"])
@token_required
def get_roadmap_progress(current_user, student_id):
    try:
        career_id = request.args.get("career_id")
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        if career_id:
            cursor.execute(
                """
                SELECT stage_number, task_index, is_completed, target_date, notes
                FROM user_roadmap_progress
                WHERE student_id = %s AND career_id = %s
                """,
                (student_id, career_id)
            )
        else:
            cursor.execute(
                """
                SELECT career_id, stage_number, task_index, is_completed, target_date, notes
                FROM user_roadmap_progress
                WHERE student_id = %s
                """,
                (student_id,)
            )

        rows = cursor.fetchall()
        cursor.close()
        conn.close()

        completed_stages = list(set([r["stage_number"] for r in rows if r["is_completed"] == 1]))

        return jsonify({
            "status": "success",
            "progress_items": rows,
            "completed_stages": completed_stages
        }), 200

    except Exception as e:
        return jsonify({"message": "Failed to retrieve roadmap progress", "error": str(e)}), 500


@app.route("/api/career-roadmap/progress", methods=["POST"])
@token_required
def save_roadmap_progress(current_user):
    try:
        data = request.get_json()
        student_id = data.get("student_id") or current_user["student_id"]
        if int(student_id) != int(current_user["student_id"]) and current_user.get("role") != "admin":
            return jsonify({"message": "Access denied"}), 403

        career_id = data.get("career_id")
        stage_number = data.get("stage_number")
        task_index = data.get("task_index", 0)
        is_completed = 1 if data.get("is_completed") else 0
        target_date = data.get("target_date") or None
        notes = (data.get("notes") or "").strip()

        if not career_id or stage_number is None:
            return jsonify({"message": "career_id and stage_number are required"}), 400

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            """
            INSERT INTO user_roadmap_progress
            (student_id, career_id, stage_number, task_index, is_completed, target_date, notes, updated_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, NOW())
            ON DUPLICATE KEY UPDATE
                is_completed = VALUES(is_completed),
                target_date = VALUES(target_date),
                notes = VALUES(notes),
                updated_at = NOW()
            """,
            (student_id, career_id, stage_number, task_index, is_completed, target_date, notes)
        )
        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({
            "status": "success",
            "message": "Roadmap stage progress saved to database successfully."
        }), 200

    except Exception as e:
        return jsonify({"message": "Failed to update roadmap progress", "error": str(e)}), 500


# --------------------------------------------------
# SAVED CAREER GOALS
# --------------------------------------------------

@app.route("/api/career-goals/<int:student_id>", methods=["GET"])
@token_required
def get_saved_goals(current_user, student_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT goal_id, student_id, career_id, career_title, category, match_percentage, notes, saved_at
            FROM saved_career_goals
            WHERE student_id = %s
            ORDER BY goal_id DESC
            """,
            (student_id,)
        )
        goals = cursor.fetchall()
        cursor.close()
        conn.close()

        for g in goals:
            if g.get("saved_at"):
                g["saved_at"] = str(g["saved_at"])

        return jsonify({"status": "success", "goals": goals}), 200

    except Exception as e:
        return jsonify({"message": "Failed to fetch saved goals", "error": str(e)}), 500


@app.route("/api/career-goals", methods=["POST"])
@token_required
def add_saved_goal(current_user):
    try:
        data = request.get_json()
        student_id = data.get("student_id") or current_user["student_id"]
        career_id = data.get("career_id")
        career_title = data.get("career_title") or "Target Career"
        category = data.get("category") or "General"
        match_percentage = data.get("match_percentage")
        notes = data.get("notes") or ""

        if not career_id:
            return jsonify({"message": "career_id is required"}), 400

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO saved_career_goals
            (student_id, career_id, career_title, category, match_percentage, notes, saved_at)
            VALUES (%s, %s, %s, %s, %s, %s, NOW())
            ON DUPLICATE KEY UPDATE
                career_title = VALUES(career_title),
                category = VALUES(category),
                match_percentage = VALUES(match_percentage),
                notes = VALUES(notes)
            """,
            (student_id, career_id, career_title, category, match_percentage, notes)
        )
        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({"message": f"Career '{career_title}' added to your goals!"}), 201

    except Exception as e:
        return jsonify({"message": "Failed to save career goal", "error": str(e)}), 500


@app.route("/api/career-goals/<int:goal_id>", methods=["DELETE"])
@token_required
def delete_saved_goal(current_user, goal_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "DELETE FROM saved_career_goals WHERE goal_id = %s AND student_id = %s",
            (goal_id, current_user["student_id"])
        )
        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({"message": "Career goal removed successfully"}), 200

    except Exception as e:
        return jsonify({"message": "Failed to remove career goal", "error": str(e)}), 500


# --------------------------------------------------
# CAREER COMPARISON
# --------------------------------------------------

@app.route("/api/careers/compare", methods=["POST"])
def compare_careers_endpoint():
    try:
        data = request.get_json() or {}
        career_ids = data.get("career_ids", [])
        if not career_ids:
            return jsonify({"message": "career_ids list is required (2-3 IDs)"}), 400

        comparison = compare_careers(career_ids)
        return jsonify({
            "status": "success",
            "comparison": comparison
        }), 200

    except Exception as e:
        return jsonify({"message": "Comparison failed", "error": str(e)}), 500


# --------------------------------------------------
# USER FEEDBACK
# --------------------------------------------------

@app.route("/api/feedback", methods=["POST"])
@token_required
def submit_feedback(current_user):
    try:
        data = request.get_json() or {}
        student_id = current_user["student_id"]
        career_id = data.get("career_id", "general")
        rating = int(data.get("rating", 5))
        helpfulness = data.get("helpfulness_rating")
        feedback_text = (data.get("feedback_text") or "").strip()

        if rating < 1 or rating > 5:
            return jsonify({"message": "Rating must be between 1 and 5"}), 400

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO user_feedback
            (student_id, career_id, rating, helpfulness_rating, feedback_text, submitted_at)
            VALUES (%s, %s, %s, %s, %s, NOW())
            """,
            (student_id, career_id, rating, helpfulness, feedback_text)
        )
        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({"message": "Thank you for your feedback! It helps improve our guidance system."}), 201

    except Exception as e:
        return jsonify({"message": "Failed to submit feedback", "error": str(e)}), 500


# --------------------------------------------------
# PDF CAREER GUIDANCE REPORT DOWNLOAD
# --------------------------------------------------

@app.route("/api/reports/career-guidance-pdf/<int:student_id>", methods=["GET"])
@token_required
def download_career_pdf(current_user, student_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT student_id, full_name, email, role, user_category FROM students WHERE student_id = %s", (student_id,))
        student_data = cursor.fetchone()
        cursor.close()
        conn.close()

        if not student_data:
            return jsonify({"message": "Student record not found"}), 404

        profile, assessment = get_student_db_records(student_id)
        recommendations = generate_recommendations(profile, assessment)
        skill_gap = analyze_skill_gap(profile, assessment)
        roadmap = generate_career_roadmap(profile, assessment)

        pdf_bytes = generate_career_pdf(
            student_data=student_data,
            profile_data=profile,
            assessment_data=assessment,
            recommendations_data=recommendations,
            skill_gap_data=skill_gap,
            roadmap_data=roadmap
        )

        filename = f"CareerGuidance_Report_{student_data['full_name'].replace(' ', '_')}.pdf"

        return Response(
            pdf_bytes,
            mimetype="application/pdf",
            headers={"Content-Disposition": f"attachment;filename={filename}"}
        )

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"message": "Failed to generate PDF career report", "error": str(e)}), 500


# --------------------------------------------------
# STUDENT & USER DASHBOARD SUMMARY
# --------------------------------------------------

@app.route("/api/students/<int:student_id>/dashboard", methods=["GET"])
@token_required
def get_dashboard(current_user, student_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT student_id, full_name, email, role, user_category, created_at FROM students WHERE student_id = %s", (student_id,))
        student = cursor.fetchone()

        # Check saved goals count
        cursor.execute("SELECT COUNT(*) AS goal_count FROM saved_career_goals WHERE student_id = %s", (student_id,))
        goals_count = cursor.fetchone()["goal_count"]

        # Check roadmap progress
        cursor.execute(
            """
            SELECT COUNT(DISTINCT stage_number) AS completed_stages
            FROM user_roadmap_progress
            WHERE student_id = %s AND is_completed = 1
            """,
            (student_id,)
        )
        stages_completed = cursor.fetchone()["completed_stages"]

        cursor.close()
        conn.close()

        if not student:
            return jsonify({"message": "Student not found"}), 404

        profile, assessment = get_student_db_records(student_id)

        # Profile completion percentage
        profile_fields = [
            "phone", "date_of_birth", "education", "skills",
            "interests", "academic_performance", "career_preferences"
        ]
        completed_fields = 0
        if profile:
            for field in profile_fields:
                val = profile.get(field)
                if val not in (None, ""):
                    completed_fields += 1
        profile_pct = int(round((completed_fields / len(profile_fields)) * 100))

        # Recommendations summary
        recs = generate_recommendations(profile, assessment)
        top_rec = recs.get("top_recommendation")

        # Skill gap priorities
        skill_gap = analyze_skill_gap(profile, assessment)
        priority_skills = [
            s for s in skill_gap.get("skills_analysis", [])
            if s.get("status_code") in ["priority", "developing"]
        ][:3]

        return jsonify({
            "student": {
                "student_id": student["student_id"],
                "full_name": student["full_name"],
                "email": student["email"],
                "role": student.get("role", "student"),
                "user_category": student.get("user_category", "school"),
                "created_at": str(student["created_at"])
            },
            "profile_status": {
                "completed": profile is not None and profile_pct >= 75,
                "percentage": profile_pct,
                "education_level": profile.get("education") if profile else None,
                "academic_performance": float(profile.get("academic_performance")) if (profile and profile.get("academic_performance") is not None) else None,
                "experience_years": float(profile.get("experience_years")) if (profile and profile.get("experience_years") is not None) else 0.0
            },
            "assessment_status": {
                "completed": assessment is not None,
                "pathway": assessment.get("pathway") if assessment else None,
                "completed_at": assessment.get("created_at") if assessment else None
            },
            "top_recommendation": {
                "title": top_rec["title"] if top_rec else None,
                "category": top_rec["category"] if top_rec else None,
                "match_percentage": top_rec.get("suitability_score", top_rec.get("match_percentage")) if top_rec else None,
                "match_level": top_rec["match_level"] if top_rec else None,
                "next_step": top_rec.get("next_educational_step") if top_rec else None
            } if top_rec else None,
            "priority_skills": priority_skills,
            "goals_count": goals_count,
            "stages_completed": stages_completed
        }), 200

    except Exception as e:
        return jsonify({"message": "Failed to load dashboard data", "error": str(e)}), 500


# --------------------------------------------------
# ADMIN PANEL MODULES (RBAC ENFORCED)
# --------------------------------------------------

@app.route("/api/admin/overview", methods=["GET"])
@token_required
@admin_required
def admin_overview(current_user):
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # 1. Total users
        cursor.execute("SELECT COUNT(*) AS total_users FROM students")
        total_users = cursor.fetchone()["total_users"]

        # 2. Users by category
        cursor.execute("SELECT user_category, COUNT(*) AS count FROM students GROUP BY user_category")
        category_counts = cursor.fetchall()

        # 3. Total assessments
        cursor.execute("SELECT COUNT(*) AS total_assessments FROM assessments")
        total_assessments = cursor.fetchone()["total_assessments"]

        # 4. Total goals saved
        cursor.execute("SELECT COUNT(*) AS total_goals FROM saved_career_goals")
        total_goals = cursor.fetchone()["total_goals"]

        # 5. Recent registrations
        cursor.execute(
            """
            SELECT student_id, full_name, email, role, status, user_category, created_at
            FROM students
            ORDER BY student_id DESC
            LIMIT 5
            """
        )
        recent_users = cursor.fetchall()
        for u in recent_users:
            u["created_at"] = str(u["created_at"])

        # 6. Recent assessments
        cursor.execute(
            """
            SELECT a.assessment_id, a.student_id, a.pathway, a.user_category, a.created_at, s.full_name
            FROM assessments a
            JOIN students s ON a.student_id = s.student_id
            ORDER BY a.assessment_id DESC
            LIMIT 5
            """
        )
        recent_assessments = cursor.fetchall()
        for a in recent_assessments:
            a["created_at"] = str(a["created_at"])

        # 7. Model Version
        cursor.execute(
            """
            SELECT version_tag, model_type, dataset_source, train_accuracy, val_accuracy, macro_f1, created_at
            FROM model_versions
            WHERE is_active = 1
            ORDER BY version_id DESC
            LIMIT 1
            """
        )
        active_model = cursor.fetchone()
        if active_model and active_model.get("created_at"):
            active_model["created_at"] = str(active_model["created_at"])

        cursor.close()
        conn.close()

        return jsonify({
            "status": "success",
            "stats": {
                "total_users": total_users,
                "total_assessments": total_assessments,
                "total_goals": total_goals,
                "category_counts": category_counts,
                "recent_users": recent_users,
                "recent_assessments": recent_assessments,
                "active_model": active_model
            }
        }), 200

    except Exception as e:
        return jsonify({"message": "Failed to fetch admin overview", "error": str(e)}), 500


@app.route("/api/admin/users", methods=["GET"])
@token_required
@admin_required
def admin_get_users(current_user):
    try:
        search = (request.args.get("search") or "").strip().lower()
        cat = request.args.get("category")
        role = request.args.get("role")
        status = request.args.get("status")

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        query = """
            SELECT s.student_id, s.full_name, s.email, s.role, s.status, s.user_category, s.created_at,
                   (SELECT COUNT(*) FROM assessments a WHERE a.student_id = s.student_id) AS assessments_count,
                   p.education, p.academic_performance
            FROM students s
            LEFT JOIN student_profiles p ON s.student_id = p.student_id
            WHERE 1=1
        """
        params = []

        if search:
            query += " AND (LOWER(s.full_name) LIKE %s OR LOWER(s.email) LIKE %s)"
            params.extend([f"%{search}%", f"%{search}%"])
        if cat:
            query += " AND s.user_category = %s"
            params.append(cat)
        if role:
            query += " AND s.role = %s"
            params.append(role)
        if status:
            query += " AND s.status = %s"
            params.append(status)

        query += " ORDER BY s.student_id DESC"
        cursor.execute(query, tuple(params))
        users = cursor.fetchall()
        cursor.close()
        conn.close()

        for u in users:
            if u.get("created_at"):
                u["created_at"] = str(u["created_at"])
            if u.get("academic_performance") is not None:
                u["academic_performance"] = float(u["academic_performance"])

        return jsonify({"status": "success", "users": users, "total": len(users)}), 200

    except Exception as e:
        return jsonify({"message": "Failed to fetch users", "error": str(e)}), 500


@app.route("/api/admin/users/<int:target_user_id>/status", methods=["PUT"])
@token_required
@admin_required
def admin_toggle_user_status(current_user, target_user_id):
    try:
        data = request.get_json() or {}
        new_status = data.get("status")

        if new_status not in ["active", "inactive"]:
            return jsonify({"message": "Invalid status value (must be 'active' or 'inactive')"}), 400

        # Prevent admin from deactivating themselves
        if int(target_user_id) == int(current_user["student_id"]):
            return jsonify({"message": "Action denied: You cannot deactivate your own administrative account."}), 400

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("UPDATE students SET status = %s WHERE student_id = %s", (new_status, target_user_id))
        conn.commit()

        # Audit log
        cursor.execute(
            """
            INSERT INTO admin_audit_logs (admin_id, admin_email, action, target_type, target_id, details)
            VALUES (%s, %s, %s, 'user', %s, %s)
            """,
            (current_user["student_id"], current_user["email"], "UPDATE_USER_STATUS", str(target_user_id), f"Changed status to {new_status}")
        )
        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({"message": f"User account status updated to '{new_status}'."}), 200

    except Exception as e:
        return jsonify({"message": "Failed to update user status", "error": str(e)}), 500


@app.route("/api/admin/users/<int:target_user_id>/role", methods=["PUT"])
@token_required
@admin_required
def admin_update_user_role(current_user, target_user_id):
    try:
        data = request.get_json() or {}
        new_role = data.get("role")

        if new_role not in ["student", "admin"]:
            return jsonify({"message": "Invalid role (must be 'student' or 'admin')"}), 400

        # Prevent admin from demoting themselves
        if int(target_user_id) == int(current_user["student_id"]) and new_role != "admin":
            return jsonify({"message": "Action denied: You cannot revoke your own administrator privileges."}), 400

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Check total admins before demoting
        if new_role == "student":
            cursor.execute("SELECT COUNT(*) AS admin_count FROM students WHERE role = 'admin' AND status = 'active'")
            count = cursor.fetchone()["admin_count"]
            if count <= 1:
                cursor.close()
                conn.close()
                return jsonify({"message": "Action denied: Cannot remove the last active administrator."}), 400

        cursor.execute("UPDATE students SET role = %s WHERE student_id = %s", (new_role, target_user_id))

        # Audit log
        cursor.execute(
            """
            INSERT INTO admin_audit_logs (admin_id, admin_email, action, target_type, target_id, details)
            VALUES (%s, %s, %s, 'user', %s, %s)
            """,
            (current_user["student_id"], current_user["email"], "UPDATE_USER_ROLE", str(target_user_id), f"Changed role to {new_role}")
        )
        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({"message": f"User role updated to '{new_role}'."}), 200

    except Exception as e:
        return jsonify({"message": "Failed to update role", "error": str(e)}), 500


@app.route("/api/admin/careers", methods=["GET"])
@token_required
@admin_required
def admin_get_careers(current_user):
    try:
        # Return complete list of careers
        career_list = []
        for c_id, item in ALL_PATHWAYS_DICT.items():
            career_list.append({
                "id": item["id"],
                "title": item["title"],
                "category": item["category"],
                "target_user_group": item.get("target_user_group", "all"),
                "prerequisites": item.get("prerequisites", ""),
                "core_skills": [s["name"] for s in item.get("core_skills", [])],
                "stages_count": len(item.get("roadmap_stages", []))
            })

        return jsonify({"status": "success", "careers": career_list, "total": len(career_list)}), 200

    except Exception as e:
        return jsonify({"message": "Failed to list careers", "error": str(e)}), 500


@app.route("/api/admin/models", methods=["GET"])
@token_required
@admin_required
def admin_get_models(current_user):
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT version_id, version_tag, model_type, dataset_source, training_samples,
                   train_accuracy, val_accuracy, macro_f1, metrics_json, file_path, is_active, created_at
            FROM model_versions
            ORDER BY version_id DESC
            """
        )
        versions = cursor.fetchall()

        cursor.execute("SELECT COUNT(*) AS total_predictions FROM assessments")
        pred_row = cursor.fetchone()
        total_predictions = pred_row["total_predictions"] if pred_row else 0

        cursor.close()
        conn.close()

        bundle = None
        for v in versions:
            if v.get("created_at"):
                v["created_at"] = str(v["created_at"])
            if v.get("train_accuracy") is not None:
                v["train_accuracy"] = float(v["train_accuracy"])
            if v.get("val_accuracy") is not None:
                v["val_accuracy"] = float(v["val_accuracy"])
            if v.get("macro_f1") is not None:
                v["macro_f1"] = float(v["macro_f1"])

            raw_metrics = {}
            if v.get("metrics_json"):
                try:
                    raw_metrics = json.loads(v["metrics_json"])
                except Exception:
                    raw_metrics = {}

            # Enrich metrics if needed
            if v.get("is_active") == 1:
                if bundle is None:
                    try:
                        bundle = get_model_bundle()
                    except Exception:
                        bundle = None
                v["metrics"] = enrich_model_metadata(raw_metrics, bundle)
            else:
                v["metrics"] = enrich_model_metadata(raw_metrics, None)

            # Bubble up top-level properties
            v["dataset_type"] = v["metrics"].get("dataset_type", "Synthetic")
            v["top3_accuracy"] = v["metrics"].get("top3_accuracy", None)
            v["macro_precision"] = v["metrics"].get("macro_precision", None)
            v["macro_recall"] = v["metrics"].get("macro_recall", None)

        return jsonify({
            "status": "success",
            "model_versions": versions,
            "total_predictions": total_predictions
        }), 200

    except Exception as e:
        return jsonify({"message": "Failed to fetch model versions", "error": str(e)}), 500


@app.route("/api/admin/models/activity-history", methods=["GET"])
@token_required
@admin_required
def admin_model_activity_history(current_user):
    """
    Date-based retrieval of model activities, evaluations, predictions, and audit actions.
    Does not load historical records by default; administrator must specify a date.
    """
    try:
        date_str = request.args.get("date", "").strip()
        if not date_str:
            return jsonify({
                "status": "success",
                "date": None,
                "message": "Please select a date to fetch model activities.",
                "has_searched": False,
                "activities": [],
                "summary": {
                    "training_count": 0,
                    "audit_count": 0,
                    "assessment_count": 0,
                    "prediction_count": 0
                }
            }), 200

        try:
            target_date = datetime.strptime(date_str, "%Y-%m-%d").date()
        except ValueError:
            return jsonify({"message": "Invalid date format. Expected YYYY-MM-DD."}), 400

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # 1. Model training and evaluation records on the selected date
        cursor.execute(
            """
            SELECT version_id, version_tag, model_type, dataset_source, training_samples,
                   train_accuracy, val_accuracy, macro_f1, is_active, created_at
            FROM model_versions
            WHERE DATE(created_at) = %s
            ORDER BY version_id DESC
            """,
            (target_date,)
        )
        model_versions_on_date = cursor.fetchall()

        # 2. Model-related administrative audit logs on the selected date
        cursor.execute(
            """
            SELECT log_id, admin_email, action, target_type, target_id, details, created_at
            FROM admin_audit_logs
            WHERE DATE(created_at) = %s AND (target_type = 'model' OR action LIKE '%%MODEL%%')
            ORDER BY log_id DESC
            """,
            (target_date,)
        )
        audit_logs_on_date = cursor.fetchall()

        # 3. Student assessment completions and ML predictions generated on the selected date
        cursor.execute(
            """
            SELECT COUNT(*) AS assessment_count,
                   COUNT(DISTINCT student_id) AS student_count
            FROM assessments
            WHERE DATE(created_at) = %s
            """,
            (target_date,)
        )
        assess_row = cursor.fetchone() or {"assessment_count": 0, "student_count": 0}
        assessment_count = assess_row["assessment_count"] or 0
        student_count = assess_row["student_count"] or 0

        # 4. Pathway predictions generated on the selected date
        cursor.execute(
            """
            SELECT pathway, COUNT(*) AS count
            FROM assessments
            WHERE DATE(created_at) = %s AND pathway IS NOT NULL AND pathway != ''
            GROUP BY pathway
            ORDER BY count DESC
            """,
            (target_date,)
        )
        pathway_predictions = cursor.fetchall()

        cursor.close()
        conn.close()

        # Format records
        formatted_activities = []

        for mv in model_versions_on_date:
            acc_val = float(mv["val_accuracy"]) * 100 if mv.get("val_accuracy") is not None else 0.0
            f1_val = float(mv["macro_f1"]) if mv.get("macro_f1") is not None else 0.0
            time_part = str(mv["created_at"]).split(" ")[-1][:8] if " " in str(mv["created_at"]) else ""
            formatted_activities.append({
                "id": f"mv-{mv['version_id']}",
                "timestamp": str(mv["created_at"]),
                "time": time_part,
                "category": "Model Training",
                "action": f"Model Trained ({mv['version_tag']})",
                "details": f"Test Acc: {acc_val:.1f}%, F1: {f1_val:.4f}, Samples: {mv.get('training_samples') or 2400}",
                "status": "Active" if mv.get("is_active") == 1 else "Archived",
                "badge_class": "badge bg-success" if mv.get("is_active") == 1 else "badge bg-secondary"
            })

        for al in audit_logs_on_date:
            time_part = str(al["created_at"]).split(" ")[-1][:8] if " " in str(al["created_at"]) else ""
            formatted_activities.append({
                "id": f"log-{al['log_id']}",
                "timestamp": str(al["created_at"]),
                "time": time_part,
                "category": "Admin Activity",
                "action": al["action"].replace("_", " ").title(),
                "details": al.get("details") or f"Admin: {al.get('admin_email')}",
                "status": "Executed",
                "badge_class": "badge bg-info text-dark"
            })

        if assessment_count > 0:
            formatted_activities.append({
                "id": f"assess-{date_str}",
                "timestamp": f"{date_str} 23:59:59",
                "time": "Daily Summary",
                "category": "Predictions & Assessments",
                "action": f"{assessment_count} Career Predictions Generated",
                "details": f"{student_count} unique candidates evaluated across {len(pathway_predictions)} distinct pathways.",
                "status": "Live Serving",
                "badge_class": "badge bg-primary"
            })

        # Sort chronological
        formatted_activities.sort(key=lambda x: x["timestamp"], reverse=True)

        return jsonify({
            "status": "success",
            "date": str(target_date),
            "has_searched": True,
            "summary": {
                "training_count": len(model_versions_on_date),
                "audit_count": len(audit_logs_on_date),
                "assessment_count": assessment_count,
                "prediction_count": assessment_count,
                "unique_students": student_count
            },
            "pathway_predictions": pathway_predictions,
            "activities": formatted_activities
        }), 200

    except Exception as e:
        return jsonify({"message": "Failed to fetch model activity history", "error": str(e)}), 500


@app.route("/api/admin/analytics", methods=["GET"])
@token_required
@admin_required
def admin_analytics(current_user):
    """
    Date-based aggregated analytics for Admin Dashboard charts:
    - Student registrations over time
    - Assessment submissions & prediction activity over time
    - Most frequently recommended career pathways (distribution)
    - Filterable by 7d, 30d, 90d, or custom start_date/end_date
    """
    try:
        range_param = request.args.get("range", "30d").lower()
        now = datetime.now()

        if range_param == "7d":
            start_date = (now - timedelta(days=7)).date()
            end_date = now.date()
        elif range_param == "90d":
            start_date = (now - timedelta(days=90)).date()
            end_date = now.date()
        elif range_param == "custom":
            start_str = request.args.get("start_date", "").strip()
            end_str = request.args.get("end_date", "").strip()
            try:
                start_date = datetime.strptime(start_str, "%Y-%m-%d").date()
                end_date = datetime.strptime(end_str, "%Y-%m-%d").date()
            except Exception:
                start_date = (now - timedelta(days=30)).date()
                end_date = now.date()
        else: # 30d default
            range_param = "30d"
            start_date = (now - timedelta(days=30)).date()
            end_date = now.date()

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # 1. Total Student Counts
        cursor.execute("SELECT COUNT(*) AS total FROM students")
        total_students = cursor.fetchone()["total"]

        cursor.execute("SELECT COUNT(*) AS total FROM students WHERE status = 'active'")
        active_students = cursor.fetchone()["total"]

        cursor.execute("SELECT COUNT(*) AS total FROM students WHERE status != 'active'")
        inactive_students = cursor.fetchone()["total"]

        cursor.execute(
            """
            SELECT user_category, COUNT(*) AS count
            FROM students
            GROUP BY user_category
            ORDER BY count DESC
            """
        )
        category_distribution = cursor.fetchall()

        cursor.execute(
            """
            SELECT COUNT(*) AS total FROM students
            WHERE DATE(created_at) >= %s AND DATE(created_at) <= %s
            """,
            (start_date, end_date)
        )
        new_registrations_in_range = cursor.fetchone()["total"]

        cursor.execute("SELECT COUNT(DISTINCT student_id) AS total FROM assessments")
        students_completed_assessment_all_time = cursor.fetchone()["total"]

        cursor.execute(
            """
            SELECT COUNT(DISTINCT student_id) AS total FROM assessments
            WHERE DATE(created_at) >= %s AND DATE(created_at) <= %s
            """,
            (start_date, end_date)
        )
        students_completed_assessment_in_range = cursor.fetchone()["total"]

        # 2. Total Assessments in Range & All Time
        cursor.execute("SELECT COUNT(*) AS total FROM assessments")
        total_assessments_all_time = cursor.fetchone()["total"]

        cursor.execute(
            """
            SELECT COUNT(*) AS total FROM assessments
            WHERE DATE(created_at) >= %s AND DATE(created_at) <= %s
            """,
            (start_date, end_date)
        )
        total_assessments_in_range = cursor.fetchone()["total"]

        # 3. Assessment Submissions Over Time (Daily within Range)
        cursor.execute(
            """
            SELECT DATE(created_at) AS date, COUNT(*) AS count
            FROM assessments
            WHERE DATE(created_at) >= %s AND DATE(created_at) <= %s
            GROUP BY DATE(created_at)
            ORDER BY date ASC
            """,
            (start_date, end_date)
        )
        assessment_trend_rows = cursor.fetchall()
        assessment_trends = [
            {"date": str(r["date"]), "count": r["count"]} for r in assessment_trend_rows
        ]

        # 4. Student Registrations Over Time (Daily within Range)
        cursor.execute(
            """
            SELECT DATE(created_at) AS date, COUNT(*) AS count
            FROM students
            WHERE DATE(created_at) >= %s AND DATE(created_at) <= %s
            GROUP BY DATE(created_at)
            ORDER BY date ASC
            """,
            (start_date, end_date)
        )
        reg_trend_rows = cursor.fetchall()
        registration_trends = [
            {"date": str(r["date"]), "count": r["count"]} for r in reg_trend_rows
        ]

        # 5. Career Pathway Distribution (Top Recommended in Range and All Time)
        cursor.execute(
            """
            SELECT pathway, COUNT(*) AS count
            FROM assessments
            WHERE pathway IS NOT NULL AND pathway != ''
            GROUP BY pathway
            ORDER BY count DESC
            LIMIT 10
            """
        )
        top_careers_all = cursor.fetchall()

        cursor.execute(
            """
            SELECT pathway, COUNT(*) AS count
            FROM assessments
            WHERE DATE(created_at) >= %s AND DATE(created_at) <= %s AND pathway IS NOT NULL AND pathway != ''
            GROUP BY pathway
            ORDER BY count DESC
            LIMIT 10
            """,
            (start_date, end_date)
        )
        top_careers_in_range = cursor.fetchall()

        cursor.close()
        conn.close()

        pending_assessments_count = max(0, total_students - students_completed_assessment_all_time)

        return jsonify({
            "status": "success",
            "range": range_param,
            "start_date": str(start_date),
            "end_date": str(end_date),
            "student_stats": {
                "total_registered": total_students,
                "active_students": active_students,
                "inactive_students": inactive_students,
                "new_in_range": new_registrations_in_range,
                "completed_assessments_all_time": students_completed_assessment_all_time,
                "completed_assessments_in_range": students_completed_assessment_in_range,
                "pending_assessments": pending_assessments_count
            },
            "category_distribution": category_distribution,
            "assessment_stats": {
                "total_all_time": total_assessments_all_time,
                "total_in_range": total_assessments_in_range,
                "completed_students": students_completed_assessment_all_time,
                "pending_students": pending_assessments_count,
                "daily_trends": assessment_trends
            },
            "registration_stats": {
                "daily_trends": registration_trends
            },
            "career_analytics": {
                "top_pathways": top_careers_in_range if len(top_careers_in_range) > 0 else top_careers_all
            }
        }), 200

    except Exception as e:
        return jsonify({"message": "Failed to fetch analytics", "error": str(e)}), 500


@app.route("/api/admin/students/by-date", methods=["GET"])
@token_required
@admin_required
def admin_get_students_by_date(current_user):
    """
    Retrieves students registered on a specific calendar date (YYYY-MM-DD).
    Uses parameterized query on created_at timestamp.
    """
    try:
        date_str = (request.args.get("date") or "").strip()
        if not date_str:
            return jsonify({
                "status": "success",
                "date": None,
                "has_searched": False,
                "total_students": 0,
                "students": [],
                "message": "Select a date to fetch registered students."
            }), 200

        try:
            target_date = datetime.strptime(date_str, "%Y-%m-%d").date()
        except ValueError:
            return jsonify({"message": "Invalid date format. Expected YYYY-MM-DD."}), 400

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT s.student_id, s.full_name, s.email, s.role, s.status, s.user_category, s.created_at,
                   (SELECT COUNT(*) FROM assessments a WHERE a.student_id = s.student_id) AS assessments_count
            FROM students s
            WHERE DATE(s.created_at) = %s
            ORDER BY s.student_id DESC
            """,
            (target_date,)
        )
        students = cursor.fetchall()
        cursor.close()
        conn.close()

        for s in students:
            if s.get("created_at"):
                s["created_at"] = str(s["created_at"])

        return jsonify({
            "status": "success",
            "date": str(target_date),
            "has_searched": True,
            "total_students": len(students),
            "students": students
        }), 200

    except Exception as e:
        return jsonify({"message": "Failed to fetch students by date", "error": str(e)}), 500


@app.route("/api/admin/models/train", methods=["POST"])
@token_required
@admin_required
def admin_trigger_training(current_user):
    try:
        data = request.get_json() or {}
        tag = (data.get("tag") or f"admin_train_{datetime.now(timezone.utc).strftime('%Y%m%d_%H%M%S')}").strip()

        # Build clean filename
        clean_tag = "".join(c if (c.isalnum() or c in ('_', '-')) else '_' for c in tag)
        new_model_filename = f"career_ml_model_{clean_tag}.joblib"
        new_model_path = os.path.join(MODEL_DIR, new_model_filename)

        # Train and validate pipeline
        metadata = train_and_evaluate_model(save_path=new_model_path, dataset_tag=tag)

        # Record in DB without auto-activating (is_active = 0)
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Get previous active model accuracy for comparison
        cursor.execute("SELECT val_accuracy FROM model_versions WHERE is_active = 1 LIMIT 1")
        active_row = cursor.fetchone()
        prev_accuracy = float(active_row["val_accuracy"]) if (active_row and active_row.get("val_accuracy") is not None) else None

        cursor.execute(
            """
            INSERT INTO model_versions
            (version_tag, model_type, dataset_source, training_samples, train_accuracy, val_accuracy, macro_f1, metrics_json, file_path, is_active, created_by, created_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 0, %s, NOW())
            """,
            (
                metadata["dataset_version"],
                metadata["model_type"],
                metadata["dataset_source"],
                metadata["train_samples"],
                metadata["train_accuracy"],
                metadata["test_accuracy"],
                metadata["macro_f1"],
                json.dumps(metadata),
                metadata["file_path"],
                current_user["student_id"]
            )
        )
        conn.commit()
        new_version_id = cursor.lastrowid

        # Audit log
        cursor.execute(
            """
            INSERT INTO admin_audit_logs (admin_id, admin_email, action, target_type, target_id, details)
            VALUES (%s, %s, 'RETRAIN_MODEL', 'model', %s, %s)
            """,
            (
                current_user["student_id"],
                current_user["email"],
                str(new_version_id),
                f"Trained new model '{tag}' (Test Acc: {metadata['test_accuracy']*100:.1f}%, F1: {metadata['macro_f1']:.4f}, Duration: {metadata.get('duration_seconds', 0)}s). Status: Inactive."
            )
        )
        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({
            "status": "success",
            "message": "Model trained and validated successfully. Status is inactive pending administrator confirmation.",
            "version_id": new_version_id,
            "prev_accuracy": prev_accuracy,
            "new_accuracy": metadata["test_accuracy"],
            "duration_seconds": metadata.get("duration_seconds", 0),
            "metadata": metadata
        }), 200

    except Exception as e:
        return jsonify({"message": "Model training failed", "error": str(e)}), 500


@app.route("/api/admin/models/activate", methods=["POST"])
@token_required
@admin_required
def admin_activate_model(current_user):
    try:
        data = request.get_json() or {}
        version_id = data.get("version_id")

        if not version_id:
            return jsonify({"message": "version_id is required"}), 400

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT version_id, file_path, version_tag FROM model_versions WHERE version_id = %s", (version_id,))
        target_version = cursor.fetchone()

        if not target_version:
            cursor.close()
            conn.close()
            return jsonify({"message": "Model version not found"}), 404

        # Verify target file exists
        target_path = target_version["file_path"]
        if not os.path.exists(target_path):
            base_dir = os.path.dirname(os.path.abspath(__file__))
            cand1 = os.path.abspath(os.path.join(base_dir, target_path))
            cand2 = os.path.abspath(os.path.join(base_dir, "..", target_path))
            if os.path.exists(cand1):
                target_path = cand1
            elif os.path.exists(cand2):
                target_path = cand2
            else:
                cursor.close()
                conn.close()
                return jsonify({"message": f"Model artifact not found at {target_version['file_path']}"}), 400

        cursor.execute("UPDATE model_versions SET is_active = 0")
        cursor.execute("UPDATE model_versions SET is_active = 1 WHERE version_id = %s", (version_id,))
        conn.commit()

        # Audit log
        cursor.execute(
            """
            INSERT INTO admin_audit_logs (admin_id, admin_email, action, target_type, target_id, details)
            VALUES (%s, %s, 'ACTIVATE_MODEL_VERSION', 'model', %s, %s)
            """,
            (current_user["student_id"], current_user["email"], str(version_id), f"Activated model version '{target_version['version_tag']}'")
        )
        conn.commit()
        cursor.close()
        conn.close()

        reload_model()

        return jsonify({
            "status": "success",
            "message": f"Model version '{target_version['version_tag']}' activated successfully."
        }), 200

    except Exception as e:
        return jsonify({"message": "Failed to activate model version", "error": str(e)}), 500


@app.route("/api/admin/feedback", methods=["GET"])
@token_required
@admin_required
def admin_get_feedback(current_user):
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT f.feedback_id, f.student_id, f.career_id, f.rating, f.helpfulness_rating,
                   f.feedback_text, f.submitted_at, s.full_name, s.email, s.user_category
            FROM user_feedback f
            JOIN students s ON f.student_id = s.student_id
            ORDER BY f.feedback_id DESC
            LIMIT 50
            """
        )
        feedbacks = cursor.fetchall()
        cursor.close()
        conn.close()

        for f in feedbacks:
            if f.get("submitted_at"):
                f["submitted_at"] = str(f["submitted_at"])

        return jsonify({"status": "success", "feedbacks": feedbacks, "total": len(feedbacks)}), 200

    except Exception as e:
        return jsonify({"message": "Failed to fetch feedback", "error": str(e)}), 500


# --------------------------------------------------
# RUN SERVER
# --------------------------------------------------

if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )