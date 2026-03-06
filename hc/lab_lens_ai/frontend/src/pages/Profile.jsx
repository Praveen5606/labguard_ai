import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const BLOOD_GROUPS = ["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"];

export default function Profile() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", age: "", gender: "", height: "", weight: "", bloodGroup: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [serverErr, setServerErr] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { navigate("/login"); return; }
    fetch("/api/auth/profile", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => {
        if (data.code === "errUnauthorized") { navigate("/login"); return; }
        setForm({ name: data.name, age: data.age, gender: data.gender, height: data.height, weight: data.weight, bloodGroup: data.bloodGroup });
      })
      .catch(() => setServerErr(t("errGeneric")))
      .finally(() => setLoading(false));
  }, []);

  function set(field) { return e => setForm(f => ({ ...f, [field]: e.target.value })); }

  async function handleSave(ev) {
    ev.preventDefault();
    setSaving(true);
    setServerErr("");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setServerErr(t(data.code || "errGeneric")); }
      else { setEditing(false); }
    } catch { setServerErr(t("errGeneric")); }
    finally { setSaving(false); }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  if (loading) return <div className="page-center">{t("loading")}</div>;

  return (
    <div className="page-wrapper">
      <div className="card">
        <h2 className="page-title">{t("profileTitle")}</h2>
        {serverErr && <p className="error-banner">{serverErr}</p>}

        {!editing ? (
          <>
            <dl className="profile-dl">
              {[["name", t("name")], ["age", t("age")], ["gender", t("gender")],
                ["height", t("height")], ["weight", t("weight")], ["bloodGroup", t("bloodGroup")]].map(([k, label]) => (
                <div key={k} className="profile-row">
                  <dt>{label}</dt>
                  <dd>{form[k] || "—"}</dd>
                </div>
              ))}
            </dl>
            <button className="btn-primary" onClick={() => setEditing(true)}>{t("editProfile")}</button>
          </>
        ) : (
          <form onSubmit={handleSave}>
            <div className="form-grid">
              {[["name", t("name")], ["age", t("age"), "number"], ["height", t("height"), "number"], ["weight", t("weight"), "number"]].map(([k, label, type = "text"]) => (
                <div key={k} className="field-group">
                  <label htmlFor={k}>{label}</label>
                  <input id={k} type={type} value={form[k]} onChange={set(k)} />
                </div>
              ))}

              <div className="field-group">
                <label htmlFor="gender">{t("gender")}</label>
                <select id="gender" value={form.gender} onChange={set("gender")}>
                  <option value="">—</option>
                  <option value="male">{t("maleOption")}</option>
                  <option value="female">{t("femaleOption")}</option>
                  <option value="other">{t("otherOption")}</option>
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="bloodGroup">{t("bloodGroup")}</label>
                <select id="bloodGroup" value={form.bloodGroup} onChange={set("bloodGroup")}>
                  <option value="">—</option>
                  {BLOOD_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
            </div>

            <div className="btn-row">
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? t("loading") : t("saveChanges")}
              </button>
              <button type="button" className="btn-secondary" onClick={() => setEditing(false)}>{t("cancel")}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
