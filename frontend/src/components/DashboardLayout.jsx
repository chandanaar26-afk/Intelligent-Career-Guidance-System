import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

function DashboardLayout({ children, title, subtitle, badge, actions }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  // If user is not authenticated, show only the top navbar (login/registration pages)
  if (!token) {
    return (
      <div className="career-app">
        <Navbar />
        <main className="container-fluid py-4">{children}</main>
      </div>
    );
  }

  const rawStudent = localStorage.getItem("student");
  let student = null;
  try { if (rawStudent) student = JSON.parse(rawStudent); } catch { student = null; }

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("student");
    localStorage.removeItem("studentId");
    localStorage.removeItem("careerAssessment");
    navigate("/student-login");
  };

  return (
    <div className="dashboard-app-shell">
      {/* Sidebar */}
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      {/* Main Content Area */}
      <div className="dashboard-main-area">
        {/* Mobile Topbar */}
        <header className="dashboard-mobile-topbar d-lg-none">
          <button type="button" className="mobile-hamburger-btn btn btn-outline-light btn-sm" onClick={() => setMobileOpen(true)} aria-label="Open Navigation Menu">☰</button>
          <Link to="/dashboard" className="mobile-topbar-brand fw-bold ms-2 text-white">🎯 CareerGuide</Link>
          <div className="d-flex align-items-center gap-2 ms-auto me-2">
            <span className="mobile-user-pill text-white">{student?.full_name?.split(" ")[0] || "User"}</span>
            <button onClick={handleLogout} className="btn btn-sm btn-outline-light py-1 px-2" title="Sign Out">Sign Out</button>
          </div>
        </header>

        {/* Optional Page Header */}
        {(title || subtitle || badge || actions) && (
          <div className="dashboard-header-container px-3 px-sm-4 px-xl-5 pt-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div>
                {badge && <div className="mb-2"><span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-1 rounded-pill small fw-semibold">{badge}</span></div>}
                {title && <h1 className="h2 fw-bold text-dark mb-1">{title}</h1>}
                {subtitle && <p className="text-muted small mb-0">{subtitle}</p>}
              </div>
              {actions && <div className="d-flex gap-2 flex-wrap">{actions}</div>}
            </div>
          </div>
        )}

        {/* Primary Page Body */}
        <main className="dashboard-content-body container-fluid px-3 px-sm-4 px-xl-5 py-4">{children}</main>
      </div>
    </div>
  );
}

export default DashboardLayout;



