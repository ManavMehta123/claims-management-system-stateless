import React, { useEffect, useState } from "react";
import { Routes, Route, NavLink } from "react-router-dom";
import PolicyholdersPage from "./pages/PolicyholdersPage";
import PoliciesPage from "./pages/PoliciesPage";
import ClaimsPage from "./pages/ClaimsPage";
import { api } from "./api/api";

export default function App() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth(null));
  }, []);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-dot" />
          Claims Management System
        </div>
        <nav className="nav">
          <NavLink to="/" end>Policyholders</NavLink>
          <NavLink to="/policies">Policies</NavLink>
          <NavLink to="/claims">Claims</NavLink>
        </nav>
        {health && (
          <span className={`status-pill ${health.mode?.includes("stateful") ? "stateful" : "stateless"}`}>
            {health.mode}
          </span>
        )}
      </header>
      <main className="content">
        <Routes>
          <Route path="/" element={<PolicyholdersPage />} />
          <Route path="/policies" element={<PoliciesPage />} />
          <Route path="/claims" element={<ClaimsPage />} />
        </Routes>
      </main>
    </div>
  );
}
