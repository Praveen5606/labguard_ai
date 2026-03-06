"""
LabGuard AI - Report Routes
POST /api/reports/analyze
POST /api/reports/manual
POST /api/reports/upload
GET  /api/reports
GET  /api/reports/<id>
GET  /api/reports/trends/all
"""
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from datetime import datetime, timezone

from app.db import get_db
from app.services.interpreter import interpret
from app.services.ocr_service import extract_from_upload
from app.services.food_recommendations import get_food_recommendations
from app.utils.validators import validate_lab_values

report_bp = Blueprint("reports", __name__)


def _require_complete_profile(uid: str, db) -> bool:
    user = db.users.find_one({"_id": ObjectId(uid)}, {"profile": 1})
    if not user:
        return False
    p = user.get("profile", {})
    return all(p.get(f) for f in ["name", "age", "gender", "height", "weight", "blood_group"])


def _serialize_report(report: dict) -> dict:
    report["_id"] = str(report["_id"])
    report["user_id"] = str(report["user_id"])
    if isinstance(report.get("createdAt"), datetime):
        report["createdAt"] = report["createdAt"].isoformat()
    return report


@report_bp.route("/manual", methods=["POST"])
@jwt_required()
def submit_manual():
    uid = get_jwt_identity()
    db = get_db()

    if not _require_complete_profile(uid, db):
        return jsonify({"success": False, "message": "Please complete your profile first."}), 403

    data = request.get_json(silent=True) or {}
    raw_values = data.get("values", {})

    errors = validate_lab_values(raw_values)
    if errors:
        return jsonify({"success": False, "message": errors[0]}), 400

    user = db.users.find_one({"_id": ObjectId(uid)}, {"profile": 1})
    interpreted = interpret(raw_values, user.get("profile", {}))

    report_doc = {
        "user_id": ObjectId(uid),
        "test_date": data.get("test_date", datetime.now(timezone.utc).strftime("%Y-%m-%d")),
        "raw_values": raw_values,
        "interpreted": interpreted,
        "source": "manual",
        "ocr_text": None,
        "createdAt": datetime.now(timezone.utc),
    }
    result = db.reports.insert_one(report_doc)

    return jsonify({
        "success": True,
        "message": "Report saved.",
        "report_id": str(result.inserted_id),
        "interpreted": interpreted,
    }), 201


@report_bp.route("/upload", methods=["POST"])
@jwt_required()
def submit_upload():
    uid = get_jwt_identity()
    db = get_db()

    if not _require_complete_profile(uid, db):
        return jsonify({"success": False, "message": "Please complete your profile first."}), 403

    if "file" not in request.files:
        return jsonify({"success": False, "message": "No file provided. Use field name 'file'."}), 400

    uploaded = request.files["file"]
    if not uploaded.filename:
        return jsonify({"success": False, "message": "No file selected."}), 400

    allowed = current_app.config.get("ALLOWED_EXTENSIONS", set())
    ext = uploaded.filename.rsplit(".", 1)[-1].lower() if "." in uploaded.filename else ""
    if ext not in allowed:
        return jsonify({"success": False, "message": f"Unsupported file type: .{ext}"}), 400

    file_bytes = uploaded.read()
    if len(file_bytes) > current_app.config["MAX_CONTENT_LENGTH"]:
        return jsonify({"success": False, "message": "File exceeds 10 MB limit."}), 413

    # OCR extraction
    ocr_result = extract_from_upload(file_bytes, uploaded.filename)
    extracted_values = ocr_result.get("values", {})
    ocr_text = ocr_result.get("text", "")
    ocr_warning = ocr_result.get("warning")

    # If user also sent confirmed/manually overridden values, use those
    override_json = request.form.get("values")
    if override_json:
        import json
        try:
            extracted_values = json.loads(override_json)
        except Exception:
            pass

    errors = validate_lab_values(extracted_values) if extracted_values else []

    user = db.users.find_one({"_id": ObjectId(uid)}, {"profile": 1})
    interpreted = interpret(extracted_values, user.get("profile", {})) if not errors else []

    report_doc = {
        "user_id": ObjectId(uid),
        "test_date": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "raw_values": extracted_values,
        "interpreted": interpreted,
        "source": "upload",
        "ocr_text": ocr_text,
        "createdAt": datetime.now(timezone.utc),
    }
    result = db.reports.insert_one(report_doc)

    resp = {
        "success": True,
        "message": "Report saved." if not errors else "Report saved (no values interpreted).",
        "report_id": str(result.inserted_id),
        "extracted_values": extracted_values,
        "interpreted": interpreted,
    }
    if ocr_warning:
        resp["warning"] = ocr_warning
    return jsonify(resp), 201

@report_bp.route("/extract", methods=["POST"])
@jwt_required()
def extract_report():
    """OCR-only: extract values from an uploaded file without saving to the DB.
    Returns extracted_values and raw ocr_text for the frontend review step."""
    if "file" not in request.files:
        return jsonify({"success": False, "message": "No file provided. Use field name 'file'."}), 400

    uploaded = request.files["file"]
    if not uploaded.filename:
        return jsonify({"success": False, "message": "No file selected."}), 400

    allowed = current_app.config.get("ALLOWED_EXTENSIONS", set())
    ext = uploaded.filename.rsplit(".", 1)[-1].lower() if "." in uploaded.filename else ""
    if ext not in allowed:
        return jsonify({"success": False, "message": f"Unsupported file type: .{ext}"}), 400

    file_bytes = uploaded.read()
    if len(file_bytes) > current_app.config["MAX_CONTENT_LENGTH"]:
        return jsonify({"success": False, "message": "File exceeds 10 MB limit."}), 413

    ocr_result = extract_from_upload(file_bytes, uploaded.filename)
    extracted_values = ocr_result.get("values", {})
    ocr_text         = ocr_result.get("text", "")
    ocr_warning      = ocr_result.get("warning")

    resp = {
        "success":          True,
        "extracted_values": extracted_values,
        "ocr_text":         ocr_text,
    }
    if ocr_warning:
        resp["warning"] = ocr_warning
    return jsonify(resp), 200


@jwt_required()
def get_reports():
    uid = get_jwt_identity()
    db = get_db()
    limit = min(int(request.args.get("limit", 20)), 100)

    cursor = db.reports.find(
        {"user_id": ObjectId(uid)},
        {"raw_values": 1, "interpreted": 1, "source": 1, "test_date": 1, "createdAt": 1}
    ).sort("createdAt", -1).limit(limit)

    reports = [_serialize_report(r) for r in cursor]
    return jsonify({"success": True, "count": len(reports), "reports": reports}), 200


@report_bp.route("/<report_id>", methods=["GET"])
@jwt_required()
def get_report(report_id):
    uid = get_jwt_identity()
    db = get_db()
    try:
        oid = ObjectId(report_id)
    except Exception:
        return jsonify({"success": False, "message": "Invalid report ID."}), 400

    report = db.reports.find_one({"_id": oid, "user_id": ObjectId(uid)})
    if not report:
        return jsonify({"success": False, "message": "Report not found."}), 404

    return jsonify({"success": True, "report": _serialize_report(report)}), 200


@report_bp.route("/analyze", methods=["POST"])
@jwt_required()
def analyze_report():
    """Interpret values, attach food recommendations, save and return results on one call."""
    uid = get_jwt_identity()
    db = get_db()

    if not _require_complete_profile(uid, db):
        return jsonify({"success": False, "message": "Please complete your profile first."}), 403

    data = request.get_json(silent=True) or {}
    raw_values = data.get("values", {})

    # Accept fasting_glucose / total_cholesterol field names from frontend
    key_aliases = {
        "fasting_glucose":    "glucose",
        "total_cholesterol":  "cholesterol",
    }
    normalised = {}
    for k, v in raw_values.items():
        normalised[key_aliases.get(k, k)] = v
    raw_values = normalised

    errors = validate_lab_values(raw_values)
    if errors:
        return jsonify({"success": False, "message": errors[0]}), 400

    user = db.users.find_one({"_id": ObjectId(uid)}, {"profile": 1})
    interpreted = interpret(raw_values, user.get("profile", {}))

    # Attach food recommendations to each result
    results = []
    for item in interpreted:
        foods = get_food_recommendations(item["key"], item["status"])
        results.append({
            "test":        item["label"],
            "key":         item["key"],
            "value":       item["value"],
            "unit":        item["unit"],
            "status":      item["status"],
            "reference_range": item["reference_range"],
            "explanation": item["explanation"],
            "foods":       foods,
            "disclaimer":  item["disclaimer"],
        })

    report_doc = {
        "user_id":            ObjectId(uid),
        "test_date":          data.get("test_date", datetime.now(timezone.utc).strftime("%Y-%m-%d")),
        "raw_values":         raw_values,
        "interpreted":        results,
        "food_recommendations": {r["key"]: r["foods"] for r in results},
        "source":             "manual",
        "ocr_text":           None,
        "createdAt":          datetime.now(timezone.utc),
    }
    inserted = db.reports.insert_one(report_doc)

    return jsonify({
        "success":   True,
        "report_id": str(inserted.inserted_id),
        "results":   results,
    }), 201


@report_bp.route("/history", methods=["GET"])
@jwt_required()
def get_history():
    """Return all reports for the authenticated user, newest first, in a flat summary format."""
    uid = get_jwt_identity()
    db = get_db()
    limit = min(int(request.args.get("limit", 50)), 200)

    cursor = db.reports.find(
        {"user_id": ObjectId(uid)},
        {"raw_values": 1, "test_date": 1, "source": 1, "createdAt": 1, "interpreted": 1}
    ).sort("createdAt", -1).limit(limit)

    reports = []
    for r in cursor:
        rv = r.get("raw_values") or {}
        reports.append({
            "id":          str(r["_id"]),
            "date":        r.get("test_date") or (
                r["createdAt"].strftime("%Y-%m-%d")
                if isinstance(r.get("createdAt"), datetime) else "Unknown"
            ),
            "source":      r.get("source", "manual"),
            "hemoglobin":  rv.get("hemoglobin"),
            "glucose":     rv.get("glucose"),
            "cholesterol": rv.get("cholesterol"),
            "hdl":         rv.get("hdl"),
            "ldl":         rv.get("ldl"),
            "triglycerides": rv.get("triglycerides"),
            "param_count": len(r.get("interpreted") or []),
        })

    return jsonify({"success": True, "reports": reports}), 200


@report_bp.route("/trends/all", methods=["GET"])
@jwt_required()
def trends_all():
    uid = get_jwt_identity()
    db = get_db()

    cursor = db.reports.find(
        {"user_id": ObjectId(uid)},
        {"raw_values": 1, "test_date": 1, "createdAt": 1}
    ).sort("createdAt", 1)

    KEYS = ["hemoglobin", "glucose", "cholesterol", "hdl", "ldl", "triglycerides"]
    series = {k: [] for k in KEYS}

    for r in cursor:
        date_str = r.get("test_date") or (
            r["createdAt"].strftime("%Y-%m-%d") if isinstance(r.get("createdAt"), datetime) else "unknown"
        )
        for k in KEYS:
            v = r.get("raw_values", {}).get(k)
            if v is not None:
                try:
                    series[k].append({"date": date_str, "value": float(v)})
                except (TypeError, ValueError):
                    pass

    return jsonify({"success": True, "trends": series}), 200
