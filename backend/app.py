from flask import Flask, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from db import get_db_connection
import jwt
from datetime import datetime, timedelta

app = Flask(__name__)

JWT_SECRET = "career-guidance-secret-key"


@app.route("/")
def home():
    return "Intelligent Career Guidance System Backend is Running!"


@app.route("/test-db")
def test_db():
    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("SELECT DATABASE()")
        database = cursor.fetchone()

        cursor.close()
        connection.close()

        return f"MySQL Connected Successfully! Database: {database[0]}"

    except Exception as e:
        return f"MySQL Connection Failed: {str(e)}", 500


@app.route("/api/auth/register", methods=["POST"])
def register():
    try:
        data = request.get_json()

        full_name = data.get("full_name")
        email = data.get("email")
        password = data.get("password")

        if not full_name or not email or not password:
            return jsonify({
                "message": "All fields are required"
            }), 400

        password_hash = generate_password_hash(password)

        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO students (full_name, email, password_hash)
            VALUES (%s, %s, %s)
            """,
            (full_name, email, password_hash)
        )

        connection.commit()

        student_id = cursor.lastrowid

        cursor.close()
        connection.close()

        return jsonify({
            "message": "Student registered successfully",
            "student_id": student_id
        }), 201

    except Exception as e:
        return jsonify({
            "message": "Registration failed",
            "error": str(e)
        }), 500


@app.route("/api/auth/login", methods=["POST"])
def login():
    try:
        data = request.get_json()

        email = data.get("email")
        password = data.get("password")

        if not email or not password:
            return jsonify({
                "message": "Email and password are required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT student_id, full_name, email, password_hash
            FROM students
            WHERE email = %s
            """,
            (email,)
        )

        student = cursor.fetchone()

        cursor.close()
        connection.close()

        if not student:
            return jsonify({
                "message": "Invalid email or password"
            }), 401

        if not check_password_hash(student["password_hash"], password):
            return jsonify({
                "message": "Invalid email or password"
            }), 401

        token = jwt.encode(
            {
                "student_id": student["student_id"],
                "email": student["email"],
                "exp": datetime.utcnow() + timedelta(hours=24)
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
                "email": student["email"]
            }
        }), 200

    except Exception as e:
        return jsonify({
            "message": "Login failed",
            "error": str(e)
        }), 500


@app.route("/api/students/<int:student_id>/profile", methods=["POST"])
def create_profile(student_id):
    try:
        data = request.get_json()

        phone = data.get("phone")
        date_of_birth = data.get("date_of_birth")
        education = data.get("education")
        skills = data.get("skills")
        interests = data.get("interests")
        academic_performance = data.get("academic_performance")
        career_preferences = data.get("career_preferences")

        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO student_profiles
            (
                student_id,
                phone,
                date_of_birth,
                education,
                skills,
                interests,
                academic_performance,
                career_preferences
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                student_id,
                phone,
                date_of_birth,
                education,
                skills,
                interests,
                academic_performance,
                career_preferences
            )
        )

        connection.commit()

        profile_id = cursor.lastrowid

        cursor.close()
        connection.close()

        return jsonify({
            "message": "Student profile created successfully",
            "profile_id": profile_id
        }), 201

    except Exception as e:
        return jsonify({
            "message": "Profile creation failed",
            "error": str(e)
        }), 500


@app.route("/api/students/<int:student_id>/profile", methods=["GET"])
def get_profile(student_id):
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                profile_id,
                student_id,
                phone,
                date_of_birth,
                education,
                skills,
                interests,
                academic_performance,
                career_preferences,
                created_at,
                updated_at
            FROM student_profiles
            WHERE student_id = %s
            """,
            (student_id,)
        )

        profile = cursor.fetchone()

        cursor.close()
        connection.close()

        if not profile:
            return jsonify({
                "message": "Student profile not found"
            }), 404

        return jsonify({
            "message": "Student profile retrieved successfully",
            "profile": profile
        }), 200

    except Exception as e:
        return jsonify({
            "message": "Failed to retrieve profile",
            "error": str(e)
        }), 500


if __name__ == "__main__":
    app.run(debug=True)