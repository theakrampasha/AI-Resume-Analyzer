from flask import Blueprint, jsonify, request
from database.db import Database

candidates_bp = Blueprint('candidates_db', __name__)
db = Database()

@candidates_bp.route('/candidates', methods=['GET'])
def get_candidates():
    candidates = db.get_all_candidates()
    return jsonify(candidates), 200

@candidates_bp.route('/candidates/status', methods=['POST'])
def update_status():
    data = request.json
    email = data.get('email')
    status = data.get('status')
    
    if not email or not status:
        return jsonify({"error": "Missing email or status"}), 400
        
    if db.update_status(email, status):
        return jsonify({"message": "Status updated successfully"}), 200
    else:
        return jsonify({"error": "Failed to update status"}), 500

@candidates_bp.route('/candidates/save-bulk', methods=['POST'])
def save_bulk():
    data = request.json
    candidates_list = data.get('candidates', [])
    
    success_count = 0
    for cand in candidates_list:
        if db.save_candidate(cand):
            success_count += 1
            
    return jsonify({"message": f"Successfully saved {success_count} candidates"}), 200

@candidates_bp.route('/candidates/clear', methods=['POST'])
def clear_candidates():
    if db.clear_all_candidates():
        return jsonify({"message": "All candidates cleared successfully"}), 200
    else:
        return jsonify({"error": "Failed to clear candidates"}), 500

@candidates_bp.route('/templates', methods=['GET'])
def get_templates():
    templates = db.get_all_templates()
    return jsonify(templates), 200

@candidates_bp.route('/templates/save', methods=['POST'])
def save_templates():
    data = request.json
    success = True
    for key, content in data.items():
        if not db.save_template(key, content):
            success = False
            
    if success:
        return jsonify({"message": "Templates saved successfully"}), 200
    else:
        return jsonify({"error": "Failed to save some templates"}), 500
