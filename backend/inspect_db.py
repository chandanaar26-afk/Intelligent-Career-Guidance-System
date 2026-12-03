import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try:
    import db
    conn = db.get_db_connection()
    cur = conn.cursor()
    cur.execute("SHOW TABLES;")
    tables = cur.fetchall()
    print("CONNECTED SUCCESSFULLY. TABLES:", tables)
    for (t,) in tables:
        cur.execute(f"DESCRIBE `{t}`;")
        cols = cur.fetchall()
        print(f"\n--- TABLE: {t} ---")
        for col in cols:
            print(col)
        cur.execute(f"SELECT COUNT(*) FROM `{t}`;")
        count = cur.fetchone()[0]
        print(f"Total rows in {t}: {count}")
    conn.close()
except Exception as e:
    import traceback
    print("DATABASE ERROR:")
    traceback.print_exc()
