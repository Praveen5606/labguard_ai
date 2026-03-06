import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import LanguageSwitcher from "../components/LanguageSwitcher";

const BLOOD_GROUPS = ["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"];

export default function Signup() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "", email: "", password: "", confirmPassword: "",
    age: "", gender: "", height: "", weight: "", bloodGroup: "",
  });
  const [errors, setErrors] = useState({});
  const [serverErr, setServerErr] = useState("");
  const [loading, setLoading] = useState(false);

  function set(field) {
    return e => setForm(f => ({ ...f, [field]: e.target.value }));
  }

  function validate() {
    const e = {};
    if (!form.name) e.name = t("requiredField");
    if (!form.email) e.email = t("requiredField");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = t("invalidEmail");
    if (!form.password) e.password = t("requiredField");
    else if (form.password.length < 8) e.password = t("passwordMin");
    if (!form.confirmPassword) e.confirmPassword = t("requiredField");
    else if (form.confirmPassword !== form.password) e.confirmPassword = t("passwordsNoMatch");
    const ageNum = Number(form.age);
    if (!form.age) e.age = t("requiredField");
    else if (!Number.isInteger(ageNum) || ageNum < 1 || ageNum > 120) e.age = t("invalidAge");
    if (!form.gender) e.gender = t("requiredField");
    if (!form.height) e.height = t("requiredField");
    if (!form.weight) e.weight = t("requiredField");
    if (!form.bloodGroup) e.bloodGroup = t("requiredField");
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
      const res = await fetch("/api/auth/signup", {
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

  function field(id, label, type = "text", extra = {}) {
    return (
      <div className="field-group">
        <label htmlFor={id}>{label}</label>
        <input id={id} type={type} value={form[id]} onChange={set(id)}
          className={errors[id] ? "input-error" : ""} {...extra} />
        {errors[id] && <span className="field-error">{errors[id]}</span>}
      </div>
    );
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-topbar">
        <LanguageSwitcher />
      </div>
      <div className="auth-card auth-card--wide">
        <h1 className="app-title">{t("appTitle")}</h1>
        <h2 className="auth-heading">{t("signupTitle")}</h2>

        {serverErr && <p className="error-banner">{serverErr}</p>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            {field("name", t("name"))}
            {field("email", t("email"), "email", { autoComplete: "email" })}
            {field("password", t("password"), "password", { autoComplete: "new-password" })}
            {field("confirmPassword", t("confirmPassword"), "password", { autoComplete: "new-password" })}
            {field("age", t("age"), "number", { min: 1, max: 120 })}

            <div className="field-group">
              <label htmlFor="gender">{t("gender")}</label>
              <select id="gender" value={form.gender} onChange={set("gender")}
                className={errors.gender ? "input-error" : ""}>
                <option value="">—</option>
                <option value="male">{t("maleOption")}</option>
                <option value="female">{t("femaleOption")}</option>
                <option value="other">{t("otherOption")}</option>
              </select>
              {errors.gender && <span className="field-error">{errors.gender}</span>}
            </div>

            {field("height", t("height"), "number", { min: 1 })}
            {field("weight", t("weight"), "number", { min: 1 })}

            <div className="field-group">
              <label htmlFor="bloodGroup">{t("bloodGroup")}</label>
              <select id="bloodGroup" value={form.bloodGroup} onChange={set("bloodGroup")}
                className={errors.bloodGroup ? "input-error" : ""}>
                <option value="">—</option>
                {BLOOD_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
              {errors.bloodGroup && <span className="field-error">{errors.bloodGroup}</span>}
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? t("loading") : t("signupBtn")}
          </button>
        </form>

        <p className="auth-switch">
          {t("alreadyHaveAccount")} <Link to="/login">{t("loginBtn")}</Link>
        </p>
      </div>
    </div>
  );
}
