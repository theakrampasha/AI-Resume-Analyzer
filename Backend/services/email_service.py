import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from dotenv import load_dotenv

load_dotenv()

class EmailService:
    def __init__(self):
        self.smtp_server = "smtp.gmail.com"
        self.smtp_port = 587
        self.email_user = os.getenv("EMAIL_USER")
        self.email_pass = os.getenv("EMAIL_PASS")

    def send_email(self, to_email, subject, body, is_bulk=False, cc=None):
        if not self.email_user or not self.email_pass:
            print("Email credentials not configured in .env")
            return False

        try:
            msg = MIMEMultipart()
            msg['From'] = self.email_user
            
            if is_bulk:
                # For bulk, the recipients are in BCC
                msg['To'] = self.email_user
            else:
                msg['To'] = to_email
                
            if cc:
                msg['Cc'] = cc
                
            msg['Subject'] = subject
            msg.attach(MIMEText(body, 'plain'))

            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.starttls()
            server.login(self.email_user, self.email_pass)
            
            # Construct the list of all recipients for the SMTP envelope
            all_recipients = []
            if isinstance(to_email, list):
                all_recipients.extend(to_email)
            else:
                all_recipients.append(to_email)
                
            if cc:
                all_recipients.append(cc)
            
            # If bulk, we also send to ourselves as the 'To' address
            if is_bulk:
                all_recipients.append(self.email_user)

            server.sendmail(self.email_user, all_recipients, msg.as_string())
                
            server.quit()
            return True
        except Exception as e:
            print(f"Error sending email: {e}")
            return False
