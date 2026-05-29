import mysql.connector
import os
from dotenv import load_dotenv

load_dotenv()

class Database:
    def __init__(self):
        self.host = os.getenv("DB_HOST")
        self.user = os.getenv("DB_USER")
        self.password = os.getenv("DB_PASS")
        self.database = os.getenv("DB_NAME")

    def get_connection(self):
        return mysql.connector.connect(
            host=self.host,
            user=self.user,
            password=self.password,
            database=self.database
        )

    def init_db(self):
        try:
            # First connect without database to create it if it doesn't exist
            conn = mysql.connector.connect(
                host=self.host,
                user=self.user,
                password=self.password
            )
            cursor = conn.cursor()
            cursor.execute(f"CREATE DATABASE IF NOT EXISTS {self.database}")
            conn.close()

            # Now connect to the database and create table
            conn = self.get_connection()
            cursor = conn.cursor()
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS candidates (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(255),
                    email VARCHAR(255) UNIQUE,
                    phone VARCHAR(50),
                    qualification VARCHAR(255),
                    location VARCHAR(255),
                    experience VARCHAR(255),
                    notice_period VARCHAR(100),
                    match_percentage INT,
                    status VARCHAR(50) DEFAULT 'Pending',
                    is_hired BOOLEAN DEFAULT FALSE,
                    resume_path TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            # Add missing columns if they don't exist (Migration)
            cursor.execute("SHOW COLUMNS FROM candidates")
            columns = [col[0] for col in cursor.fetchall()]
            
            if 'qualification' not in columns:
                cursor.execute("ALTER TABLE candidates ADD COLUMN qualification VARCHAR(255)")
            if 'location' not in columns:
                cursor.execute("ALTER TABLE candidates ADD COLUMN location VARCHAR(255)")
            if 'experience' not in columns:
                cursor.execute("ALTER TABLE candidates ADD COLUMN experience VARCHAR(255)")
            if 'notice_period' not in columns:
                cursor.execute("ALTER TABLE candidates ADD COLUMN notice_period VARCHAR(100)")
            
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS templates (
                    template_key VARCHAR(50) PRIMARY KEY,
                    content TEXT,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                )
            """)
            conn.commit()
            conn.close()
            print("Database initialized successfully.")
        except Exception as e:
            print(f"Error initializing database: {e}")

    def save_template(self, key, content):
        try:
            conn = self.get_connection()
            cursor = conn.cursor()
            sql = "INSERT INTO templates (template_key, content) VALUES (%s, %s) ON DUPLICATE KEY UPDATE content = VALUES(content)"
            cursor.execute(sql, (key, content))
            conn.commit()
            conn.close()
            return True
        except Exception as e:
            print(f"Error saving template: {e}")
            return False

    def get_all_templates(self):
        try:
            conn = self.get_connection()
            cursor = conn.cursor(dictionary=True)
            cursor.execute("SELECT * FROM templates")
            results = cursor.fetchall()
            conn.close()
            
            # Convert to dictionary format
            templates = {}
            for row in results:
                templates[row['template_key']] = row['content']
            return templates
        except Exception as e:
            print(f"Error fetching templates: {e}")
            return {}

    def save_candidate(self, data):
        try:
            conn = self.get_connection()
            cursor = conn.cursor()
            
            # If email is "Not Found" or missing, make it unique to avoid overwriting other candidates
            email = data.get('email')
            if not email or email == "Not Found" or "@" not in email:
                import time
                email = f"unknown_{int(time.time() * 1000)}@nikitha.com"
            
            # Using ON DUPLICATE KEY UPDATE to handle existing candidates by email
            sql = """
                INSERT INTO candidates 
                (name, email, phone, match_percentage, status, resume_path, qualification, location, experience, notice_period)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                ON DUPLICATE KEY UPDATE
                name = VALUES(name),
                phone = VALUES(phone),
                match_percentage = VALUES(match_percentage),
                status = VALUES(status),
                resume_path = VALUES(resume_path),
                qualification = VALUES(qualification),
                location = VALUES(location),
                experience = VALUES(experience),
                notice_period = VALUES(notice_period)
            """
            values = (
                data.get('name'),
                email,
                data.get('phone'),
                data.get('match_percentage', 0),
                data.get('status', 'Pending'),
                data.get('resume_path'),
                data.get('qualification', 'N/A'),
                data.get('location', 'N/A'),
                data.get('experience', 'N/A'),
                data.get('notice_period', 'N/A')
            )
            
            cursor.execute(sql, values)
            conn.commit()
            conn.close()
            return True
        except Exception as e:
            print(f"Error saving candidate: {e}")
            return False

    def get_all_candidates(self):
        try:
            conn = self.get_connection()
            cursor = conn.cursor(dictionary=True)
            cursor.execute("SELECT * FROM candidates ORDER BY created_at DESC")
            results = cursor.fetchall()
            conn.close()
            return results
        except Exception as e:
            print(f"Error fetching candidates: {e}")
            return []

    def update_status(self, email, status):
        try:
            conn = self.get_connection()
            cursor = conn.cursor()
            
            if status == 'Hired':
                sql = "UPDATE candidates SET status = %s, is_hired = 1 WHERE email = %s"
            else:
                sql = "UPDATE candidates SET status = %s WHERE email = %s"
                
            cursor.execute(sql, (status, email))
            conn.commit()
            conn.close()
            return True
        except Exception as e:
            print(f"Error updating status: {e}")
            return False

    def clear_all_candidates(self):
        try:
            # 1. Clear database table
            conn = self.get_connection()
            cursor = conn.cursor()
            cursor.execute("DELETE FROM candidates")
            conn.commit()
            conn.close()

            # 2. Clear uploaded files
            base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            
            # Paths to clear
            folders_to_clear = [
                os.path.join(base_dir, 'uploads', 'resumes'),
                os.path.join(base_dir, 'uploads', 'job_descriptions'),
                os.path.join(base_dir, 'analyzed_reports')
            ]

            for folder in folders_to_clear:
                if os.path.exists(folder):
                    for filename in os.listdir(folder):
                        file_path = os.path.join(folder, filename)
                        try:
                            if os.path.isfile(file_path):
                                os.unlink(file_path)
                        except Exception as e:
                            print(f"Error deleting file {file_path}: {e}")

            return True
        except Exception as e:
            print(f"Error clearing candidates: {e}")
            return False
