"""
LabGuard AI - OCR Service

Extracts lab values from uploaded images or PDFs.
Supports: JPG, PNG, PDF  (uses pytesseract + pdf2image).
Gracefully degrades if pytesseract / pdf2image / poppler are not available.

Windows users: set TESSERACT_CMD and POPPLER_PATH in .env — see .env.example.
"""
import os
import re
import io

# ── OCR tool paths (read once at import time) ─────────────────────────────────
_TESSERACT_CMD = os.getenv("TESSERACT_CMD", r"C:\Program Files\Tesseract-OCR\tesseract.exe")
_POPPLER_PATH  = os.getenv("POPPLER_PATH",  r"C:\poppler\Library\bin")

# ── Regex patterns ────────────────────────────────────────────────────────────
# _S = flexible separator: optional unit-in-brackets then colon/dash/pipe/spaces
# Handles:  "Hemoglobin: 13.4"  |  "Hemoglobin | 13.4"  |  "Hb (g/dL) | 13.4"
#           "WBC count  7.5"    |  "Total Leucocyte Count : 7500"
_S = r"\s*(?:\([^)]*\)\s*)?[:\-\|]?\s*"

LAB_PATTERNS = {
    "hemoglobin":    [r"h(?:a?e|a)moglobin" + _S + r"([0-9]+\.?[0-9]*)",
                      r"\bhgb" + _S + r"([0-9]+\.?[0-9]*)",
                      r"\bhb\b" + _S + r"([0-9]+\.?[0-9]*)"],
    "glucose":       [r"(?:fasting\s+)?(?:blood\s+)?glucose" + _S + r"([0-9]+\.?[0-9]*)",
                      r"\bfbs" + _S + r"([0-9]+\.?[0-9]*)",
                      r"blood\s+sugar" + _S + r"([0-9]+\.?[0-9]*)"],
    "cholesterol":   [r"total\s+cholesterol" + _S + r"([0-9]+\.?[0-9]*)",
                      r"\bcholesterol" + _S + r"([0-9]+\.?[0-9]*)"],
    "hdl":           [r"\bhdl" + _S + r"([0-9]+\.?[0-9]*)"],
    "ldl":           [r"\bldl" + _S + r"([0-9]+\.?[0-9]*)"],
    "triglycerides": [r"triglycerides?" + _S + r"([0-9]+\.?[0-9]*)",
                      r"\btrig" + _S + r"([0-9]+\.?[0-9]*)"],
    # ── Complete Blood Count ───────────────────────────────────────────────────
    "wbc":           [r"\bwbc\s*(?:count\s*)?" + _S + r"([0-9]+\.?[0-9]*)",
                      r"white\s+blood\s+(?:cell\s+)?(?:count\s*)?" + _S + r"([0-9]+\.?[0-9]*)",
                      r"total\s+leuco?cyte\s*(?:count\s*)?" + _S + r"([0-9]+\.?[0-9]*)",
                      r"\btlc\b" + _S + r"([0-9]+\.?[0-9]*)"],   # TLC common in Indian reports
    "rbc":           [r"\brbc\s*(?:count\s*)?" + _S + r"([0-9]+\.?[0-9]*)",
                      r"red\s+blood\s+(?:cell\s+)?(?:count\s*)?" + _S + r"([0-9]+\.?[0-9]*)",
                      r"erythrocytes?\s*(?:count\s*)?" + _S + r"([0-9]+\.?[0-9]*)"],
    "platelets":     [r"platelet\s*(?:count\s*)?" + _S + r"([0-9]+\.?[0-9]*)",
                      r"\bplt\s*(?:count\s*)?" + _S + r"([0-9]+\.?[0-9]*)",
                      r"thrombocytes?" + _S + r"([0-9]+\.?[0-9]*)"],
}

VALUE_RANGES = {
    "hemoglobin":    (1,     30),
    "glucose":       (20,   600),
    "cholesterol":   (50,   600),
    "hdl":           (5,    200),
    "ldl":           (10,   400),
    "triglycerides": (20,  2000),
    # CBC: accept the ×10³/µL decimal format most lab reports use
    "wbc":           (0.1,  100),   # Normal: 4–11 ×10³/µL
    "rbc":           (0.5,   15),   # Normal: M 4.5–5.9 / F 4.0–5.2 ×10⁶/µL
    "platelets":     (10,  2000),   # Normal: 150–450 ×10³/µL
}


def _parse_values(text: str) -> dict:
    text_lower = text.lower()
    found = {}
    for param, patterns in LAB_PATTERNS.items():
        lo, hi = VALUE_RANGES[param]
        for pat in patterns:
            m = re.search(pat, text_lower)
            if m:
                try:
                    raw = float(m.group(1))
                    # ── Normalise Indian/legacy large-scale formats ─────────────
                    # WBC/RBC: "7500 cells/cumm" → 7.5 ×10³/µL
                    # Platelets: "250000 /µL"    → 250  ×10³/µL
                    val = raw
                    if raw > hi:
                        val = raw / 1000.0
                    if lo <= val <= hi:
                        found[param] = round(val, 3)
                        break
                except ValueError:
                    continue
    return found


def _configure_tesseract():
    """Point pytesseract at the correct tesseract binary (important on Windows)."""
    import pytesseract
    if _TESSERACT_CMD and os.path.isfile(_TESSERACT_CMD):
        pytesseract.pytesseract.tesseract_cmd = _TESSERACT_CMD


def _extract_pdf_native(pdf_bytes: bytes) -> str:
    """
    Try PyMuPDF (fitz) native text extraction first.
    Returns non-empty string when the PDF contains selectable text (digital PDFs).
    Returns empty string for scanned/image-only PDFs so caller falls back to OCR.
    """
    try:
        import fitz  # PyMuPDF
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        pages = [page.get_text() for page in doc]
        doc.close()
        return "\n".join(pages)
    except Exception:
        return ""


# ── File-path helpers (public, as requested) ──────────────────────────────────

def extract_text_from_image(file_path: str) -> str:
    """
    Run OCR on a single image file (JPG / PNG / BMP / TIFF).
    Returns the extracted text string, or an error message.
    """
    try:
        import pytesseract
        from PIL import Image
        _configure_tesseract()
        try:
            import cv2, numpy as np
            img_cv  = cv2.imread(file_path)
            gray    = cv2.cvtColor(img_cv, cv2.COLOR_BGR2GRAY)
            _, bw   = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
            pil_img = Image.fromarray(bw)
        except Exception:
            pil_img = Image.open(file_path).convert("RGB")
        text = pytesseract.image_to_string(pil_img, config="--oem 3 --psm 6")
        print("Extracted Text:", text)
        return text
    except Exception as e:
        return f"OCR could not extract text from this file. ({e})"


def extract_text_from_pdf(file_path: str) -> str:
    """
    Convert each PDF page to an image via pdf2image then OCR it.
    Returns the combined text from all pages, or an error message.
    """
    try:
        from pdf2image import convert_from_path
        import pytesseract
        _configure_tesseract()
        kwargs = {"dpi": 300}
        if _POPPLER_PATH and os.path.isdir(_POPPLER_PATH):
            kwargs["poppler_path"] = _POPPLER_PATH
        pages = convert_from_path(file_path, **kwargs)
        texts = [pytesseract.image_to_string(p, config="--oem 3 --psm 6 -c preserve_interword_spaces=1") for p in pages]
        text = "\n".join(texts)
        print("Extracted Text:", text)
        return text
    except Exception as e:
        return f"OCR could not extract text from this file. ({e})"


def extract_text(file_path: str) -> str:
    """
    Dispatcher: choose OCR strategy based on file extension.
    Returns raw text string.
    """
    ext = os.path.splitext(file_path)[1].lower()
    if ext in (".png", ".jpg", ".jpeg", ".bmp", ".tiff", ".tif"):
        return extract_text_from_image(file_path)
    if ext == ".pdf":
        return extract_text_from_pdf(file_path)
    return "Unsupported file format"


# ── Bytes-based helpers (used internally by extract_from_upload) ──────────────

def _ocr_image_bytes(image_bytes: bytes) -> str:
    """Run pytesseract on raw image bytes. Returns extracted text."""
    import pytesseract
    _configure_tesseract()
    try:
        import cv2
        import numpy as np
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        _, binary = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        from PIL import Image
        pil_img = Image.fromarray(binary)
    except Exception:
        from PIL import Image
        pil_img = Image.open(io.BytesIO(image_bytes)).convert("RGB")

    return pytesseract.image_to_string(pil_img, config="--oem 3 --psm 6 -c preserve_interword_spaces=1")


def _ocr_pdf_bytes(pdf_bytes: bytes) -> str:
    """Extract text from PDF bytes.
    1. Try PyMuPDF native extraction (fast, perfect for digital PDFs).
    2. Fall back to pdf2image + pytesseract for scanned PDFs.
    """
    # ── Step 1: native text (digital PDFs) ───────────────────────────────────
    native = _extract_pdf_native(pdf_bytes)
    if native and len(native.strip()) > 50:
        print("[OCR] Using native PDF text extraction (no OCR needed)")
        return native

    # ── Step 2: OCR fallback for scanned PDFs ────────────────────────────────
    try:
        from pdf2image import convert_from_bytes
    except ImportError:
        raise ImportError(
            "pdf2image is not installed. Run: pip install pdf2image  "
            "and install Poppler — see .env.example for POPPLER_PATH."
        )
    _configure_tesseract()
    kwargs = {"dpi": 300}
    if _POPPLER_PATH and os.path.isdir(_POPPLER_PATH):
        kwargs["poppler_path"] = _POPPLER_PATH
    pages = convert_from_bytes(pdf_bytes, **kwargs)
    import pytesseract
    texts = []
    for page in pages:
        texts.append(pytesseract.image_to_string(page, config="--oem 3 --psm 6 -c preserve_interword_spaces=1"))
    return "\n".join(texts)


def extract_from_upload(file_bytes: bytes, filename: str) -> dict:
    """
    Public entry-point called by report_routes.py.

    Returns dict:
        text    – raw OCR text (or empty string)
        values  – extracted {key: float} mapping
        warning – human-readable warning if OCR unavailable
    """
    name_lower = filename.lower()
    text = ""
    warning = None

    try:
        if name_lower.endswith(".pdf"):
            text = _ocr_pdf_bytes(file_bytes)
        else:
            text = _ocr_image_bytes(file_bytes)

        # Debug — visible in the Flask / backend console
        print(f"[OCR] Extracted Text from '{filename}':")
        print(text or "(empty)")
        print("[OCR] ---")

    except ImportError as exc:
        warning = (
            f"OCR library not available ({exc}). "
            "Please install pytesseract, pdf2image and Tesseract, then restart the server."
        )
    except Exception as exc:
        warning = f"OCR could not extract text from this file. ({exc})"

    values = _parse_values(text) if text else {}

    if text and not values:
        warning = (
            warning or
            "OCR ran but could not find any lab values. "
            "Please enter values manually."
        )

    return {
        "text":    text,
        "values":  values,
        "warning": warning,
    }
