"""
Intelligent Career Guidance System - Secure Admin Initialization
Usage:
  python backend/init_admin.py --email admin@careerguide.local --name "System Administrator"
  (It will securely prompt for password if not provided via --password or env variable)
"""

import sys
import os
import argparse
import getpass
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from werkzeug.security import generate_password_hash
from db import get_db_connection

def create_or_upgrade_admin(email, password, full_name="System Administrator"):
    email = email.strip().lower()
    if not email:
        print("Error: Email is required.")
        return False

    if len(password) < 6:
        print("Error: Password must be at least 6 characters.")
        return False

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT student_id, role, full_name FROM students WHERE email = %s", (email,))
        existing = cursor.fetchone()

        password_hash = generate_password_hash(password)

        if existing:
            cursor.execute(
                """
                UPDATE students
                SET role = 'admin',
                    status = 'active',
                    password_hash = %s,
                    full_name = COALESCE(NULLIF(%s, ''), full_name)
                WHERE student_id = %s
                """,
                (password_hash, full_name, existing["student_id"])
            )
            print(f"[OK] Existing account '{email}' (ID: {existing['student_id']}) has been updated with Admin role.")
        else:
            cursor.execute(
                """
                INSERT INTO students (full_name, email, password_hash, role, status, user_category)
                VALUES (%s, %s, %s, 'admin', 'active', 'professional')
                """,
                (full_name, email, password_hash)
            )
            new_id = cursor.lastrowid
            print(f"[OK] New Administrator account '{email}' (ID: {new_id}) created successfully.")

        conn.commit()
        return True

    except Exception as e:
        conn.rollback()
        print(f"Error initializing admin: {e}")
        return False
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Create or upgrade an administrator account.")
    parser.add_argument("--email", default=os.getenv("INITIAL_ADMIN_EMAIL", "admin@careerguide.local"), help="Admin email address")
    parser.add_argument("--name", default="System Administrator", help="Admin full name")
    parser.add_argument("--password", default=os.getenv("INITIAL_ADMIN_PASSWORD"), help="Admin password (or enter via prompt)")

    args = parser.parse_args()

    admin_email = args.email
    admin_name = args.name
    admin_pass = args.password

    if not admin_pass:
        print(f"Configuring Administrator account for: {admin_email}")
        admin_pass = getpass.getpass("Enter Admin Password (min 6 chars): ")
        confirm_pass = getpass.getpass("Confirm Admin Password: ")
        if admin_pass != confirm_pass:
            print("Error: Passwords do not match.")
            sys.exit(1)

    success = create_or_upgrade_admin(admin_email, admin_pass, admin_name)
    if not success:
        sys.exit(1)
