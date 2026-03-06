import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";

function StatusBadge({ status, t }) {
  const map = { NORMAL: "statusNormal", LOW: "statusLow", HIGH: "statusHigh" };
  return <span className={`badge badge--${status.toLowerCase()}`}>{t(map[status] || status)}</span>;
}

export default function ReportAnalysis() {
  const { t, i18n } = useTranslation();
  const { state } = useLocation();
  const navigate = useNavigate();
  const results = state?.results || null;

  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const utteranceRef = useRef(null);

  useEffect(() => {
    if (!results) navigate("/choose");
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(results),
      });
      if (res.ok) setSaved(true);
    } catch {} finally { setSaving(false); }
  }

  function buildSpeechText() {
    if (!results?.interpretations) return { text: "", voiceLang: "en-US" };
    const lang = i18n.language;
    const voiceLang = lang === "ta" ? "ta-IN" : lang === "hi" ? "hi-IN" : "en-US";
    const lines = results.interpretations.map(item => {
      const name       = t(`${item.key}_name`, { defaultValue: item.label });
      const statusText = t(`status${item.status[0]}${item.status.slice(1).toLowerCase()}`);
      const interp     = t(`interp_${item.key}_${item.status}`, { defaultValue: item.interpretation || "" });
      return `${name}: ${statusText}. ${interp}`;
    });
    return { text: lines.join(" "), voiceLang };
  }

  function handleSpeak() {
    if (speaking) {
      speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const { text, voiceLang } = buildSpeechText();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = voiceLang;
    utter.onend = () => setSpeaking(false);
    utteranceRef.current = utter;
    setSpeaking(true);
    speechSynthesis.speak(utter);
  }

  if (!results) return null;

  const { interpretations = [], food_recommendations = {} } = results;

  return (
    <div className="page-wrapper">
      <div className="page-back">
        <button className="btn-ghost" onClick={() => navigate("/choose")}>← {t("chooseOptionTitle")}</button>
      </div>

      <div className="card">
        <div className="analysis-header">
          <h2 className="page-title">{t("analysisTitle")}</h2>
          <div className="analysis-actions">
            <button className={`btn-voice${speaking ? " active" : ""}`} onClick={handleSpeak}>
              🔊 {speaking ? t("stopSpeaking") : t("speakReport")}
            </button>
            {!saved ? (
              <button className="btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? t("loading") : t("saveReport")}
              </button>
            ) : (
              <span className="success-inline">✓ {t("reportSaved")}</span>
            )}
          </div>
        </div>

        {/* Interpretation grid */}
        <div className="results-grid">
          {interpretations.map(item => {
            const interpText = t(`interp_${item.key}_${item.status}`, { defaultValue: item.interpretation ?? "" });
            return (
              <div key={item.key} className={`result-card result-card--${item.status.toLowerCase()}`}>
                <div className="result-card__label">{t(`${item.key}_name`, { defaultValue: item.label })}</div>
                <div className="result-card__value">{item.value} <span className="result-card__unit">{item.unit}</span></div>
                <StatusBadge status={item.status} t={t} />
                {interpText && <p className="result-card__interp">{interpText}</p>}
              </div>
            );
          })}
        </div>

        {/* Food recommendations */}
        {Object.keys(food_recommendations).length > 0 && (
          <div className="food-section">
            <h3 className="section-title">{t("foodRecommendations")}</h3>
            {Object.entries(food_recommendations).map(([key, { include = [], avoid = [] }]) => (
              <div key={key} className="food-card">
                <h4>{t(`${key}_name`, { defaultValue: key })}</h4>
                {include.length > 0 && (
                  <div>
                    <strong>{t("include")}:</strong>
                    <ul>{include.map((f, i) => <li key={i}>{f}</li>)}</ul>
                  </div>
                )}
                {avoid.length > 0 && (
                  <div>
                    <strong>{t("avoid")}:</strong>
                    <ul>{avoid.map((f, i) => <li key={i}>{f}</li>)}</ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Footer navigation actions */}
        <div className="analysis-footer-actions">
          <button className="btn-secondary" onClick={() => navigate("/upload")}>
            📎 {t("uploadAnotherReport")}
          </button>
          <button className="btn-secondary" onClick={() => navigate("/history")}>
            📋 {t("viewHistory")}
          </button>
        </div>
      </div>
    </div>
  );
}
