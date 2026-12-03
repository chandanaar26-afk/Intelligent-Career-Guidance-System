import React from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import '../styles/sidebar.css';


/**
 * Sidebar component – dark navy navigation used across the app.
 * This version is the cleaned‑up implementation (mobile collapse, brand,
 * user avatar, navigation items with active state, and logout button).
 */
function Sidebar({ mobileOpen, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();

  const rawStudent = localStorage.getItem("student");
  let student = null;
  try {
    if (rawStudent) student = JSON.parse(rawStudent);
  } catch {
    student = null;
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("student");
    localStorage.removeItem("studentId");
    localStorage.removeItem("careerAssessment");
    navigate("/student-login");
  };

  const isActive = (path) => {
    if (path === "/admin") {
      return location.pathname.startsWith("/admin");
    }
    return location.pathname === path;
  };

  const isAdmin = student?.role === "admin";

  const getCategoryBadge = (cat) => {
    switch (cat) {
      case "college":
        return "🏛️ College Student";
      case "graduate":
        return "📜 Recent Graduate";
      case "professional":
        return "💼 Professional";
      case "career_changer":
        return "🔄 Career Changer";
      case "school":
      default:
        return "🎓 School Student";
    }
  };

  const navItems = [
    { path: "/dashboard", label: "Dashboard", icon: "📊" },
    { path: "/profile", label: "My Profile", icon: "👤" },
    { path: "/education-selection", label: "Pathways Explorer", icon: "🧭" },
    { path: "/assessment", label: "Skill Assessment", icon: "📝" },
    { path: "/recommendations", label: "Recommendations", icon: "🎯" },
    { path: "/compare", label: "Career Comparison", icon: "⚖️" },
    { path: "/skill-gap", label: "Skill Gap Analysis", icon: "🔍" },
    { path: "/career-roadmap", label: "Career Roadmap", icon: "🗺️" },
  ];

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((part) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="dashboard-sidebar-backdrop d-lg-none"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Vertical Sidebar */}
      <aside
        className={`dashboard-sidebar ${mobileOpen ? "open" : ""}`}
        aria-label="Sidebar Navigation"
      >
        {/* Brand Header */}
        <div className="sidebar-brand-wrapper d-flex align-items-center justify-content-between">
          <Link to="/dashboard" className="sidebar-brand d-flex align-items-center" onClick={onClose}>
            <span className="brand-logo-icon me-2" aria-hidden="true">🎯</span>
            <div className="brand-text-group">
              <span className="brand-title fw-bold text-white">CareerGuide</span>
              <small className="brand-subtitle text-muted">Intelligent Guidance System</small>
            </div>
          </Link>
          <button
            type="button"
            className="sidebar-close-btn d-lg-none btn btn-outline-light btn-sm"
            onClick={onClose}
            aria-label="Close Sidebar"
          >
            ✕
          </button>
        </div>

        {/* User Card */}
        <div className="sidebar-user-card d-flex align-items-center">
          <div className="user-avatar-circle bg-primary text-white d-flex align-items-center justify-content-center me-2">
            {getInitials(student?.full_name)}
          </div>
          <div className="user-info-group">
            <span className="user-name text-white" title={student?.full_name || "User"}>
              {student?.full_name || "Candidate"}
            </span>
            <span className="user-category-badge text-muted small">
              {getCategoryBadge(student?.user_category)}
            </span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav-container">
          <span className="sidebar-section-heading text-muted small mb-2">MAIN NAVIGATION</span>
          <ul className="sidebar-nav-list list-unstyled">
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <li key={item.path} className="sidebar-nav-item mb-1">
                  <Link
                    to={item.path}
                    className={`sidebar-nav-link d-flex align-items-center text-white ${active ? "active" : ""}`}
                    onClick={onClose}
                  >
                    <span className="sidebar-icon" aria-hidden="true">{item.icon}</span>
                    <span className="sidebar-label flex-grow-1">{item.label}</span>
                    {active && <span className="active-indicator" aria-hidden="true" />}
                  </Link>
                </li>
              );
            })}

            {isAdmin && (
              <>
                <li className="sidebar-divider my-2" />
                <span className="sidebar-section-heading text-muted small mb-2">ADMINISTRATION</span>
                <li className="sidebar-nav-item mb-1">
                  <Link
                    to="/admin"
                    className={`sidebar-nav-link d-flex align-items-center text-white ${isActive("/admin") ? "active" : ""}`}
                    onClick={onClose}
                  >
                    <span className="sidebar-icon" aria-hidden="true">⚙️</span>
                    <span className="sidebar-label flex-grow-1">Admin Console</span>
                    <span className="badge bg-warning text-dark ms-auto small fw-bold">PRO</span>
                  </Link>
                </li>
              </>
            )}
          </ul>
        </nav>

        {/* Footer Area */}
        <div className="sidebar-footer mt-auto px-3 py-2">
          <div className="system-status-indicator d-flex align-items-center mb-2">
            <span className="status-dot bg-success rounded-circle me-2" style={{ width: "8px", height: "8px" }} />
            <span className="status-label small">Career Guidance Active</span>
          </div>
          <button
            onClick={handleLogout}
            className="sidebar-logout-btn btn btn-outline-light w-100 d-flex align-items-center justify-content-center gap-2"
            title="Sign out of your account"
          >
            <span className="logout-icon" aria-hidden="true">🚪</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
