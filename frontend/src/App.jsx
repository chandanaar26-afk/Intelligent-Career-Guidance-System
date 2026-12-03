import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import { HERO_IMAGE, getCareerImage, handleCareerImageError } from "./utils/careerImages";

import StudentLogin from "./pages/StudentLogin";
import StudentRegister from "./pages/StudentRegister";
import StudentProfile from "./pages/StudentProfile";
import StudentDashboard from "./pages/StudentDashboard";
import EducationSelection from "./pages/EducationSelection";
import After10th from "./pages/After10th";
import After12th from "./pages/After12th";
import Assessment from "./pages/Assessment";
import Recommendations from "./pages/Recommendations";
import SkillGap from "./pages/SkillGap";
import CareerRoadmap from "./pages/CareerRoadmap";
import CareerComparison from "./pages/CareerComparison";

// Admin Panel Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminCareers from "./pages/admin/AdminCareers";
import AdminQuestions from "./pages/admin/AdminQuestions";
import AdminModels from "./pages/admin/AdminModels";
import AdminFeedback from "./pages/admin/AdminFeedback";

const FEATURED_PATHWAYS = [
  {
    id: "cs-software-engineering",
    title: "Software Engineering",
    category: "Technology",
    desc: "Design and build reliable software applications, APIs, and scalable systems.",
  },
  {
    id: "data-science-ai",
    title: "Data Science & Analytics",
    category: "Data & AI",
    desc: "Turn complex data into clear insights, predictive solutions, and dashboards.",
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity Analyst",
    category: "Security",
    desc: "Protect networks, assess vulnerabilities, and secure modern digital platforms.",
  },
  {
    id: "healthcare-allied-sciences",
    title: "Healthcare & Life Sciences",
    category: "Healthcare",
    desc: "Combine clinical diagnostics, biotechnology, and compassionate patient care.",
  },
  {
    id: "digital-design-uiux",
    title: "UI/UX & Product Design",
    category: "Design",
    desc: "Create intuitive user experiences, wireframes, and accessible digital products.",
  },
  {
    id: "cloud-devops",
    title: "Cloud Computing & DevOps",
    category: "Cloud",
    desc: "Architect resilient cloud environments, automation pipelines, and infrastructure.",
  },
  {
    id: "finance-banking",
    title: "Finance & FinTech",
    category: "Finance",
    desc: "Build expertise in financial analysis, banking, valuation, and capital markets.",
  },
  {
    id: "ai-ml-specialist",
    title: "Artificial Intelligence",
    category: "AI & Robotics",
    desc: "Develop intelligent applications, automation systems, and applied AI solutions.",
  },
];

function Home() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const rawStudent = localStorage.getItem("student");
  let student = null;
  try {
    if (rawStudent) student = JSON.parse(rawStudent);
  } catch {
    student = null;
  }
  const isAdmin = student?.role === "admin";

  const handleGetStarted = () => {
    if (!token) {
      navigate("/student-register");
    } else if (isAdmin) {
      navigate("/admin");
    } else {
      navigate("/dashboard");
    }
  };

  return (
    <div className="career-app bg-white">
      <Navbar />

      {/* ========================================================= */}
      {/* 1. CLEAN BLUE & WHITE HERO SECTION                        */}
      {/* ========================================================= */}
      <section
        className="py-5 position-relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #0b3b8c 0%, #1d4ed8 55%, #2563eb 100%)",
          color: "#ffffff",
        }}
      >
        <div className="container px-3 px-sm-4 px-xl-5 py-4 py-lg-5">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div
                className="d-inline-flex align-items-center gap-2 mb-3 px-3 py-1 rounded-pill"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.16)",
                  border: "1px solid rgba(255, 255, 255, 0.35)",
                  color: "#ffffff",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
              >
                <span>🎯</span>
                <span>INTELLIGENT CAREER GUIDANCE SYSTEM</span>
              </div>

              <h1
                className="display-5 fw-bold mb-3"
                style={{ color: "#ffffff", lineHeight: 1.18, letterSpacing: "-0.02em" }}
              >
                Find Your Ideal Career Path with{" "}
                <span style={{ color: "#bfdbfe" }}>Personalized AI Guidance</span>
              </h1>

              <p
                className="mb-4"
                style={{
                  color: "#e0f2fe",
                  fontSize: "1.05rem",
                  lineHeight: 1.7,
                  maxWidth: "540px",
                }}
              >
                Discover careers aligned with your strengths and interests, identify skills to develop,
                and follow a structured roadmap designed for school students, college graduates, and professionals.
              </p>

              <div className="d-flex flex-wrap gap-3 align-items-center">
                <button
                  type="button"
                  onClick={handleGetStarted}
                  className="btn btn-light btn-lg px-4 py-2 fw-bold shadow rounded-pill d-inline-flex align-items-center gap-2"
                  style={{ color: "#1d4ed8" }}
                >
                  <span>{token ? "Go to Dashboard" : "Get Started"}</span>
                  <span>→</span>
                </button>
                <a
                  href="#explore-careers"
                  className="btn btn-outline-light btn-lg px-4 py-2 fw-semibold rounded-pill"
                >
                  Explore Careers
                </a>
                {!token && (
                  <Link
                    to="/student-login"
                    className="btn btn-link fw-semibold text-decoration-none px-2"
                    style={{ color: "#dbeafe" }}
                  >
                    Sign In →
                  </Link>
                )}
              </div>
            </div>

            <div className="col-lg-6">
              <div
                className="rounded-4 overflow-hidden shadow-lg position-relative"
                style={{ border: "3px solid rgba(255, 255, 255, 0.35)" }}
              >
                <img
                  src={HERO_IMAGE}
                  alt="Students exploring personalized career pathways"
                  onError={handleCareerImageError}
                  className="w-100 d-block"
                  style={{ aspectRatio: "16 / 10", objectFit: "cover" }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. HOW THE PLATFORM WORKS (BLUE & WHITE)                  */}
      {/* ========================================================= */}
      <section className="py-5 bg-white">
        <div className="container px-3 px-sm-4 px-xl-5 py-3">
          <div className="text-center mb-5">
            <span
              className="badge px-3 py-1 rounded-pill small fw-semibold mb-2"
              style={{ backgroundColor: "#dbeafe", color: "#1d4ed8", border: "1px solid #bfdbfe" }}
            >
              HOW IT WORKS
            </span>
            <h2 className="h2 fw-bold mb-2" style={{ color: "#0f2a5c" }}>
              Simple Steps to Career Clarity
            </h2>
            <p className="mx-auto mb-0" style={{ maxWidth: "560px", color: "#475569" }}>
              Move from uncertainty to an actionable career plan in four guided steps.
            </p>
          </div>

          <div className="row g-4">
            {[
              {
                step: "01",
                icon: "👤",
                title: "Create Your Profile",
                desc: "Share your education stage, existing skills, and career interests.",
              },
              {
                step: "02",
                icon: "📝",
                title: "Complete Assessment",
                desc: "Answer short questions about your strengths, problem-solving, and preferences.",
              },
              {
                step: "03",
                icon: "🎯",
                title: "View Career Matches",
                desc: "Receive AI-powered career recommendations with clear explanations.",
              },
              {
                step: "04",
                icon: "🗺️",
                title: "Follow Your Roadmap",
                desc: "Identify skill gaps and complete structured stages toward your goal.",
              },
            ].map((item) => (
              <div key={item.step} className="col-sm-6 col-lg-3">
                <div
                  className="card border shadow-sm rounded-4 p-4 h-100 hover-lift"
                  style={{ backgroundColor: "#f8fbff", borderColor: "#dbeafe" }}
                >
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div
                      className="rounded-3 d-flex align-items-center justify-content-center fs-4"
                      style={{
                        width: "48px",
                        height: "48px",
                        backgroundColor: "#dbeafe",
                        color: "#1d4ed8",
                      }}
                    >
                      {item.icon}
                    </div>
                    <span className="fw-bold font-monospace" style={{ color: "#2563eb", fontSize: "13px" }}>
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="h6 fw-bold mb-2" style={{ color: "#0f2a5c" }}>
                    {item.title}
                  </h3>
                  <p className="small mb-0" style={{ lineHeight: 1.55, color: "#475569" }}>
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. EXPLORE CAREER PATHWAYS (SOFT BLUE SURFACE)            */}
      {/* ========================================================= */}
      <section id="explore-careers" className="py-5" style={{ backgroundColor: "#eff6ff" }}>
        <div className="container px-3 px-sm-4 px-xl-5 py-3">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
            <div>
              <span
                className="badge px-3 py-1 rounded-pill small fw-semibold mb-2"
                style={{ backgroundColor: "#dbeafe", color: "#1d4ed8", border: "1px solid #bfdbfe" }}
              >
                CAREER OPPORTUNITIES
              </span>
              <h2 className="h2 fw-bold mb-1" style={{ color: "#0f2a5c" }}>
                Explore Career Pathways
              </h2>
              <p className="mb-0" style={{ color: "#475569" }}>
                Discover roles across technology, healthcare, design, finance, law, and business.
              </p>
            </div>
            <Link
              to="/education-selection"
              className="btn btn-primary btn-sm px-4 py-2 fw-semibold rounded-pill shadow-sm"
            >
              Browse Education Paths →
            </Link>
          </div>

          <div className="row g-4">
            {FEATURED_PATHWAYS.map((career) => (
              <div key={career.id} className="col-sm-6 col-lg-3">
                <div
                  className="card shadow-sm rounded-4 overflow-hidden h-100 bg-white career-visual-card"
                  style={{ border: "1px solid #dbeafe" }}
                >
                  <div className="position-relative overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
                    <img
                      src={getCareerImage(career.id)}
                      alt={career.title}
                      onError={handleCareerImageError}
                      className="w-100 h-100 career-img-cover"
                      loading="lazy"
                    />
                    <span
                      className="position-absolute top-0 end-0 m-2 badge rounded-pill px-2 py-1"
                      style={{
                        backgroundColor: "rgba(29, 78, 216, 0.9)",
                        color: "#ffffff",
                        fontSize: "11px",
                      }}
                    >
                      {career.category}
                    </span>
                  </div>
                  <div className="p-3 d-flex flex-column flex-grow-1">
                    <h3 className="h6 fw-bold mb-1" style={{ color: "#0f2a5c" }}>
                      {career.title}
                    </h3>
                    <p className="small mb-3 flex-grow-1" style={{ fontSize: "12.5px", lineHeight: 1.5, color: "#475569" }}>
                      {career.desc}
                    </p>
                    <Link
                      to={token ? `/skill-gap?career_id=${career.id}` : "/student-login"}
                      className="small fw-semibold text-decoration-none"
                      style={{ color: "#2563eb" }}
                    >
                      View Skill Requirements →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. KEY PLATFORM FEATURES (BLUE & WHITE)                   */}
      {/* ========================================================= */}
      <section className="py-5 bg-white">
        <div className="container px-3 px-sm-4 px-xl-5 py-3">
          <div className="text-center mb-5">
            <span
              className="badge px-3 py-1 rounded-pill small fw-semibold mb-2"
              style={{ backgroundColor: "#dbeafe", color: "#1d4ed8", border: "1px solid #bfdbfe" }}
            >
              CORE FEATURES
            </span>
            <h2 className="h2 fw-bold mb-2" style={{ color: "#0f2a5c" }}>
              Everything You Need to Plan Your Future
            </h2>
          </div>

          <div className="row g-4">
            <div className="col-md-4">
              <div
                className="card shadow-sm rounded-4 p-4 h-100 border-top border-4"
                style={{ backgroundColor: "#f8fbff", borderColor: "#2563eb", borderLeft: "1px solid #dbeafe", borderRight: "1px solid #dbeafe", borderBottom: "1px solid #dbeafe" }}
              >
                <div className="fs-2 mb-3">🎯</div>
                <h3 className="h5 fw-bold mb-2" style={{ color: "#0f2a5c" }}>
                  AI-Powered Recommendations
                </h3>
                <p className="small mb-0" style={{ lineHeight: 1.6, color: "#475569" }}>
                  Get personalized career suitability matches along with clear reasons based on your strengths, interests, and academic background.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div
                className="card shadow-sm rounded-4 p-4 h-100 border-top border-4"
                style={{ backgroundColor: "#f8fbff", borderColor: "#1d4ed8", borderLeft: "1px solid #dbeafe", borderRight: "1px solid #dbeafe", borderBottom: "1px solid #dbeafe" }}
              >
                <div className="fs-2 mb-3">📊</div>
                <h3 className="h5 fw-bold mb-2" style={{ color: "#0f2a5c" }}>
                  Skill Gap Analysis
                </h3>
                <p className="small mb-0" style={{ lineHeight: 1.6, color: "#475569" }}>
                  Compare your existing abilities with industry requirements, spot areas for improvement, and discover curated courses and projects.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div
                className="card shadow-sm rounded-4 p-4 h-100 border-top border-4"
                style={{ backgroundColor: "#f8fbff", borderColor: "#0284c7", borderLeft: "1px solid #dbeafe", borderRight: "1px solid #dbeafe", borderBottom: "1px solid #dbeafe" }}
              >
                <div className="fs-2 mb-3">🚀</div>
                <h3 className="h5 fw-bold mb-2" style={{ color: "#0f2a5c" }}>
                  Personalized Career Roadmap
                </h3>
                <p className="small mb-0" style={{ lineHeight: 1.6, color: "#475569" }}>
                  Follow a step-by-step preparation journey from foundational concepts to practical projects and job readiness, saving your progress as you go.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. BLUE CALL TO ACTION                                    */}
      {/* ========================================================= */}
      <section
        className="py-5"
        style={{
          background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)",
          color: "#ffffff",
        }}
      >
        <div className="container px-3 px-sm-4 px-xl-5 text-center py-3">
          <h2 className="h2 fw-bold text-white mb-2">Ready to Discover Your Career Path?</h2>
          <p className="mx-auto mb-4" style={{ color: "#dbeafe", maxWidth: "540px" }}>
            Create your free account, complete the career assessment, and unlock your personalized learning roadmap.
          </p>
          <div className="d-flex justify-content-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={handleGetStarted}
              className="btn btn-light btn-lg px-4 fw-bold rounded-pill shadow"
              style={{ color: "#1d4ed8" }}
            >
              {token ? "Open My Dashboard →" : "Get Started Free →"}
            </button>
            {!token && (
              <Link
                to="/student-login"
                className="btn btn-outline-light btn-lg px-4 fw-semibold rounded-pill"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Minimal Professional Blue Footer */}
      <footer
        className="py-4 text-center"
        style={{ backgroundColor: "#0b3b8c", borderTop: "1px solid rgba(255,255,255,0.15)" }}
      >
        <div className="container">
          <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
            <span className="fs-5">🎯</span>
            <strong className="text-white">CareerGuide</strong>
          </div>
          <div className="d-flex justify-content-center gap-3 mb-2 small">
            <Link to="/education-selection" className="text-decoration-none" style={{ color: "#dbeafe" }}>
              Explore Careers
            </Link>
            <Link to="/student-login" className="text-decoration-none" style={{ color: "#dbeafe" }}>
              Sign In
            </Link>
            <Link to="/student-register" className="text-decoration-none" style={{ color: "#dbeafe" }}>
              Register
            </Link>
          </div>
          <small style={{ color: "#bfdbfe" }}>
            © 2026 CareerGuide — Intelligent Career Guidance System. All rights reserved.
          </small>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Landing Route */}
        <Route path="/" element={<Home />} />
        <Route path="/student-login" element={<StudentLogin />} />
        <Route path="/student-register" element={<StudentRegister />} />
        <Route path="/education-selection" element={<EducationSelection />} />
        <Route path="/after-10th" element={<After10th />} />
        <Route path="/after-12th" element={<After12th />} />
        <Route path="/compare" element={<CareerComparison />} />

        {/* Authenticated Candidate Journey Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <StudentProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assessment"
          element={
            <ProtectedRoute>
              <Assessment />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recommendations"
          element={
            <ProtectedRoute>
              <Recommendations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/skill-gap"
          element={
            <ProtectedRoute>
              <SkillGap />
            </ProtectedRoute>
          }
        />
        <Route
          path="/career-roadmap"
          element={
            <ProtectedRoute>
              <CareerRoadmap />
            </ProtectedRoute>
          }
        />

        {/* Protected Administration Routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <AdminRoute>
              <AdminUsers />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/careers"
          element={
            <AdminRoute>
              <AdminCareers />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/questions"
          element={
            <AdminRoute>
              <AdminQuestions />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/models"
          element={
            <AdminRoute>
              <AdminModels />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/feedback"
          element={
            <AdminRoute>
              <AdminFeedback />
            </AdminRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
