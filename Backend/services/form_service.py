import os
import sys
from dotenv import load_dotenv
import gspread
from google.oauth2.service_account import Credentials

load_dotenv(override=True)

class FormService:
    def __init__(self):
        self.is_accepting = True
        self.spreadsheet_id = os.getenv("SPREADSHEET_ID")
        self.credentials_path = os.getenv("GOOGLE_APPLICATION_CREDENTIALS_JSON")
        
        # Initialize client if credentials exist
        self.client = None
        if self.spreadsheet_id and self.credentials_path and os.path.exists(self.credentials_path):
            try:
                scopes = ["https://www.googleapis.com/auth/spreadsheets", "https://www.googleapis.com/auth/drive"]
                creds = Credentials.from_service_account_file(self.credentials_path, scopes=scopes)
                self.client = gspread.authorize(creds)
                print("Google Sheets API initialized successfully.")
            except Exception as e:
                print(f"Failed to initialize Google Sheets API: {e}")

    def stop_accepting(self):
        self.is_accepting = False
        print("Stopped accepting new form responses.")

    def fetch_form_responses(self):
        # If we have a real connection, fetch real data
        if self.client and self.spreadsheet_id and self.spreadsheet_id != "your_google_sheet_id_here":
            try:
                gc = self.client.open_by_key(self.spreadsheet_id)
                sheet = gc.get_worksheet(0)
                if not sheet:
                    return []
                
                data = sheet.get_all_records()
                standardized_data = []
                for row in data:
                    # Create a clean version of the row with stripped keys for easier lookup
                    clean_row = {str(k).strip(): v for k, v in row.items()}
                    
                    item = {
                        "name": clean_row.get("Name") or clean_row.get("name") or clean_row.get("Username") or "",
                        "emailAddress": clean_row.get("Email Address") or clean_row.get("Email") or clean_row.get("email") or "",
                        "phoneNumber": clean_row.get("phone Number") or clean_row.get("Phone Number") or clean_row.get("Phone") or clean_row.get("phone") or "",
                        "qualification": clean_row.get("Qualification") or clean_row.get("Degree") or clean_row.get("degree") or "",
                        "experience": clean_row.get("Experience") or clean_row.get("experience") or "",
                        "location": clean_row.get("Location") or clean_row.get("location") or "",
                        "noticePeriod": clean_row.get("Notice Period") or clean_row.get("Notice period") or clean_row.get("notice_period") or ""
                    }
                    standardized_data.append(item)
                return standardized_data
            except Exception as e:
                print(f"Error fetching from Google Sheets: {e}")
                return []
        
        return []
