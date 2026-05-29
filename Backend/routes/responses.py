from flask import Blueprint, jsonify
from services.form_service import FormService

responses_bp = Blueprint('responses', __name__)
form_service = FormService()

@responses_bp.route('/fetch-responses', methods=['GET'])
def get_responses():
    try:
        responses = form_service.fetch_form_responses()
        return jsonify({"responses": responses}), 200
    except Exception as e:
        print(f"Error fetching responses: {e}")
        return jsonify({"error": str(e)}), 500

@responses_bp.route('/stop-accepting', methods=['POST'])
def stop_accepting():
    form_service.stop_accepting()
    return jsonify({"message": "Stopped accepting responses"}), 200
