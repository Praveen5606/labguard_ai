import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const BLOOD_COUNT_FIELDS = [
  { key: "hemoglobin", step: "0.1", min: 1, max: 30,   placeholder: "e.g. 14.5" },
  { key: "wbc",        step: "0.1", min: 0.1, max: 100, placeholder: "e.g. 7.5" },
  { key: "rbc",        step: "0.01", min: 0.5, max: 15, placeholder: "e.g. 4.8" },
  { key: "platelets",  step: "1",   min: 10,  max: 2000, placeholder: "e.g. 250" },
];

const LIPID_FIELDS = [
  { key: "glucose",        step: "1", min: 20,  max: 600, placeholder: "e.g. 90" },
  { key: "cholesterol",    step: "1", min: 50,  max: 600, placeholder: "e.g. 180" },
  { key: "hdl",            step: "1", min: 5,   max: 200, placeholder: "e.g. 55" },
  { key: "ldl",            step: "1", min: 10,  max: 400, placeholder: "e.g. 100" },
  { key: "triglycerides",  step: "1", min: 20,  max: 2000, placeholder: "e.g. 120" },
];

export default function ManualEntry() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const allKeys = [...BLOOD_COUNT_FIELDS, ...LIPID_FIELDS].map(f => f.key);
  const [values, setValues] = useState(Object.fromEntries(allKeys.map(k => [k, ""])));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(key, val) {
    setValues(v => ({ ...v, [key]: val }));
  }

  async function handleAnalyze(ev) {
    ev.preventDefault();
    const labValues = {};
    allKeys.forEach(k => {
      const n = parseFloat(values[k]);
      if (!isNaN(n)) labValues[k] = n;
    });
    if (!Object.keys(labValues).length) { setError(t("requiredField")); return; }
    setError("");
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/reports/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ lab_values: labValues, source: "manual" }),
      });
      const data = await res.json();
      if (!res.ok) { setError(t(data.code || "errGeneric")); }
      else { navigate("/analysis", { state: { results: data } }); }
    } catch { setError(t("errGeneric")); }
    finally { setLoading(false); }
  }

  function renderFields(fields) {
    return fields.map(({ key, step, min, max, placeholder }) => (
      <div key={key} className="field-group">
        <label htmlFor={key}>{t(key)}</label>
        <input
          id={key} type="number" step={step} min={min} max={max}
          placeholder={placeholder} value={values[key]}
          onChange={e => handleChange(key, e.target.value)}
        />
      </div>
    ));
  }

  return (
    <div className="page-wrapper">
      <div className="page-back">
        <button className="btn-ghost" onClick={() => navigate("/choose")}>← {t("chooseOptionTitle")}</button>
      </div>

      <div className="card">
        <h2 className="page-title">{t("manualEntryTitle")}</h2>
        {error && <p className="error-banner">{error}</p>}

        <form onSubmit={handleAnalyze}>
          <h3 className="section-title">{t("bloodCountSection")}</h3>
          <div className="form-grid">{renderFields(BLOOD_COUNT_FIELDS)}</div>

          <h3 className="section-title">{t("lipidSection")}</h3>
          <div className="form-grid">{renderFields(LIPID_FIELDS)}</div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? t("loading") : t("analyzeBtn")}
          </button>
        </form>
      </div>
    </div>
  );
}
