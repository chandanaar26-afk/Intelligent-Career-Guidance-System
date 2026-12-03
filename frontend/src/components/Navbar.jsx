import { Link, useNavigate, useLocation } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const token = localStorage.getItem("token");
  const rawStudent = localStorage.getItem("student");
  let student = null;
  try {
    if (rawStudent) {
      student = JSON.parse(rawStudent);
    }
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

  const isActive = (path) => location.pathname === path;
  const isAdmin = student?.role === "admin";
  const isLandingPage = location.pathname === "/";

  // Smart Dashboard icon redirect:
  // - Unauthenticated visitor -> /student-login
  // - Authenticated Student -> /dashboard
  // - Authenticated Admin -> /admin
  const handleDashboardClick = (e) => {
    e.preventDefault();
    if (!token) {
      navigate("/student-login");
    } else if (isAdmin) {
      navigate("/admin");
    } else {
      navigate("/dashboard");
    }
  };

  const getCategoryBadge = (cat) => {
    switch (cat) {
      case "college":
        return "🏛️ College";
      case "graduate":
        return "📜 Graduate";
      case "professional":
        return "💼 Professional";
      case "career_changer":
        return "🔄 Changer";
      case "school":
      default:
        return "🎓 School";
    }
  };

  // =========================================================================
  // 1. PUBLIC LANDING PAGE NAVIGATION
  // Requirement: Keep ONLY CareerGuide logo/name and ONE Dashboard icon at top-right.
  // REMOVE all student-specific links, profile, logout, etc. from public landing page.
  // =========================================================================
  if (isLandingPage) {
    return (
      <nav
        className="navbar navbar-dark sticky-top shadow-sm"
        style={{ backgroundColor: "#0b3b8c", borderBottom: "1px solid rgba(255,255,255,0.14)" }}
      >
        <div className="container-fluid px-3 px-sm-4 px-xl-5 d-flex justify-content-between align-items-center">
          {/* Brand */}
          <Link className="navbar-brand fw-bold d-flex align-items-center" to="/">
            <span className="brand-icon me-2">🎯</span>
            <span>CareerGuide</span>
          </Link>

          {/* ONE Dashboard Icon at top-right corner */}
          <div className="d-flex align-items-center">
            <button
              type="button"
              onClick={handleDashboardClick}
              className="btn btn-outline-light btn-sm d-flex align-items-center gap-2 px-3 py-2 shadow-sm rounded-pill"
              title="Dashboard"
            >
              <span>📊</span>
              <span className="fw-semibold">Dashboard</span>
            </button>
          </div>
        </div>
      </nav>
    );
  }

  // =========================================================================
  // 2. AUTHENTICATED / IN-APP NAVIGATION
  // Displayed only inside the authenticated student application
  // =========================================================================
  return (
    <nav className="navbar navbar-expand-lg navbar-dark custom-navbar sticky-top">
      <div className="container-fluid px-3 px-sm-4 px-xl-5">
        <Link
          className="navbar-brand fw-bold d-flex align-items-center"
          to={token ? (isAdmin ? "/admin" : "/dashboard") : "/"}
        >
          <span className="brand-icon me-2">🎯</span>
          <span>CareerGuide</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
          aria-controls="navbarContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarContent">
          {token ? (
            /* Authenticated Student Navigation Links */
            <>
              <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-3 gap-1">
                <li className="nav-item">
                  <Link
                    className={`nav-link px-2 ${isActive("/dashboard") ? "active fw-semibold text-white" : ""}`}
                    to="/dashboard"
                  >
                    Dashboard
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className={`nav-link px-2 ${isActive("/profile") ? "active fw-semibold text-white" : ""}`}
                    to="/profile"
                  >
                    My Profile
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className={`nav-link px-2 ${isActive("/assessment") ? "active fw-semibold text-white" : ""}`}
                    to="/assessment"
                  >
                    Assessment
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className={`nav-link px-2 ${isActive("/recommendations") ? "active fw-semibold text-white" : ""}`}
                    to="/recommendations"
                  >
                    Recommendations
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className={`nav-link px-2 ${isActive("/skill-gap") ? "active fw-semibold text-white" : ""}`}
                    to="/skill-gap"
                  >
                    Skill Gap
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className={`nav-link px-2 ${isActive("/career-roadmap") ? "active fw-semibold text-white" : ""}`}
                    to="/career-roadmap"
                  >
                    Roadmap
                  </Link>
                </li>

                {isAdmin && (
                  <li className="nav-item">
                    <Link
                      className={`nav-link px-2 text-warning fw-semibold ${location.pathname.startsWith("/admin") ? "active text-white border-bottom border-warning" : ""}`}
                      to="/admin"
                    >
                      ⚙️ Admin Console
                    </Link>
                  </li>
                )}
              </ul>

              <div className="d-flex align-items-center gap-2 ms-auto flex-wrap">
                {/* Smart Dashboard Quick Icon */}
                <button
                  type="button"
                  onClick={handleDashboardClick}
                  className="btn btn-outline-light btn-sm d-flex align-items-center gap-1 shadow-sm px-2 py-1"
                  title={isAdmin ? "Open Admin Dashboard" : "Open Student Dashboard"}
                >
                  <span>📊</span>
                  <span className="small d-none d-sm-inline">{isAdmin ? "Admin Console" : "Dashboard"}</span>
                </button>

                <span className="badge bg-secondary-subtle text-dark border px-2 py-1 small d-none d-md-inline">
                  {getCategoryBadge(student?.user_category)}
                </span>
                <span className="text-light small text-truncate" style={{ maxWidth: "150px" }} title={student?.full_name}>
                  👤 {student?.full_name || "User"}
                </span>
                <button
                  onClick={handleLogout}
                  className="btn btn-outline-light btn-sm px-3"
                  title="Sign out of your account"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            /* Fallback Public Login Links */
            <div className="d-flex align-items-center gap-2 ms-auto">
              <button
                type="button"
                onClick={handleDashboardClick}
                className="btn btn-outline-light btn-sm d-flex align-items-center gap-1 px-3 py-1 shadow-sm"
                title="Go to Dashboard"
              >
                <span>📊</span>
                <span className="fw-semibold">Dashboard</span>
              </button>
              <Link to="/student-login" className="btn btn-light btn-sm px-3 fw-semibold">
                Sign In
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
