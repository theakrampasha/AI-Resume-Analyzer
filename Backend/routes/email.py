from flask import Blueprint, request, jsonify
from services.email_service import EmailService

email_bp = Blueprint('email', __name__)
email_service = EmailService()

@email_bp.route('/send-email', methods=['POST'])
def send_email():
    data = request.json
    to_email = data.get('to')
    subject = data.get('subject')
    body = data.get('body')
    cc = data.get('cc')
    is_bulk = data.get('isBulk', False)

    if not to_email or not subject or not body:
        return jsonify({"error": "Missing required fields"}), 400

    success = email_service.send_email(to_email, subject, body, is_bulk, cc)
    
    if success:
        return jsonify({"message": "Email sent successfully"}), 200
    else:
        return jsonify({"error": "Failed to send email"}), 500
