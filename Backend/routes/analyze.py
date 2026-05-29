from flask import Blueprint
from flask import request
from flask import jsonify

import os
import fitz

from services.parser_service import parse_resume
from services.matcher_service import match_resume
from database.db import Database

analyze_bp = Blueprint(
    'analyze',
    __name__
)

db = Database()
db.init_db()

BASE_DIR = os.path.dirname(
    os.path.dirname(
        os.path.abspath(__file__)
    )
)

UPLOAD_FOLDER = os.path.join(
    BASE_DIR,
    'uploads',
    'resumes'
)

JD_FOLDER = os.path.join(
    BASE_DIR,
    'uploads',
    'job_descriptions'
)

os.makedirs(
    UPLOAD_FOLDER,
    exist_ok=True
)

os.makedirs(
    JD_FOLDER,
    exist_ok=True
)


def extract_jd_text(file_path):

    text = ""

    try:

        if file_path.endswith('.txt'):

            with open(
                file_path,
                'r',
                encoding='utf-8'
            ) as f:

                text = f.read()

        elif file_path.endswith('.pdf'):

            pdf = fitz.open(file_path)

            for page in pdf:

                text += page.get_text()

            pdf.close()

    except Exception as e:

        print(
            "JD PARSE ERROR:",
            e
        )

    return text


@analyze_bp.route(
    '/analyze',
    methods=['POST']
)
def analyze_resume():

    try:

        resumes = request.files.getlist(
            'resumes'
        )

        jd_file = request.files.get(
            'jd_file'
        )

        manual_jd = request.form.get(
            'job_description',
            ''
        )

        job_title = request.form.get(
            'job_title',
            ''
        )

        # Combine title and description for better context
        full_job_context = f"Job Title: {job_title}\n\nJob Description:\n{manual_jd}"
        job_description = full_job_context

        if jd_file:
            jd_filename = os.path.basename(
                jd_file.filename
            )

            jd_path = os.path.join(
                JD_FOLDER,
                jd_filename
            )

            jd_file.save(jd_path)

            extracted_text = extract_jd_text(
                jd_path
            )

            if extracted_text.strip():
                # If file has text, append it or use it
                job_description = f"Job Title: {job_title}\n\nJob Description (from file):\n{extracted_text}"

        print(
            "JOB DETAILS:",
            job_description[:500]
        )

        from concurrent.futures import ThreadPoolExecutor

        def process_single_resume(resume):
            filename = os.path.basename(resume.filename)
            save_path = os.path.join(UPLOAD_FOLDER, filename)
            resume.save(save_path)
            parsed = parse_resume(save_path)
            score = match_resume(parsed.get("text", ""), job_description)
            candidate = {
                "name": parsed.get("name", "Unknown"),
                "email": parsed.get("email", "Not Found"),
                "phone": parsed.get("phone", "Not Found"),
                "qualification": parsed.get("qualification", "N/A"),
                "location": parsed.get("location", "N/A"),
                "experience": parsed.get("experience", "N/A"),
                "notice_period": parsed.get("notice_period", "N/A"),
                "match_percentage": score,
                "resume_path": filename
            }
            print(candidate)
            db.save_candidate(candidate)
            return candidate

        results = []
        with ThreadPoolExecutor(max_workers=min(len(resumes), 5)) as executor:
            results = list(executor.map(process_single_resume, resumes))

        return jsonify(results)

    except Exception as e:

        print(
            "ANALYZE ERROR:",
            str(e)
        )

        return jsonify({
            "error": str(e)
        }), 500