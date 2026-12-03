import { useState } from "react";
import { Link } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import "../../styles/adminDashboard.css";

function AdminLayout({ children, title, subtitle, badge, actions }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const rawStudent = localStorage.getItem("student");
  let admin = null;
  try { if (rawStudent) admin = JSON.parse(rawStudent); } catch { admin = null; }

  return (
    <div className="admin-shell">
      {/* Sidebar */}
      <AdminSidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      {/* Main area */}
      <div className="admin-main-area">
        {/* Mobile top bar */}
        <header className="admin-mobile-topbar d-lg-none">
          <button
            type="button"
            className="btn btn-outline-light btn-sm"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            ☰
          </button>
          <span className="fw-bold text-white ms-2" style={{ fontSize: "0.95rem" }}>
            🎯 Admin Console
          </span>
          <span className="ms-auto me-2 badge bg-warning text-dark" style={{ fontSize: "0.72rem" }}>
            🛡️ {admin?.full_name?.split(" ")[0] || "Admin"}
          </span>
        </header>

        {/* Page header */}
        {(title || subtitle || badge || actions) && (
          <div className="admin-page-header px-3 px-sm-4 px-xl-5 pt-4 pb-2">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
              <div>
                <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                  <span className="badge bg-warning text-dark fw-semibold px-3 py-1" style={{ fontSize: "0.75rem" }}>
                    🛡️ ADMINISTRATION PANEL
                  </span>
                  {badge && (
                    <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1" style={{ fontSize: "0.75rem" }}>
                      {badge}
                    </span>
                  )}
                </div>
                {title && (
                  <h1 className="admin-page-title fw-bold text-dark mb-1">{title}</h1>
                )}
                {subtitle && (
                  <p className="text-muted mb-0" style={{ fontSize: "0.9rem" }}>{subtitle}</p>
                )}
              </div>
              {actions && (
                <div className="d-flex gap-2 flex-wrap align-items-center">{actions}</div>
              )}
            </div>
          </div>
        )}

        {/* Content */}
        <main className="admin-content-body px-3 px-sm-4 px-xl-5 py-4">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
