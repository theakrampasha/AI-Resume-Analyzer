import mysql.connector
import os
from dotenv import load_dotenv

load_dotenv()

def cleanup_db():
    try:
        conn = mysql.connector.connect(
            host=os.getenv("DB_HOST", "localhost"),
            user=os.getenv("DB_USER", "root"),
            password=os.getenv("DB_PASS", "12345"),
            database=os.getenv("DB_NAME", "nikitha_resume_analyzer")
        )
        cursor = conn.cursor()
        
        columns_to_drop = [
            'qualification', 
            'location', 
            'experience', 
            'notice_period', 
            'is_hired'
        ]
        
        for col in columns_to_drop:
            try:
                cursor.execute(f"ALTER TABLE candidates DROP COLUMN {col}")
                print(f"Dropped column: {col}")
            except Exception as e:
                print(f"Column {col} already removed or error: {e}")
                
        conn.commit()
        conn.close()
        print("Database cleanup completed.")
    except Exception as e:
        print(f"Cleanup failed: {e}")

if __name__ == "__main__":
    cleanup_db()
