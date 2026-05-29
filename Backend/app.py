from flask import Flask
from flask_cors import CORS
from flask import send_from_directory

import os

from routes.analyze import analyze_bp
from routes.email import email_bp
from routes.responses import responses_bp
from routes.candidates import candidates_bp

app = Flask(__name__)

CORS(app)

app.register_blueprint(analyze_bp)
app.register_blueprint(email_bp)
app.register_blueprint(responses_bp)
app.register_blueprint(candidates_bp)

BASE_DIR = os.path.dirname(
    os.path.abspath(__file__)
)

UPLOAD_FOLDER = os.path.join(
    BASE_DIR,
    'uploads',
    'resumes'
)


@app.route(
    '/uploads/resumes/<path:filename>'
)
def uploaded_resume(filename):

    return send_from_directory(
        UPLOAD_FOLDER,
        filename
    )


if __name__ == '__main__':

    app.run(
        debug=True,
        port=5000
    )
    # trigger reload