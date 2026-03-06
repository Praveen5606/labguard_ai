import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "./layouts/DashboardLayout";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ChooseOption from "./pages/ChooseOption";
import ManualEntry from "./pages/ManualEntry";
import UploadReport from "./pages/UploadReport";
import ReportAnalysis from "./pages/ReportAnalysis";
import ViewHistory from "./pages/ViewHistory";
import Profile from "./pages/Profile";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public — language switcher shown per-page */}
        <Route path="/login"           element={<Login />} />
        <Route path="/signup"          element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Protected — DashboardLayout provides navbar + global LanguageSwitcher */}
        <Route element={<DashboardLayout />}>
          <Route path="/choose"   element={<ChooseOption />} />
          <Route path="/manual"   element={<ManualEntry />} />
          <Route path="/upload"   element={<UploadReport />} />
          <Route path="/analysis" element={<ReportAnalysis />} />
          <Route path="/history"  element={<ViewHistory />} />
          <Route path="/profile"  element={<Profile />} />
        </Route>

        {/* Default */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
