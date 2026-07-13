import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";

// Public pages
import Login    from "./pages/Login";
import Register from "./pages/Register";

// Dashboard pages
import Dashboard       from "./pages/Dashboard";
import CookiePage      from "./pages/modules/CookiePage";
import AgeVerification from "./pages/modules/AgeVerification";
import History         from "./pages/History";
import Settings        from "./pages/Settings";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public — root goes straight to login (internal tool) */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Dashboard — protected, sidebar layout */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index             element={<Dashboard />} />
            <Route path="cookie"     element={<CookiePage />} />
            <Route path="age-verify" element={<AgeVerification />} />
            <Route path="history"    element={<History />} />
            <Route path="settings"   element={<Settings />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
