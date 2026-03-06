# LabGuard AI – Backend API Reference

Base URL: `http://127.0.0.1:5000`

All protected endpoints require:
```
Authorization: Bearer <jwt_token>
```

---

## Auth

### `POST /api/auth/signup`
Create a new account.

**Body**
```json
{ "email": "user@example.com", "password": "secret123" }
```

**Response `201`**
```json
{ "success": true, "token": "<jwt>", "profileComplete": false }
```

---

### `POST /api/auth/login`
Log in to an existing account.

**Body**
```json
{ "email": "user@example.com", "password": "secret123" }
```

**Response `200`**
```json
{ "success": true, "token": "<jwt>", "profileComplete": true }
```

---

## Profile

### `GET /api/profile/status` 🔒
Check whether the user's profile is complete.

**Response `200`**
```json
{ "complete": true }
```

---

### `GET /api/profile` 🔒
Fetch current profile data.

**Response `200`**
```json
{ "name": "Alice", "age": 30, "gender": "female", "height": 165, "weight": 60, "blood_group": "O+" }
```

---

### `PUT /api/profile` 🔒
Save / update profile.

**Body**
```json
{ "name": "Alice", "age": 30, "gender": "female", "height": 165, "weight": 60, "blood_group": "O+" }
```

**Response `200`**
```json
{ "success": true, "message": "Profile updated." }
```

---

## Reports

### `POST /api/reports/manual` 🔒
Submit lab values manually. Profile must be complete.

**Body**
```json
{
  "values": {
    "hemoglobin": 13.5,
    "glucose": 95,
    "cholesterol": 190,
    "hdl": 55,
    "ldl": 110,
    "triglycerides": 140
  },
  "test_date": "2024-06-15"
}
```
At least one value is required. All are optional individually.

**Response `201`**
```json
{ "success": true, "report_id": "<mongo_id>", "interpreted": [ ... ] }
```

---

### `POST /api/reports/upload` 🔒
Upload a lab report image or PDF for OCR extraction. Profile must be complete.

**Content-Type**: `multipart/form-data`

| Field | Type | Required |
|-------|------|----------|
| `file` | File (PNG/JPG/BMP/TIFF/PDF) | Yes |
| `values` | JSON string (override extracted values) | No |

**Response `201`**
```json
{
  "success": true,
  "report_id": "<mongo_id>",
  "extracted_values": { "hemoglobin": 13.5, ... },
  "warning": "pytesseract not installed – OCR unavailable.",
  "interpreted": [ ... ]
}
```

---

### `GET /api/reports` 🔒
List all reports for the authenticated user, sorted newest first.

**Query params**
| Param | Default | Description |
|-------|---------|-------------|
| `limit` | (all) | Maximum reports to return |

**Response `200`**
```json
{ "reports": [ { "_id": "...", "test_date": "...", "source": "manual", "interpreted": [...] }, ... ] }
```

---

### `GET /api/reports/<id>` 🔒
Fetch a single report by its MongoDB ObjectId.

**Response `200`**
```json
{ "report": { "_id": "...", "test_date": "...", "source": "upload", "interpreted": [ ... ] } }
```

---

### `GET /api/reports/trends/all` 🔒
Time-series data for all six parameters.

**Response `200`**
```json
{
  "trends": {
    "hemoglobin":    [ { "date": "2024-05-01", "value": 13.2 }, ... ],
    "glucose":       [ ... ],
    "cholesterol":   [ ... ],
    "hdl":           [ ... ],
    "ldl":           [ ... ],
    "triglycerides": [ ... ]
  }
}
```

---

### `GET /api/reports/compare/latest` 🔒
Compare the two most recent reports.

**Response `200`**
```json
{
  "latest_date": "2024-06-15",
  "previous_date": "2024-05-10",
  "comparisons": [
    {
      "key": "hemoglobin",
      "label": "Hemoglobin",
      "unit": "g/dL",
      "latest_value": 13.5,
      "previous_value": 12.8,
      "difference": 0.7,
      "trend": "UP"
    },
    ...
  ]
}
```

`trend` values: `UP`, `DOWN`, `SAME`, `NO_PREVIOUS`

---

## Interpretation Object Schema

Each element of the `interpreted` array has this shape:

```json
{
  "key":             "hemoglobin",
  "label":           "Hemoglobin",
  "value":           13.5,
  "unit":            "g/dL",
  "status":          "NORMAL",
  "reference_range": "12.0 – 16.0 g/dL",
  "explanation":     "Your hemoglobin is within the normal range.",
  "disclaimer":      "This system provides informational insights only and does not replace professional medical advice."
}
```

`status` values: `LOW`, `NORMAL`, `HIGH`

---

## Error Responses

All errors follow:
```json
{ "message": "Human-readable error description." }
```

| HTTP Status | Meaning |
|-------------|---------|
| 400 | Bad request / validation error |
| 401 | Missing or invalid JWT |
| 403 | Forbidden (e.g. profile incomplete) |
| 404 | Resource not found |
| 413 | File too large (max 10 MB) |
| 500 | Internal server error |
