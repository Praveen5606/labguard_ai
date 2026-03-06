import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import i18n from "../i18n";

// Labels use native script — no translation key needed
const LANGS = [
  { code: "en", label: "EN" },
  { code: "ta", label: "தமிழ்" },
  { code: "hi", label: "हिन्दी" },
];

export default function LanguageSwitcher() {
  const { i18n: i18nInstance } = useTranslation();
  const current = i18nInstance.language;

  // Sync from localStorage on first mount (handles external changes)
  useEffect(() => {
    const saved = localStorage.getItem("lang");
    if (saved && saved !== i18nInstance.language) {
      i18n.changeLanguage(saved);
    }
  }, []);

  function switchLang(code) {
    i18n.changeLanguage(code);
    localStorage.setItem("lang", code);
  }

  return (
    <div className="lang-switcher" role="group" aria-label="Language selector">
      {LANGS.map(({ code, label }) => (
        <button
          key={code}
          className={`lang-btn${current === code ? " active" : ""}`}
          onClick={() => switchLang(code)}
          aria-pressed={current === code}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
