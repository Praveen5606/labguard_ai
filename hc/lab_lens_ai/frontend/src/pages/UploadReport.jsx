import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const REVIEW_FIELDS = [
  { key: "hemoglobin",   step: "0.1",  min: 1,   max: 30   },
  { key: "wbc",          step: "0.1",  min: 0.1,  max: 100  },
  { key: "rbc",          step: "0.01", min: 0.5,  max: 15   },
  { key: "platelets",    step: "1",    min: 10,   max: 2000 },
  { key: "glucose",      step: "1",    min: 20,   max: 600  },
  { key: "cholesterol",  step: "1",    min: 50,   max: 600  },
  { key: "hdl",          step: "1",    min: 5,    max: 200  },
  { key: "ldl",          step: "1",    min: 10,   max: 400  },
  { key: "triglycerides",step: "1",    min: 20,   max: 2000 },
];

export default function UploadReport() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [extracting, setExtracting] = useState(false);
  const [extracted, setExtracted] = useState(false);
  const [reviewValues, setReviewValues] = useState(
    Object.fromEntries(REVIEW_FIELDS.map(f => [f.key, ""]))
  );
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");

  async function handleExtract(ev) {
    ev.preventDefault();
    if (!file) { setError(t("requiredField")); return; }
    setError("");
    setExtracting(true);
    try {
      const token = localStorage.getItem("token");
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/reports/extract", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) { setError(t(data.code || "errGeneric")); return; }
      if (data.warning) setWarning(data.warning);
      const newVals = { ...reviewValues };
      Object.entries(data.values || {}).forEach(([k, v]) => {
        if (k in newVals) newVals[k] = String(v);
      });
      setReviewValues(newVals);
      setExtracted(true);
    } catch { setError(t("errGeneric")); }
    finally { setExtracting(false); }
  }

  async function handleAnalyze(ev) {
    ev.preventDefault();
    const labValues = {};
    REVIEW_FIELDS.forEach(({ key }) => {
      const n = parseFloat(reviewValues[key]);
      if (!isNaN(n)) labValues[key] = n;
    });
    if (!Object.keys(labValues).length) { setError(t("requiredField")); return; }
    setError("");
    setAnalyzing(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/reports/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ lab_values: labValues, source: "upload" }),
      });
      const data = await res.json();
      if (!res.ok) { setError(t(data.code || "errGeneric")); }
      else { navigate("/analysis", { state: { results: data } }); }
    } catch { setError(t("errGeneric")); }
    finally { setAnalyzing(false); }
  }

  return (
    <div className="page-wrapper">
      <div className="page-back">
        <button className="btn-ghost" onClick={() => navigate("/choose")}>← {t("chooseOptionTitle")}</button>
      </div>

      <div className="card">
        <h2 className="page-title">{t("uploadTitle")}</h2>
        {error && <p className="error-banner">{error}</p>}
        {warning && <p className="warn-banner">{warning}</p>}

        {/* Step 1 — upload */}
        <form onSubmit={handleExtract}>
          <div className="field-group">
            <label htmlFor="report-file">{t("chooseFile")}</label>
            <input id="report-file" type="file" accept=".pdf,.jpg,.jpeg,.png"
              onChange={e => { setFile(e.target.files[0]); setExtracted(false); setWarning(""); }} />
          </div>
          <button type="submit" className="btn-primary" disabled={extracting || !file}>
            {extracting ? t("extracting") : t("extractBtn")}
          </button>
        </form>

        {/* Step 2 — review & analyze */}
        {extracted && (
          <form onSubmit={handleAnalyze} className="review-section">
            <h3 className="section-title">{t("reviewValues")}</h3>
            <div className="form-grid">
              {REVIEW_FIELDS.map(({ key, step, min, max }) => (
                <div key={key} className="field-group">
                  <label htmlFor={`r_${key}`}>{t(key)}</label>
                  <input
                    id={`r_${key}`} type="number" step={step} min={min} max={max}
                    placeholder={t("noValueFound")}
                    value={reviewValues[key]}
                    onChange={e => setReviewValues(v => ({ ...v, [key]: e.target.value }))}
                  />
                </div>
              ))}
            </div>
            <button type="submit" className="btn-primary" disabled={analyzing}>
              {analyzing ? t("loading") : t("analyzeBtn2")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
