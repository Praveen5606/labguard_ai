# LabGuard AI

**AI-Based Laboratory Test Interpretation Assistant**

LabGuard AI helps users understand their blood test results with gender-sensitive reference ranges, trend tracking, and comparison between reports — all behind a secure JWT-authenticated account system.

---

## Features

- **Secure Accounts** – Sign up / log in with bcrypt-hashed passwords and JWT sessions
- **User Profile** – Age, gender, height, weight, blood group (required before submitting reports)
- **Manual Entry** – Enter 1–6 lab values directly (hemoglobin, glucose, cholesterol, HDL, LDL, triglycerides)
- **File Upload** – Upload PNG / JPG / PDF lab reports; OCR extracts values automatically (optional dependency)
- **AI Interpretation** – Each value is assessed against gender-adjusted reference ranges with plain-English explanations
- **Report History** – Browse all past reports
- **Comparison** – Side-by-side view of your two most recent reports with trend indicators
- **Trend Charts** – Line chart per parameter and a bar chart comparing latest vs. previous

---

## Requirements

| Tool | Version |
|------|---------|
| Python | 3.9 + |
| MongoDB | 6.0 + (running locally) |
| Node / npm | Not required |

---

## Quick Start

### 1. Clone / enter the project

```bash
cd c:\Users\prave\Documents\Desktop\hc\hc\labguard-ai
```

### 2. Install Python dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 3. Configure environment

```bash
copy .env.example .env
```

Edit `.env` and set a strong `JWT_SECRET_KEY`. MongoDB defaults to `mongodb://localhost:27017/labguard_ai`.

### 4. Start MongoDB

Make sure MongoDB is running. On Windows with a default install:

```bash
net start MongoDB
```

### 5. Run the backend

```bash
python run.py
```

Backend will be available at **http://127.0.0.1:5000**

### 6. Serve the frontend

Open a second terminal:

```bash
cd frontend
python -m http.server 5500
```

### 7. Open the app

Open **http://127.0.0.1:5500** in your browser.

---

## Optional: OCR Support

To enable automatic value extraction from uploaded images/PDFs:

1. Install [Tesseract OCR](https://github.com/UB-Mannheim/tesseract/wiki) and add it to your PATH.
2. Uncomment the OCR packages in `backend/requirements.txt` and reinstall:

```bash
pip install pytesseract pdf2image opencv-python Pillow
```

Without OCR, file upload still works — you simply review and confirm values manually in the two-step form.

---

## Project Structure

```
labguard-ai/
├── backend/
│   ├── run.py                  ← entry point
│   ├── .env.example
│   ├── requirements.txt
│   └── app/
│       ├── __init__.py         ← Flask app factory
│       ├── config.py
│       ├── db.py
│       ├── routes/
│       │   ├── auth_routes.py
│       │   ├── profile_routes.py
│       │   ├── report_routes.py
│       │   └── compare_routes.py
│       ├── services/
│       │   ├── interpreter.py
│       │   └── ocr_service.py
│       └── utils/
│           ├── validators.py
│           └── error_handler.py
└── frontend/
    ├── index.html              ← landing page
    ├── signup.html
    ├── login.html
    ├── profile.html
    ├── choose.html             ← dashboard
    ├── manual.html
    ├── upload.html
    ├── history.html
    ├── report.html
    ├── compare.html
    └── assets/
        ├── css/style.css
        └── js/
            ├── api.js
            ├── auth.js
            ├── signup.js
            ├── login.js
            ├── profile.js
            ├── choose.js
            ├── manual.js
            ├── upload.js
            ├── history.js
            ├── report.js
            └── compare.js
```

---

## Disclaimer

LabGuard AI provides informational insights only and **does not replace professional medical advice**. Always consult a qualified healthcare provider for diagnosis and treatment decisions.
