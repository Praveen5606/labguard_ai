"""
LabGuard AI – Lab Dataset Loader & Interpreter
------------------------------------------------
Loads the CSV reference ranges once at startup and provides
get_interpretation() for use by the interpreter service.
"""

import logging
import os

import pandas as pd

logger = logging.getLogger(__name__)

# ── Path resolution ────────────────────────────────────────────────────────────
# This file lives at  backend/app/services/lab_dataset.py
# Go up three levels:  services → app → backend → then into data/
_BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CSV_PATH = os.path.join(_BACKEND_DIR, "data", "lab_reference_ranges.csv")

# ── Module-level cache (loaded once) ──────────────────────────────────────────
_dataset: pd.DataFrame | None = None


def load_lab_dataset() -> pd.DataFrame:
    """
    Load (or return the cached) reference-range DataFrame.

    The CSV is read only on the first call; all subsequent calls return
    the cached copy.  On any error an empty DataFrame is returned so the
    rest of the application continues to run gracefully.

    Returns:
        pd.DataFrame with columns:
            test_name | unit | gender | min_value | max_value | status | explanation
    """
    global _dataset

    if _dataset is not None:
        return _dataset

    try:
        _dataset = pd.read_csv(CSV_PATH)
        # Normalise column names & string whitespace
        _dataset.columns = [c.strip() for c in _dataset.columns]
        for col in ("test_name", "unit", "gender", "status", "explanation"):
            _dataset[col] = _dataset[col].astype(str).str.strip()
        _dataset["min_value"] = pd.to_numeric(_dataset["min_value"], errors="coerce").fillna(0.0)
        _dataset["max_value"] = pd.to_numeric(_dataset["max_value"], errors="coerce").fillna(9999.0)
        logger.info("Lab dataset loaded: %d rows from %s", len(_dataset), CSV_PATH)
    except FileNotFoundError:
        logger.error("Dataset file not found at %s – falling back to empty dataset", CSV_PATH)
        _dataset = _empty_df()
    except Exception as exc:  # noqa: BLE001
        logger.error("Failed to load lab dataset: %s", exc)
        _dataset = _empty_df()

    return _dataset


def get_interpretation(test_name: str, value: float, gender: str) -> dict:
    """
    Return an interpretation dict for a single lab measurement.

    Lookup order:
      1. Rows matching ``test_name`` (case-insensitive) AND ``gender``
         (title-cased: "Male" / "Female").
      2. If none found, rows matching ``test_name`` AND gender == "Any".
      3. If still none, all rows for that test (broad fallback).

    The first row whose ``min_value <= value <= max_value`` is used.
    If no range matches (value outside every defined band), the last
    row in the filtered set is returned (indicates extreme high).

    Args:
        test_name: Human-readable test name matching the CSV (e.g. "Hemoglobin").
        value:     Numeric measurement to classify.
        gender:    Patient gender string ("male", "female", or empty).

    Returns:
        dict with keys: test_name, value, unit, status, reference_range, explanation
    """
    df = load_lab_dataset()

    if df.empty:
        return _unknown(test_name, value)

    name_lower = test_name.strip().lower()
    test_df = df[df["test_name"].str.lower() == name_lower]

    if test_df.empty:
        logger.warning("No reference data found for test: '%s'", test_name)
        return _unknown(test_name, value)

    # Gender-specific rows first, then "Any"
    gender_title = gender.strip().title() if gender else ""
    specific = test_df[test_df["gender"].str.title() == gender_title]
    if specific.empty:
        specific = test_df[test_df["gender"].str.lower() == "any"]
    if specific.empty:
        specific = test_df  # last-resort: use all rows for this test

    # Find the row whose range contains the value
    mask = (specific["min_value"] <= value) & (specific["max_value"] >= value)
    match = specific[mask]

    if match.empty:
        logger.warning(
            "Value %.2f is outside all defined ranges for '%s' (gender=%s)",
            value, test_name, gender,
        )
        row = specific.iloc[-1]  # use the last (highest) band
    else:
        row = match.iloc[0]

    unit   = str(row["unit"])
    min_v  = float(row["min_value"])
    max_v  = float(row["max_value"])

    return {
        "test_name":       str(row["test_name"]),
        "value":           value,
        "unit":            unit,
        "status":          str(row["status"]),
        "reference_range": _fmt_range(min_v, max_v, unit),
        "explanation":     str(row["explanation"]),
    }


# ── Helpers ────────────────────────────────────────────────────────────────────

def _empty_df() -> pd.DataFrame:
    return pd.DataFrame(
        columns=["test_name", "unit", "gender", "min_value", "max_value", "status", "explanation"]
    )


def _unknown(test_name: str, value: float) -> dict:
    return {
        "test_name":       test_name,
        "value":           value,
        "unit":            "",
        "status":          "Unknown",
        "reference_range": "N/A",
        "explanation":     "No reference data available for this test.",
    }


def _fmt_range(min_v: float, max_v: float, unit: str) -> str:
    if min_v <= 0.01:
        return f"< {max_v} {unit}".strip()
    if max_v >= 9000.0:
        return f"\u2265 {min_v} {unit}".strip()
    return f"{min_v}\u2013{max_v} {unit}".strip()
