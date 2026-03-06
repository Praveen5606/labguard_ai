import { useEffect } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../components/LanguageSwitcher";

export default function DashboardLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem("token")) navigate("/login", { replace: true });
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <nav className="top-navbar">
        <NavLink to="/choose" className="navbar-brand">{t("appTitle")}</NavLink>

        <div className="navbar-links">
          <NavLink to="/manual"  className={({ isActive }) => "nav-link" + (isActive ? " nav-link--active" : "")}>{t("manualEntry")}</NavLink>
          <NavLink to="/upload"  className={({ isActive }) => "nav-link" + (isActive ? " nav-link--active" : "")}>{t("uploadReport")}</NavLink>
          <NavLink to="/history" className={({ isActive }) => "nav-link" + (isActive ? " nav-link--active" : "")}>{t("viewHistory")}</NavLink>
          <NavLink to="/profile" className={({ isActive }) => "nav-link" + (isActive ? " nav-link--active" : "")}>{t("profile")}</NavLink>
        </div>

        <div className="navbar-right">
          <LanguageSwitcher />
          <button className="btn-logout" onClick={handleLogout}>{t("logout")}</button>
        </div>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
