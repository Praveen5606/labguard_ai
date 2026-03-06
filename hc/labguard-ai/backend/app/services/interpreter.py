"""
LabGuard AI - Lab Test Interpreter Service

Delegates interpretation to the dataset-backed lab_dataset module.
NEVER diagnoses diseases.
"""

from .lab_dataset import get_interpretation

DISCLAIMER = (
    "This system provides informational insights only and does not replace "
    "professional medical advice."
)

# Maps internal report keys -> CSV test_name values and display labels
_KEY_MAP = {
    "hemoglobin":    {"test_name": "Hemoglobin",        "label": "Hemoglobin"},
    "glucose":       {"test_name": "Fasting Glucose",   "label": "Fasting Glucose"},
    "cholesterol":   {"test_name": "Total Cholesterol", "label": "Total Cholesterol"},
    "hdl":           {"test_name": "HDL Cholesterol",   "label": "HDL Cholesterol"},
    "ldl":           {"test_name": "LDL Cholesterol",   "label": "LDL Cholesterol"},
    "triglycerides": {"test_name": "Triglycerides",     "label": "Triglycerides"},
    # CBC
    "wbc":           {"test_name": "WBC",               "label": "WBC"},
    "rbc":           {"test_name": "RBC",               "label": "RBC"},
    "platelets":     {"test_name": "Platelets",         "label": "Platelets"},
}


def interpret(values: dict, profile: dict) -> list:
    """
    Interpret lab values using the CSV reference-range dataset.

    Args:
        values:  dict of {key: numeric_value}  (keys match _KEY_MAP)
        profile: user profile dict (gender used for gender-sensitive ranges)

    Returns:
        list of interpretation dicts, one per supplied value
    """
    gender = (profile or {}).get("gender", "")
    results = []

    for key, raw_val in values.items():
        if raw_val is None:
            continue
        try:
            value = float(raw_val)
        except (TypeError, ValueError):
            continue

        meta = _KEY_MAP.get(key)
        if meta is None:
            continue

        interp = get_interpretation(meta["test_name"], value, gender)

        results.append({
            "key":             key,
            "label":           meta["label"],
            "value":           value,
            "unit":            interp["unit"],
            "status":          interp["status"],
            "reference_range": interp["reference_range"],
            "explanation":     interp["explanation"],
            "disclaimer":      DISCLAIMER,
        })

    return results
