"""
LabGuard AI - Comparison Routes
GET /api/reports/compare/latest
"""
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from datetime import datetime

from app.db import get_db

compare_bp = Blueprint("compare", __name__)

TRACKED_KEYS = [
    ("hemoglobin",    "Hemoglobin",    "g/dL"),
    ("glucose",       "Glucose",       "mg/dL"),
    ("cholesterol",   "Cholesterol",   "mg/dL"),
    ("hdl",           "HDL",           "mg/dL"),
    ("ldl",           "LDL",           "mg/dL"),
    ("triglycerides", "Triglycerides", "mg/dL"),
]


def _to_float(val):
    try:
        return float(val)
    except (TypeError, ValueError):
        return None


def _serialize(report):
    if report is None:
        return None
    report["_id"] = str(report["_id"])
    report["user_id"] = str(report["user_id"])
    if isinstance(report.get("createdAt"), datetime):
        report["createdAt"] = report["createdAt"].isoformat()
    return report


@compare_bp.route("/compare/latest", methods=["GET"])
@jwt_required()
def compare_latest():
    uid = get_jwt_identity()
    db = get_db()

    # Fetch two most recent reports
    cursor = (
        db.reports.find({"user_id": ObjectId(uid)})
        .sort("createdAt", -1)
        .limit(2)
    )
    recents = list(cursor)

    latest = recents[0] if len(recents) >= 1 else None
    previous = recents[1] if len(recents) >= 2 else None

    comparisons = []
    if latest:
        latest_vals = latest.get("raw_values", {})
        prev_vals = previous.get("raw_values", {}) if previous else {}

        for key, label, unit in TRACKED_KEYS:
            lv = _to_float(latest_vals.get(key))
            pv = _to_float(prev_vals.get(key))

            if lv is None:
                continue

            if pv is None:
                trend = "NO_PREVIOUS"
                diff = None
            elif lv > pv:
                trend = "UP"
                diff = round(lv - pv, 2)
            elif lv < pv:
                trend = "DOWN"
                diff = round(lv - pv, 2)
            else:
                trend = "SAME"
                diff = 0.0

            comparisons.append({
                "key": key,
                "label": label,
                "unit": unit,
                "latest_value": lv,
                "previous_value": pv,
                "difference": diff,
                "trend": trend,
            })

    return jsonify({
        "success": True,
        "latest_report": _serialize(latest),
        "previous_report": _serialize(previous),
        "comparisons": comparisons,
    }), 200
