import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

export default function ViewHistory() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { navigate("/login"); return; }
    fetch("/api/reports/history", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => {
        if (data.code === "errUnauthorized") { navigate("/login"); return; }
        setReports(Array.isArray(data) ? data : []);
      })
      .catch(() => setError(t("errGeneric")))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id) {
    const token = localStorage.getItem("token");
    try {
      await fetch(`/api/reports/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      setReports(r => r.filter(rep => rep._id !== id));
    } catch { setError(t("errGeneric")); }
  }

  if (loading) return <div className="page-center">{t("loading")}</div>;

  return (
    <div className="page-wrapper">
      <div className="page-back">
        <button className="btn-ghost" onClick={() => navigate("/choose")}>← {t("chooseOptionTitle")}</button>
      </div>

      <div className="card">
        <h2 className="page-title">{t("historyTitle")}</h2>
        {error && <p className="error-banner">{error}</p>}

        {reports.length === 0 ? (
          <p className="empty-state">{t("noHistory")}</p>
        ) : (
          <div className="history-list">
            {reports.map(rep => (
              <div key={rep._id} className="history-card">
                <div className="history-card__date">
                  {new Date(rep.createdAt).toLocaleDateString()}
                </div>
                <div className="history-card__summary">
                  {Object.entries(rep.summary || {}).map(([k, v]) => (
                    <span key={k} className="history-card__pill">{k}: {v}</span>
                  ))}
                </div>
                <div className="history-card__actions">
                  <button className="btn-secondary"
                    onClick={() => navigate("/analysis", { state: { results: rep } })}>
                    {t("viewReport")}
                  </button>
                  <button className="btn-danger" onClick={() => handleDelete(rep._id)}>
                    {t("deleteReport")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
