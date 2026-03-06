import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const OPTIONS = [
  { key: "manualEntry",    subtitle: "manualEntrySubtitle",    icon: "✏️",  path: "/manual" },
  { key: "uploadReport",   subtitle: "uploadReportSubtitle",   icon: "📄",  path: "/upload" },
  { key: "viewHistory",    subtitle: "viewHistorySubtitle",    icon: "📋",  path: "/history" },
  { key: "profile",        subtitle: null,                      icon: "👤",  path: "/profile" },
];

export default function ChooseOption() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="page-wrapper">
      <h2 className="page-title center">{t("chooseOptionTitle")}</h2>

      <div className="option-grid">
        {OPTIONS.map(({ key, subtitle, icon, path }) => (
          <button key={key} className="option-card" onClick={() => navigate(path)}>
            <span className="option-icon">{icon}</span>
            <span className="option-label">{t(key)}</span>
            {subtitle && <span className="option-subtitle">{t(subtitle)}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
