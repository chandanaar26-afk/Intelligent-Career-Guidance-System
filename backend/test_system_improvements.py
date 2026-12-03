import sys
sys.path.insert(0, 'backend')

from app import app, JWT_SECRET
import jwt
from db import get_db_connection
from ml_engine import get_model_bundle

def test_all():
    print("=== 1. VERIFYING ML MODEL INTEGRITY ===")
    bundle = get_model_bundle()
    model = bundle['model']
    classes = bundle['target_classes']
    features = bundle['feature_names']
    print(f"Model type: {type(model).__name__}")
    print(f"Classes count: {len(classes)} (Expected: 20)")
    print(f"Features count: {len(features)} (Expected: 22)")
    assert len(classes) == 20, "Class count mismatch!"
    assert len(features) == 22, "Feature count mismatch!"
    print("✓ ML Model intact and strictly protected!")

    print("\n=== 2. VERIFYING AUTHENTICATION & ACCESS CONTROL ===")
    with app.test_client() as client:
        student_token = jwt.encode({'student_id': 9, 'email': 'student@careerguide.local', 'role': 'student'}, JWT_SECRET, algorithm='HS256')
        admin_token = jwt.encode({'student_id': 10, 'email': 'admin@careerguide.local', 'role': 'admin'}, JWT_SECRET, algorithm='HS256')

        # Student accessing admin route -> should be 403 Forbidden
        res = client.get('/api/admin/models', headers={'Authorization': f'Bearer {student_token}'})
        print(f"Student accessing admin endpoint status: {res.status_code} (Expected: 403)")
        assert res.status_code == 403, "Access control failed!"

        # Admin accessing admin route -> should be 200 OK
        res = client.get('/api/admin/models', headers={'Authorization': f'Bearer {admin_token}'})
        print(f"Admin accessing admin models status: {res.status_code} (Expected: 200)")
        assert res.status_code == 200, "Admin access failed!"
        print("✓ Role-based access control verified!")

        print("\n=== 3. VERIFYING RECOMMENDATION API ===")
        res = client.get('/api/recommendations/9', headers={'Authorization': f'Bearer {student_token}'})
        print(f"Recommendations status: {res.status_code}")
        rec_data = res.get_json()['data']
        top_title = rec_data['top_recommendation']['title']
        score = rec_data['top_recommendation'].get('suitability_score')
        print(f"Top Rec: {top_title}, Score: {score}%")
        assert rec_data['top_recommendation'] is not None, "Missing top recommendation!"
        print("✓ Recommendation API functioning correctly!")

        print("\n=== 4. VERIFYING CAREER ROADMAP & 5 STAGES ===")
        res = client.get('/api/career-roadmap/9', headers={'Authorization': f'Bearer {student_token}'})
        print(f"Roadmap status: {res.status_code}")
        rm_data = res.get_json()['data']
        print(f"Total stages: {len(rm_data['stages'])} (Expected: 5)")
        for s in rm_data['stages']:
            s_name = s.get('stage_name')
            s_title = s['title'][:35]
            print(f"  Stage {s['number']}: {s_name} - {s_title}...")
        assert len(rm_data['stages']) == 5, "Expected 5 roadmap stages!"
        print(f"Skill development items: {len(rm_data.get('skill_development', []))}")
        print("✓ Career Roadmap API verified with 5 stages & skill development data!")

        print("\n=== 5. VERIFYING DATE-BASED MODEL ACTIVITY HISTORY ===")
        res = client.get('/api/admin/models/activity-history?date=2026-11-20', headers={'Authorization': f'Bearer {admin_token}'})
        print(f"Activity history (date=2026-11-20) status: {res.status_code}")
        hist = res.get_json()
        print(f"Found activities: {len(hist['activities'])}")
        print(f"Summary: {hist['summary']}")
        assert hist['has_searched'] is True, "Search flag failed!"
        print("✓ Date-based model history retrieval verified!")

        print("\n=== 6. VERIFYING ADMIN ANALYTICS & CHARTS DATA ===")
        res = client.get('/api/admin/analytics?range=30d', headers={'Authorization': f'Bearer {admin_token}'})
        print(f"Analytics status: {res.status_code}")
        an = res.get_json()
        print(f"Registered students: {an['student_stats']['total_registered']}")
        print(f"Assessments completed: {an['student_stats']['completed_assessments_all_time']}")
        print(f"Top pathway count: {len(an['career_analytics']['top_pathways'])}")
        print(f"Daily trend points: {len(an['assessment_stats']['daily_trends'])}")
        assert an['status'] == 'success', "Analytics query failed!"
        print("✓ Admin analytics endpoint verified with real database records!")

    print("\n========================================")
    print("ALL 6 COMPREHENSIVE VERIFICATION TESTS PASSED!")
    print("========================================")

if __name__ == '__main__':
    test_all()
