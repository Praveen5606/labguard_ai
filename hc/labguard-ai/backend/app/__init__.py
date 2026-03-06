"""
LabGuard AI - Flask Application Factory
"""
from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from app.config import Config
from app.db import init_db
from app.utils.error_handler import register_error_handlers

from app.routes.auth_routes import auth_bp
from app.routes.profile_routes import profile_bp
from app.routes.report_routes import report_bp
from app.routes.compare_routes import compare_bp
from app.services.lab_dataset import load_lab_dataset


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Extensions
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    JWTManager(app)

    # Database
    init_db(app)

    # Blueprints
    app.register_blueprint(auth_bp,    url_prefix="/api/auth")
    app.register_blueprint(profile_bp, url_prefix="/api/profile")
    app.register_blueprint(report_bp,  url_prefix="/api/reports")
    app.register_blueprint(compare_bp, url_prefix="/api/reports")

    # Preload lab reference dataset into memory
    load_lab_dataset()

    # Error handlers
    register_error_handlers(app)

    @app.route("/")
    def index():
        return {"status": "LabGuard AI backend running", "version": "1.0.0"}

    return app
