"""
LabGuard AI - Profile Routes
GET  /api/profile/status
PUT  /api/profile
GET  /api/profile
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId

from app.db import get_db

profile_bp = Blueprint("profile", __name__)

REQUIRED_FIELDS = ["name", "age", "gender", "height", "weight", "blood_group"]


def _profile_complete(profile: dict) -> bool:
    return all(profile.get(f) for f in REQUIRED_FIELDS)


@profile_bp.route("/status", methods=["GET"])
@jwt_required()
def profile_status():
    uid = get_jwt_identity()
    db = get_db()
    user = db.users.find_one({"_id": ObjectId(uid)}, {"profile": 1})
    if not user:
        return jsonify({"success": False, "message": "User not found."}), 404

    return jsonify({
        "success": True,
        "complete": _profile_complete(user.get("profile", {})),
    }), 200


@profile_bp.route("", methods=["GET"])
@jwt_required()
def get_profile():
    uid = get_jwt_identity()
    db = get_db()
    user = db.users.find_one({"_id": ObjectId(uid)}, {"password_hash": 0})
    if not user:
        return jsonify({"success": False, "message": "User not found."}), 404

    user["_id"] = str(user["_id"])
    return jsonify({"success": True, "profile": user.get("profile", {})}), 200


@profile_bp.route("", methods=["PUT"])
@jwt_required()
def update_profile():
    uid = get_jwt_identity()
    data = request.get_json(silent=True) or {}

    # Basic validation
    required = ["name", "age", "gender", "height", "weight", "blood_group"]
    missing = [f for f in required if not data.get(f)]
    if missing:
        return jsonify({
            "success": False,
            "message": f"Missing fields: {', '.join(missing)}",
        }), 400

    try:
        profile = {
            "name": str(data["name"]).strip(),
            "age": int(data["age"]),
            "gender": str(data["gender"]).strip(),
            "height": float(data["height"]),
            "weight": float(data["weight"]),
            "blood_group": str(data["blood_group"]).strip(),
        }
    except (ValueError, TypeError) as exc:
        return jsonify({"success": False, "message": f"Invalid data: {exc}"}), 400

    db = get_db()
    db.users.update_one({"_id": ObjectId(uid)}, {"$set": {"profile": profile}})

    return jsonify({"success": True, "message": "Profile updated.", "profile": profile}), 200
