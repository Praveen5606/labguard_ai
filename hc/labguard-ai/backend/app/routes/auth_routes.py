"""
LabGuard AI - Authentication Routes
POST /api/auth/signup
POST /api/auth/login
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
import bcrypt
from datetime import datetime, timezone

from app.db import get_db
from app.utils.validators import validate_signup, validate_login

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/signup", methods=["POST"])
def signup():
    data = request.get_json(silent=True) or {}
    errors = validate_signup(data)
    if errors:
        return jsonify({"success": False, "message": errors[0]}), 400

    db = get_db()
    if db.users.find_one({"email": data["email"].lower().strip()}):
        return jsonify({"success": False, "message": "Email already registered."}), 409

    pw_hash = bcrypt.hashpw(data["password"].encode(), bcrypt.gensalt()).decode()
    user_doc = {
        "email": data["email"].lower().strip(),
        "password_hash": pw_hash,
        "profile": {},
        "createdAt": datetime.now(timezone.utc),
    }
    result = db.users.insert_one(user_doc)
    token = create_access_token(identity=str(result.inserted_id))

    return jsonify({
        "success": True,
        "message": "Account created successfully.",
        "token": token,
        "profileComplete": False,
    }), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    errors = validate_login(data)
    if errors:
        return jsonify({"success": False, "message": errors[0]}), 400

    db = get_db()
    user = db.users.find_one({"email": data["email"].lower().strip()})
    if not user:
        return jsonify({"success": False, "message": "Invalid email or password."}), 401

    if not bcrypt.checkpw(data["password"].encode(), user["password_hash"].encode()):
        return jsonify({"success": False, "message": "Invalid email or password."}), 401

    token = create_access_token(identity=str(user["_id"]))
    profile = user.get("profile", {})
    profile_complete = bool(
        profile.get("name") and profile.get("age") and profile.get("gender")
    )

    return jsonify({
        "success": True,
        "message": "Login successful.",
        "token": token,
        "profileComplete": profile_complete,
    }), 200
