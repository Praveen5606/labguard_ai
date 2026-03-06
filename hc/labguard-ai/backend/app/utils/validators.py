"""
LabGuard AI - Input Validators
"""
import re


def validate_signup(data: dict) -> list:
    errors = []

    email = str(data.get("email", "")).strip()
    if not email:
        errors.append("Email is required.")
    elif not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
        errors.append("Invalid email address.")

    password = str(data.get("password", ""))
    if not password:
        errors.append("Password is required.")
    elif len(password) < 8:
        errors.append("Password must be at least 8 characters.")

    confirm = str(data.get("confirm_password", ""))
    if not confirm:
        errors.append("Please confirm your password.")
    elif password and confirm and password != confirm:
        errors.append("Passwords do not match.")

    return errors


def validate_login(data: dict) -> list:
    errors = []
    if not data.get("email"):
        errors.append("Email is required.")
    if not data.get("password"):
        errors.append("Password is required.")
    return errors


def validate_lab_values(values: dict) -> list:
    """
    At least one recognised lab key must be present with a positive numeric value.
    """
    VALID_KEYS = {
        "hemoglobin", "glucose", "cholesterol", "hdl", "ldl", "triglycerides",
        # CBC
        "wbc", "rbc", "platelets",
    }

    if not isinstance(values, dict):
        return ["Lab values must be an object/dictionary."]

    valid_found = False
    for key, val in values.items():
        if key not in VALID_KEYS:
            continue
        try:
            f = float(val)
            if f > 0:
                valid_found = True
        except (TypeError, ValueError):
            return [f"Invalid value for '{key}': must be a positive number."]

    if not valid_found:
        return ["Please provide at least one valid lab value (hemoglobin, glucose, cholesterol, hdl, ldl, or triglycerides)."]

    return []
