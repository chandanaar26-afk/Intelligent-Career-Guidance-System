import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const adminNavItems = [
  { path: "/admin",           label: "Overview",               icon: "📊" },
  { path: "/admin/users",     label: "User Accounts",          icon: "👥" },
  { path: "/admin/careers",   label: "Career Knowledge Base",  icon: "🧭" },
  { path: "/admin/questions", label: "Assessment Bank",        icon: "📝" },
  { path: "/admin/models",    label: "ML Models & Evaluation", icon: "🤖" },
  { path: "/admin/feedback",  label: "User Feedback",          icon: "⭐" },
];

function AdminSidebar({ mobileOpen, onClose }) {
  const location = useLocation();
  const navigate  = useNavigate();

  const rawStudent = localStorage.getItem("student");
  let admin = null;
  try { if (rawStudent) admin = JSON.parse(rawStudent); } catch { admin = null; }

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("student");
    localStorage.removeItem("studentId");
    localStorage.removeItem("careerAssessment");
    navigate("/student-login");
  };

  const isActive = (path) =>
    path === "/admin"
      ? location.pathname === "/admin"
      : location.pathname.startsWith(path);

  const getInitials = (name) => {
    if (!name) return "A";
    return name.split(" ").map((p) => p[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="admin-sidebar-backdrop d-lg-none"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`admin-sidebar${mobileOpen ? " open" : ""}`}
        aria-label="Admin Navigation"
      >
        {/* Brand */}
        <div className="admin-sidebar-brand px-4 py-3 d-flex align-items-center justify-content-between">
          <Link to="/admin" className="d-flex align-items-center gap-3 text-decoration-none" onClick={onClose}>
            <span style={{ fontSize: "1.85rem" }}>🎯</span>
            <div>
              <div className="fw-bold text-white" style={{ fontSize: "1.2rem", lineHeight: 1.2 }}>CareerGuide</div>
              <small style={{ fontSize: "0.78rem", color: "rgba(255,255,255,0.5)" }}>Admin Console</small>
            </div>
          </Link>
          <button
            type="button"
            className="btn btn-outline-light btn-sm d-lg-none"
            onClick={onClose}
            aria-label="Close sidebar"
            style={{ padding: "2px 8px" }}
          >
            ✕
          </button>
        </div>

        {/* Admin identity card */}
        <div className="admin-user-card px-4 py-3 d-flex align-items-center gap-3">
          <div className="admin-avatar d-flex align-items-center justify-content-center bg-warning text-dark fw-bold">
            {getInitials(admin?.full_name)}
          </div>
          <div style={{ overflow: "hidden" }}>
            <div
              className="text-white fw-semibold text-truncate"
              style={{ fontSize: "0.975rem", maxWidth: "230px" }}
              title={admin?.full_name}
            >
              {admin?.full_name || "Administrator"}
            </div>
            <div style={{ fontSize: "0.78rem", color: "#fbbf24" }}>🛡️ System Admin</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="admin-nav px-4 mt-2 flex-grow-1">
          <div className="admin-nav-section-label">ADMIN PANEL</div>
          <ul className="list-unstyled mb-0">
            {adminNavItems.map((item) => {
              const active = isActive(item.path);
              return (
                <li key={item.path} className="mb-1">
                  <Link
                    to={item.path}
                    onClick={onClose}
                    className={`admin-nav-link d-flex align-items-center${active ? " active" : ""}`}
                  >
                    <span className="admin-nav-icon" aria-hidden="true">{item.icon}</span>
                    <span className="admin-nav-label">{item.label}</span>
                    {active && <span className="admin-nav-active-dot ms-auto" aria-hidden="true" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="admin-sidebar-footer px-3 py-3 mt-auto">
          <div className="d-flex align-items-center gap-2 mb-3">
            <span
              style={{
                width: "8px", height: "8px",
                borderRadius: "50%",
                background: "#22c55e",
                display: "inline-block",
                flexShrink: 0,
              }}
            />
            <span style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.5)" }}>
              ML Model v2.0 Active
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-outline-light w-100 d-flex align-items-center justify-content-center gap-2"
            style={{ fontSize: "0.875rem" }}
          >
            <span>🚪</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
