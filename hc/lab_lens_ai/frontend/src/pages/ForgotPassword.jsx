import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import LanguageSwitcher from "../components/LanguageSwitcher";

export default function ForgotPassword() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [emailErr, setEmailErr] = useState("");
  const [sent, setSent] = useState(false);
  const [serverErr, setServerErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(ev) {
    ev.preventDefault();
    if (!email) { setEmailErr(t("requiredField")); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setEmailErr(t("invalidEmail")); return; }
    setEmailErr("");
    setLoading(true);
    setServerErr("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerErr(t(data.code || "errGeneric"));
      } else {
        setSent(true);
      }
    } catch {
      setServerErr(t("errGeneric"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-topbar">
        <LanguageSwitcher />
      </div>
      <div className="auth-card">
        <h1 className="app-title">{t("appTitle")}</h1>
        <h2 className="auth-heading">{t("resetPasswordTitle")}</h2>

        {sent ? (
          <div className="success-banner">
            <p>{t("resetEmailSent")}</p>
            <Link to="/login" className="btn-secondary">{t("backToLogin")}</Link>
          </div>
        ) : (
          <>
            <p className="auth-hint">{t("resetEmailPrompt")}</p>
            {serverErr && <p className="error-banner">{serverErr}</p>}
            <form onSubmit={handleSubmit} noValidate>
              <div className="field-group">
                <label htmlFor="email">{t("email")}</label>
                <input
                  id="email" type="email" autoComplete="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className={emailErr ? "input-error" : ""}
                />
                {emailErr && <span className="field-error">{emailErr}</span>}
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? t("loading") : t("submitBtn")}
              </button>
            </form>
            <p className="auth-switch">
              <Link to="/login">{t("backToLogin")}</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
