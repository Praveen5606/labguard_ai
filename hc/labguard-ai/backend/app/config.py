"""
LabGuard AI - Configuration
"""
import os
from datetime import timedelta
from dotenv import load_dotenv

load_dotenv()


class Config:
    # Flask
    SECRET_KEY = os.getenv("SECRET_KEY", "labguard-secret-change-in-production")

    # JWT
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "labguard-jwt-secret-change-in-production")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=12)

    # MongoDB
    MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/labguard_ai")

    # Upload
    MAX_CONTENT_LENGTH = 10 * 1024 * 1024  # 10 MB
    ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "bmp", "tiff", "tif", "pdf"}

    # OCR — Windows paths (leave blank on Linux/Mac; auto-detected)
    # Tesseract:  https://github.com/UB-Mannheim/tesseract/wiki
    # Poppler:    https://github.com/oschwartz10612/poppler-windows/releases
    TESSERACT_CMD  = os.getenv("TESSERACT_CMD",  r"C:\Program Files\Tesseract-OCR\tesseract.exe")
    POPPLER_PATH   = os.getenv("POPPLER_PATH",   r"C:\poppler\Library\bin")
