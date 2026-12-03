"""
Intelligent Career Guidance System - Safe Database Migration & Schema Extension
Applies backward-compatible schema enhancements to MySQL 'career_guidance' database.
Preserves all existing data in students, student_profiles, and assessments.
"""

import sys
import os
import json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from db import get_db_connection

def column_exists(cursor, table_name, column_name):
    cursor.execute(
        """
        SELECT COUNT(*)
        FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = %s
          AND COLUMN_NAME = %s
        """,
        (table_name, column_name)
    )
    return cursor.fetchone()[0] > 0

def table_exists(cursor, table_name):
    cursor.execute(
        """
        SELECT COUNT(*)
        FROM information_schema.TABLES
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = %s
        """,
        (table_name,)
    )
    return cursor.fetchone()[0] > 0

def run_migration():
    print("Starting database migration for 'career_guidance'...")
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        # 1. Enhance `students` table
        print("Checking `students` table...")
        if not column_exists(cursor, "students", "role"):
            cursor.execute("ALTER TABLE students ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'student' AFTER password_hash;")
            print("  + Added `role` column to `students`")
        
        if not column_exists(cursor, "students", "status"):
            cursor.execute("ALTER TABLE students ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'active' AFTER role;")
            print("  + Added `status` column to `students`")

        if not column_exists(cursor, "students", "user_category"):
            cursor.execute("ALTER TABLE students ADD COLUMN user_category VARCHAR(50) NOT NULL DEFAULT 'school' AFTER status;")
            print("  + Added `user_category` column to `students`")

        # 2. Enhance `student_profiles` table
        print("Checking `student_profiles` table...")
        profile_additions = [
            ("user_category", "VARCHAR(50) DEFAULT 'school' AFTER education"),
            ("current_occupation", "VARCHAR(150) DEFAULT NULL AFTER user_category"),
            ("experience_years", "DECIMAL(4,1) DEFAULT 0.0 AFTER current_occupation"),
            ("degree_major", "VARCHAR(150) DEFAULT NULL AFTER experience_years"),
            ("institution_or_company", "VARCHAR(200) DEFAULT NULL AFTER degree_major"),
            ("certifications", "TEXT DEFAULT NULL AFTER career_preferences"),
            ("preferred_work_environment", "VARCHAR(100) DEFAULT NULL AFTER certifications")
        ]
        for col_name, col_def in profile_additions:
            if not column_exists(cursor, "student_profiles", col_name):
                cursor.execute(f"ALTER TABLE student_profiles ADD COLUMN {col_name} {col_def};")
                print(f"  + Added `{col_name}` column to `student_profiles`")

        # 3. Enhance `assessments` table
        print("Checking `assessments` table...")
        assessment_additions = [
            ("user_category", "VARCHAR(50) DEFAULT 'school' AFTER pathway"),
            ("is_adaptive", "TINYINT(1) DEFAULT 1 AFTER user_category"),
            ("ml_recommendation_json", "LONGTEXT DEFAULT NULL AFTER future_goal")
        ]
        for col_name, col_def in assessment_additions:
            if not column_exists(cursor, "assessments", col_name):
                cursor.execute(f"ALTER TABLE assessments ADD COLUMN {col_name} {col_def};")
                print(f"  + Added `{col_name}` column to `assessments`")

        # 4. Create `user_roadmap_progress`
        print("Checking `user_roadmap_progress` table...")
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS user_roadmap_progress (
                progress_id INT AUTO_INCREMENT PRIMARY KEY,
                student_id INT NOT NULL,
                career_id VARCHAR(100) NOT NULL,
                stage_number INT NOT NULL,
                task_index INT DEFAULT 0,
                is_completed TINYINT(1) NOT NULL DEFAULT 0,
                target_date DATE DEFAULT NULL,
                notes TEXT DEFAULT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX (student_id),
                INDEX (career_id),
                UNIQUE KEY unique_stage_task (student_id, career_id, stage_number, task_index),
                FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            """
        )
        print("  [OK] `user_roadmap_progress` table ready")

        # 5. Create `saved_career_goals`
        print("Checking `saved_career_goals` table...")
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS saved_career_goals (
                goal_id INT AUTO_INCREMENT PRIMARY KEY,
                student_id INT NOT NULL,
                career_id VARCHAR(100) NOT NULL,
                career_title VARCHAR(200) NOT NULL,
                category VARCHAR(100) NOT NULL,
                match_percentage INT DEFAULT NULL,
                notes TEXT DEFAULT NULL,
                saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX (student_id),
                UNIQUE KEY unique_student_career (student_id, career_id),
                FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            """
        )
        print("  [OK] `saved_career_goals` table ready")

        # 6. Create `career_knowledge_base`
        print("Checking `career_knowledge_base` table...")
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS career_knowledge_base (
                career_id VARCHAR(100) PRIMARY KEY,
                title VARCHAR(200) NOT NULL,
                category VARCHAR(100) NOT NULL,
                target_user_group VARCHAR(100) NOT NULL DEFAULT 'all',
                why_template TEXT NOT NULL,
                strengths_template TEXT NOT NULL,
                improvements TEXT NOT NULL,
                next_step TEXT NOT NULL,
                prerequisites TEXT NOT NULL,
                core_skills TEXT NOT NULL,
                roadmap_stages TEXT NOT NULL,
                alternative_careers TEXT DEFAULT NULL,
                is_active TINYINT(1) DEFAULT 1,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            """
        )
        print("  [OK] `career_knowledge_base` table ready")

        # 7. Create `assessment_questions`
        print("Checking `assessment_questions` table...")
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS assessment_questions (
                question_id VARCHAR(100) PRIMARY KEY,
                question_text TEXT NOT NULL,
                category_id VARCHAR(50) NOT NULL,
                target_user_group VARCHAR(100) NOT NULL DEFAULT 'all',
                question_type VARCHAR(50) NOT NULL DEFAULT 'choice',
                dimension VARCHAR(100) NOT NULL,
                options_json LONGTEXT NOT NULL,
                display_order INT DEFAULT 0,
                is_active TINYINT(1) DEFAULT 1,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            """
        )
        print("  [OK] `assessment_questions` table ready")

        # 8. Create `model_versions`
        print("Checking `model_versions` table...")
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS model_versions (
                version_id INT AUTO_INCREMENT PRIMARY KEY,
                version_tag VARCHAR(50) NOT NULL UNIQUE,
                model_type VARCHAR(100) NOT NULL,
                dataset_source VARCHAR(255) NOT NULL,
                training_samples INT NOT NULL,
                train_accuracy DECIMAL(6,4),
                val_accuracy DECIMAL(6,4),
                macro_f1 DECIMAL(6,4),
                metrics_json LONGTEXT,
                file_path VARCHAR(255) NOT NULL,
                is_active TINYINT(1) DEFAULT 0,
                created_by INT DEFAULT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            """
        )
        print("  [OK] `model_versions` table ready")

        # 9. Create `user_feedback`
        print("Checking `user_feedback` table...")
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS user_feedback (
                feedback_id INT AUTO_INCREMENT PRIMARY KEY,
                student_id INT NOT NULL,
                career_id VARCHAR(100) NOT NULL,
                rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
                helpfulness_rating INT DEFAULT NULL,
                feedback_text TEXT,
                submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX (student_id),
                INDEX (career_id),
                FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            """
        )
        print("  [OK] `user_feedback` table ready")

        # 10. Create `admin_audit_logs`
        print("Checking `admin_audit_logs` table...")
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS admin_audit_logs (
                log_id INT AUTO_INCREMENT PRIMARY KEY,
                admin_id INT NOT NULL,
                admin_email VARCHAR(150),
                action VARCHAR(100) NOT NULL,
                target_type VARCHAR(50),
                target_id VARCHAR(100),
                details TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX (admin_id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            """
        )
        print("  [OK] `admin_audit_logs` table ready")

        conn.commit()
        print("\nAll database schema migrations completed successfully!")

    except Exception as e:
        conn.rollback()
        print(f"\nMigration failed with error: {e}")
        raise
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    run_migration()
