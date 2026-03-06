import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import LanguageSwitcher from "../components/LanguageSwitcher";

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverErr, setServerErr] = useState("");
  const [loading, setLoading] = useState(false);

  function validate() {
    const e = {};
    if (!form.email) e.email = t("requiredField");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = t("invalidEmail");
    if (!form.password) e.password = t("requiredField");
    return e;
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setLoading(true);
    setServerErr("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerErr(t(data.code || "errGeneric"));
      } else {
        localStorage.setItem("token", data.token);
        navigate("/choose");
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
        <h2 className="auth-heading">{t("loginTitle")}</h2>

        {serverErr && <p className="error-banner">{serverErr}</p>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="email">{t("email")}</label>
            <input
              id="email" type="email" autoComplete="email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              className={errors.email ? "input-error" : ""}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="field-group">
            <label htmlFor="password">{t("password")}</label>
            <input
              id="password" type="password" autoComplete="current-password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              className={errors.password ? "input-error" : ""}
            />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <div className="forgot-row">
            <Link to="/forgot-password">{t("forgotPasswordLink")}</Link>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? t("loading") : t("loginBtn")}
          </button>
        </form>

        <p className="auth-switch">
          {t("dontHaveAccount")} <Link to="/signup">{t("signupBtn")}</Link>
        </p>
      </div>
    </div>
  );
}
