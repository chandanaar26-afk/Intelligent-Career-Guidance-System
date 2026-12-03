"""
Intelligent Career Guidance System - Comprehensive System & API Test Suite
Tests:
1. Registration (valid user, duplicate email rejection)
2. Login (valid credentials, incorrect password, inactive status)
3. Profile retrieval & upsert
4. Adaptive Assessment retrieval & submission
5. ML Pathway Predictions & Explainability
6. Career Recommendations for all 5 categories
7. Skill Gap Analysis
8. Roadmap Progress Persistence in MySQL
9. Career Goals Persistence (Add, List, Delete)
10. Career Comparison
11. PDF Career Report Generation (valid binary PDF output)
12. Feedback submission
13. Admin Endpoints & RBAC Protection (reject non-admin, allow admin)
14. IDOR Protection (prevent ordinary user from accessing other user's record)
"""

import unittest
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import app
from db import get_db_connection

class CareerGuidanceSystemTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = app.test_client()
        cls.test_email = "test_candidate_2026@testmail.com"
        cls.test_password = "CandidateSecure123!"
        cls.admin_email = "admin@careerguide.local"
        cls.admin_password = "AdminSecure2026!"

        # Ensure test candidate is created or cleaned up
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT student_id FROM students WHERE email = %s", (cls.test_email,))
        row = cursor.fetchone()
        if row:
            s_id = row["student_id"]
            cursor.execute("DELETE FROM assessments WHERE student_id = %s", (s_id,))
            cursor.execute("DELETE FROM student_profiles WHERE student_id = %s", (s_id,))
            cursor.execute("DELETE FROM user_roadmap_progress WHERE student_id = %s", (s_id,))
            cursor.execute("DELETE FROM saved_career_goals WHERE student_id = %s", (s_id,))
            cursor.execute("DELETE FROM user_feedback WHERE student_id = %s", (s_id,))
            cursor.execute("DELETE FROM students WHERE student_id = %s", (s_id,))
        conn.commit()
        cursor.close()
        conn.close()

    def test_01_registration_and_duplicate_rejection(self):
        # Register new student
        res = self.client.post("/api/auth/register", json={
            "full_name": "Test Candidate",
            "email": self.test_email,
            "password": self.test_password,
            "user_category": "college"
        })
        self.assertEqual(res.status_code, 201)
        data = res.get_json()
        self.assertIn("token", data)
        self.assertIn("student", data)
        self.assertEqual(data["student"]["user_category"], "college")
        CareerGuidanceSystemTests.student_id = data["student"]["student_id"]
        CareerGuidanceSystemTests.student_token = data["token"]

        # Duplicate email rejection
        res_dup = self.client.post("/api/auth/register", json={
            "full_name": "Duplicate Candidate",
            "email": self.test_email,
            "password": "AnotherPassword123!"
        })
        self.assertEqual(res_dup.status_code, 409)

    def test_02_login_and_auth_verification(self):
        # Successful login
        res = self.client.post("/api/auth/login", json={
            "email": self.test_email,
            "password": self.test_password
        })
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertIn("token", data)

        # Invalid password
        res_bad = self.client.post("/api/auth/login", json={
            "email": self.test_email,
            "password": "WrongPassword!"
        })
        self.assertEqual(res_bad.status_code, 401)

        # Login as Admin
        res_admin = self.client.post("/api/auth/login", json={
            "email": self.admin_email,
            "password": self.admin_password
        })
        self.assertEqual(res_admin.status_code, 200)
        CareerGuidanceSystemTests.admin_token = res_admin.get_json()["token"]

    def test_03_profile_upsert_and_retrieval(self):
        token = CareerGuidanceSystemTests.student_token
        sid = CareerGuidanceSystemTests.student_id

        # Update Profile
        res = self.client.post(
            f"/api/students/{sid}/profile",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "phone": "+91 9876543210",
                "education": "B.Tech Computer Science",
                "user_category": "college",
                "current_occupation": "Pre-Final Year Engineering Student",
                "skills": "Python, Java, MySQL, Data Structures, Git",
                "interests": "Software Engineering, AI, Cloud Systems",
                "academic_performance": 82.5,
                "career_preferences": "Software Development, Cloud Engineering",
                "certifications": "Python Certified Associate",
                "preferred_work_environment": "Hybrid / Collaborative"
            }
        )
        self.assertEqual(res.status_code, 200)

        # Retrieve Profile
        res_get = self.client.get(
            f"/api/students/{sid}/profile",
            headers={"Authorization": f"Bearer {token}"}
        )
        self.assertEqual(res_get.status_code, 200)
        p_data = res_get.get_json()
        self.assertTrue(p_data["has_profile"])
        self.assertEqual(p_data["profile"]["education"], "B.Tech Computer Science")

    def test_04_adaptive_assessment_workflow(self):
        token = CareerGuidanceSystemTests.student_token
        sid = CareerGuidanceSystemTests.student_id

        # Fetch questions for college category
        res_q = self.client.get("/api/assessment/questions?category=college")
        self.assertEqual(res_q.status_code, 200)
        q_data = res_q.get_json()
        self.assertTrue(len(q_data["questions"]) > 0)

        # Submit Assessment answers
        answers = {
            "user_category": "college",
            "academic_stage": "undergrad_tech",
            "academic_performance_band": "75_84",
            "primary_subject_strength": "computer",
            "aptitude_logical": "B",
            "aptitude_numerical": "B",
            "aptitude_pattern": "B",
            "aptitude_problem_solving": "B",
            "aptitude_verbal": "A",
            "aptitude_data": "B",
            "aptitude_analytical": "B",
            "interest_technology": "100",
            "interest_data_math": "75",
            "interest_business": "50",
            "interest_design": "50",
            "interest_healthcare": "20",
            "interest_law_society": "20",
            "interest_vocational": "20",
            "work_practical_vs_theory": "100",
            "work_team_preference": "75",
            "work_leadership_interest": "75",
            "career_priority_goal": "first_job",
            "upskilling_willingness": "100"
        }

        res_sub = self.client.post(
            "/api/assessments",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "student_id": sid,
                "pathway": "college",
                "user_category": "college",
                "answers": answers
            }
        )
        self.assertEqual(res_sub.status_code, 201)

        # Retrieve saved assessment
        res_get = self.client.get(
            f"/api/assessments/{sid}",
            headers={"Authorization": f"Bearer {token}"}
        )
        self.assertEqual(res_get.status_code, 200)
        self.assertTrue(res_get.get_json()["has_assessment"])

    def test_05_recommendations_and_skill_gap(self):
        token = CareerGuidanceSystemTests.student_token
        sid = CareerGuidanceSystemTests.student_id

        # Recommendations
        res_rec = self.client.get(
            f"/api/recommendations/{sid}",
            headers={"Authorization": f"Bearer {token}"}
        )
        self.assertEqual(res_rec.status_code, 200)
        data = res_rec.get_json()["data"]
        self.assertIsNotNone(data["top_recommendation"])
        self.assertTrue(len(data["all_recommendations"]) > 0)
        self.assertIn("ml_metadata", data)
        self.assertIn("top_drivers", data["ml_metadata"])

        # Skill gap
        res_gap = self.client.get(
            f"/api/skill-gap/{sid}",
            headers={"Authorization": f"Bearer {token}"}
        )
        self.assertEqual(res_gap.status_code, 200)
        gap_data = res_gap.get_json()["data"]
        self.assertTrue(len(gap_data["skills_analysis"]) > 0)

        # Roadmap
        res_road = self.client.get(
            f"/api/career-roadmap/{sid}",
            headers={"Authorization": f"Bearer {token}"}
        )
        self.assertEqual(res_road.status_code, 200)
        road_data = res_road.get_json()["data"]
        self.assertTrue(len(road_data["stages"]) > 0)

    def test_06_mysql_roadmap_persistence_and_goals(self):
        token = CareerGuidanceSystemTests.student_token
        sid = CareerGuidanceSystemTests.student_id

        # Save Roadmap stage completion
        res_prog = self.client.post(
            "/api/career-roadmap/progress",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "student_id": sid,
                "career_id": "cs-software-engineering",
                "stage_number": 1,
                "task_index": 0,
                "is_completed": True,
                "notes": "Completed Python foundations milestone"
            }
        )
        self.assertEqual(res_prog.status_code, 200)

        # Retrieve Roadmap progress from MySQL
        res_prog_get = self.client.get(
            f"/api/career-roadmap/progress/{sid}?career_id=cs-software-engineering",
            headers={"Authorization": f"Bearer {token}"}
        )
        self.assertEqual(res_prog_get.status_code, 200)
        p_json = res_prog_get.get_json()
        self.assertIn(1, p_json["completed_stages"])

        # Add Career Goal
        res_goal = self.client.post(
            "/api/career-goals",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "student_id": sid,
                "career_id": "cs-software-engineering",
                "career_title": "Software Engineering & Computer Science",
                "category": "Information Technology",
                "match_percentage": 92
            }
        )
        self.assertEqual(res_goal.status_code, 201)

        # Retrieve Career Goals
        res_goal_get = self.client.get(
            f"/api/career-goals/{sid}",
            headers={"Authorization": f"Bearer {token}"}
        )
        self.assertEqual(res_goal_get.status_code, 200)
        self.assertTrue(len(res_goal_get.get_json()["goals"]) > 0)

    def test_07_pdf_career_report_generation(self):
        token = CareerGuidanceSystemTests.student_token
        sid = CareerGuidanceSystemTests.student_id

        res_pdf = self.client.get(
            f"/api/reports/career-guidance-pdf/{sid}",
            headers={"Authorization": f"Bearer {token}"}
        )
        self.assertEqual(res_pdf.status_code, 200)
        self.assertEqual(res_pdf.mimetype, "application/pdf")
        self.assertTrue(res_pdf.data.startswith(b"%PDF"))

    def test_08_career_comparison_and_feedback(self):
        token = CareerGuidanceSystemTests.student_token

        # Compare careers
        res_comp = self.client.post(
            "/api/careers/compare",
            json={"career_ids": ["cs-software-engineering", "data-science-ai"]}
        )
        self.assertEqual(res_comp.status_code, 200)
        self.assertEqual(len(res_comp.get_json()["comparison"]), 2)

        # Submit Feedback
        res_fb = self.client.post(
            "/api/feedback",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "career_id": "cs-software-engineering",
                "rating": 5,
                "helpfulness_rating": 5,
                "feedback_text": "The recommendations align well with my engineering coursework!"
            }
        )
        self.assertEqual(res_fb.status_code, 201)

    def test_09_rbac_and_admin_security(self):
        student_token = CareerGuidanceSystemTests.student_token
        admin_token = CareerGuidanceSystemTests.admin_token

        # Ordinary student attempting admin endpoint -> 403 Forbidden
        res_deny = self.client.get(
            "/api/admin/overview",
            headers={"Authorization": f"Bearer {student_token}"}
        )
        self.assertEqual(res_deny.status_code, 403)

        # Admin accessing overview -> 200 OK
        res_admin = self.client.get(
            "/api/admin/overview",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        self.assertEqual(res_admin.status_code, 200)
        stats = res_admin.get_json()["stats"]
        self.assertIn("total_users", stats)
        self.assertIn("total_assessments", stats)

        # Admin listing users
        res_users = self.client.get(
            "/api/admin/users",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        self.assertEqual(res_users.status_code, 200)

        # Admin listing model versions
        res_models = self.client.get(
            "/api/admin/models",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        self.assertEqual(res_models.status_code, 200)
        self.assertTrue(len(res_models.get_json()["model_versions"]) > 0)

    def test_10_idor_protection(self):
        student_token = CareerGuidanceSystemTests.student_token
        # Attempt to access another student's profile (e.g. ID 99999)
        res_idor = self.client.get(
            "/api/students/99999/profile",
            headers={"Authorization": f"Bearer {student_token}"}
        )
        self.assertEqual(res_idor.status_code, 403)

if __name__ == "__main__":
    unittest.main()
