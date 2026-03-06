"""
LabGuard AI - Centralised error handlers
"""
from flask import jsonify
from flask_jwt_extended.exceptions import NoAuthorizationError, InvalidHeaderError
from jwt.exceptions import ExpiredSignatureError


def register_error_handlers(app):

    @app.errorhandler(400)
    def bad_request(e):
        return jsonify({"success": False, "message": "Bad request."}), 400

    @app.errorhandler(401)
    def unauthorised(e):
        return jsonify({"success": False, "message": "Authentication required."}), 401

    @app.errorhandler(403)
    def forbidden(e):
        return jsonify({"success": False, "message": "Access forbidden."}), 403

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"success": False, "message": "Resource not found."}), 404

    @app.errorhandler(413)
    def too_large(e):
        return jsonify({"success": False, "message": "File too large (max 10 MB)."}), 413

    @app.errorhandler(500)
    def server_error(e):
        return jsonify({"success": False, "message": "Internal server error."}), 500

    @app.errorhandler(NoAuthorizationError)
    def handle_no_auth(e):
        return jsonify({"success": False, "message": "Missing or invalid token."}), 401

    @app.errorhandler(InvalidHeaderError)
    def handle_invalid_header(e):
        return jsonify({"success": False, "message": "Invalid authorisation header."}), 401
