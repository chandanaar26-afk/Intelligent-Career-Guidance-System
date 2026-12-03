import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { getCareerImage, handleCareerImageError } from "../utils/careerImages";

function EducationSelection() {
  const navigate = useNavigate();

  const handleSelection = (level) => {
    localStorage.setItem("selectedEducationLevel", level);
    if (level === "10th") {
      navigate("/after-10th");
    } else {
      navigate("/after-12th");
    }
  };

  return (
    <DashboardLayout>
      <div>
        {/* Header Banner */}
        <div
          className="p-4 p-lg-5 mb-5 rounded-4 text-white shadow-sm position-relative overflow-hidden"
          style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #312e81 100%)" }}
        >
          <div className="row align-items-center">
            <div className="col-lg-8">
              <span className="badge bg-primary px-3 py-1 rounded-pill small mb-3 fw-bold">
                STEP 1 • EDUCATIONAL PATHWAY DISCOVERY
              </span>
              <h1 className="h2 fw-bold text-white mb-2">
                Choose Your Educational Stage
              </h1>
              <p className="text-light opacity-90 mb-0 fs-6" style={{ maxWidth: "750px" }}>
                Select where you currently stand in your academic journey. We will guide you through relevant streams,
                technical polytechnic routes, undergraduate degrees, and specialized career pathways.
              </p>
            </div>
            <div className="col-lg-4 d-none d-lg-block text-end pe-4">
              <div className="display-3 mb-1 opacity-75">🎓</div>
              <small className="text-light opacity-75 d-block">Structured Guidance Matrix</small>
            </div>
          </div>
        </div>

        {/* Options Grid */}
        <div className="row g-4 mb-5">
          {/* Option 1: After 10th */}
          <div className="col-md-6 col-lg-6">
            <div className="card shadow-sm border-0 rounded-4 overflow-hidden h-100 bg-white career-visual-card d-flex flex-column justify-content-between">
              <div style={{ height: "175px", overflow: "hidden" }}>
                <img
                  src={getCareerImage("puc-science")}
                  alt="After Class 10 Pathways"
                  onError={handleCareerImageError}
                  className="w-100 h-100 career-img-cover"
                />
              </div>
              <div className="p-4 p-lg-5 d-flex flex-column flex-grow-1 justify-content-between">
              <div>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div
                    className="rounded-4 bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center fw-bold fs-3"
                    style={{ width: "64px", height: "64px", minWidth: "64px" }}
                  >
                    📚
                  </div>
                  <div>
                    <span className="badge bg-primary-subtle text-primary border border-primary-subtle small mb-1">
                      SECONDARY SCHOOL COMPLETED
                    </span>
                    <h2 className="h4 fw-bold text-dark mb-0">After Class 10 (Secondary)</h2>
                  </div>
                </div>

                <p className="text-muted mb-4" style={{ lineHeight: "1.6" }}>
                  For candidates completing or currently appearing for Class 10 board examinations. Explore intermediate
                  pre-university streams, 3-year technical polytechnic diplomas, and job-ready ITI vocational certifications.
                </p>

                <div className="p-3 rounded-3 bg-light border mb-4">
                  <span className="small text-muted fw-bold text-uppercase d-block mb-3">Included Educational Streams:</span>
                  <div className="vertical-icon-group">
                    <div className="vertical-icon-row">
                      <div className="vertical-icon-box">🔬</div>
                      <span className="fw-medium">PUC Science (PCMC / PCMB)</span>
                    </div>
                    <div className="vertical-icon-row">
                      <div className="vertical-icon-box">📊</div>
                      <span className="fw-medium">PUC Commerce (CEBA / SEBA)</span>
                    </div>
                    <div className="vertical-icon-row">
                      <div className="vertical-icon-box">🎨</div>
                      <span className="fw-medium">PUC Arts & Humanities</span>
                    </div>
                    <div className="vertical-icon-row">
                      <div className="vertical-icon-box">⚙️</div>
                      <span className="fw-medium">Polytechnic Diplomas (CS, Mech, Civil)</span>
                    </div>
                    <div className="vertical-icon-row">
                      <div className="vertical-icon-box">🛠️</div>
                      <span className="fw-medium">ITI Technical Trades</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  className="btn btn-primary w-100 py-3 fw-bold shadow-sm"
                  onClick={() => handleSelection("10th")}
                >
                  Explore Class 10 Streams & Options →
                </button>
              </div>
              </div>
            </div>
          </div>

          {/* Option 2: After 12th */}
          <div className="col-md-6 col-lg-6">
            <div className="card shadow-sm border-0 rounded-4 overflow-hidden h-100 bg-white career-visual-card d-flex flex-column justify-content-between">
              <div style={{ height: "175px", overflow: "hidden" }}>
                <img
                  src={getCareerImage("cs-software-engineering")}
                  alt="After Class 12 & Undergraduate Pathways"
                  onError={handleCareerImageError}
                  className="w-100 h-100 career-img-cover"
                />
              </div>
              <div className="p-4 p-lg-5 d-flex flex-column flex-grow-1 justify-content-between">
              <div>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div
                    className="rounded-4 bg-indigo bg-opacity-10 text-primary d-flex align-items-center justify-content-center fw-bold fs-3"
                    style={{ width: "64px", height: "64px", minWidth: "64px", background: "#eef2ff" }}
                  >
                    🎓
                  </div>
                  <div>
                    <span className="badge bg-info-subtle text-info border border-info-subtle small mb-1">
                      HIGHER SECONDARY COMPLETED
                    </span>
                    <h2 className="h4 fw-bold text-dark mb-0">After Class 12 / PUC (Higher Secondary)</h2>
                  </div>
                </div>

                <p className="text-muted mb-4" style={{ lineHeight: "1.6" }}>
                  For candidates completing or appearing for Class 12, 2nd PUC, or intermediate examinations. Review
                  undergraduate professional degrees, entrance examination prerequisites, and competitive industry tracks.
                </p>

                <div className="p-3 rounded-3 bg-light border mb-4">
                  <span className="small text-muted fw-bold text-uppercase d-block mb-3">Included Degree Pathways:</span>
                  <div className="vertical-icon-group">
                    <div className="vertical-icon-row">
                      <div className="vertical-icon-box">💻</div>
                      <span className="fw-medium">Engineering & Computing (B.Tech / BCA)</span>
                    </div>
                    <div className="vertical-icon-row">
                      <div className="vertical-icon-box">📈</div>
                      <span className="fw-medium">Commerce & Finance (B.Com / BBA / CA)</span>
                    </div>
                    <div className="vertical-icon-row">
                      <div className="vertical-icon-box">🧬</div>
                      <span className="fw-medium">Medicine & Allied Health Sciences</span>
                    </div>
                    <div className="vertical-icon-row">
                      <div className="vertical-icon-box">⚖️</div>
                      <span className="fw-medium">Law & Legal Studies (Integrated LLB)</span>
                    </div>
                    <div className="vertical-icon-row">
                      <div className="vertical-icon-box">✨</div>
                      <span className="fw-medium">Creative Design & UI/UX</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  className="btn btn-primary w-100 py-3 fw-bold shadow-sm"
                  onClick={() => handleSelection("12th")}
                >
                  Explore Class 12 & Degree Pathways →
                </button>
              </div>
              </div>
            </div>
          </div>
        </div>

        {/* Automated Assessment Callout Banner */}
        <div className="card shadow-sm border-0 rounded-4 p-4 p-lg-5 bg-white border-start border-4 border-primary">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <span className="badge bg-primary-subtle text-primary small mb-2 fw-semibold">
                🤖 PREFER AUTOMATIC RECOMMENDATIONS?
              </span>
              <h3 className="h4 fw-bold text-dark mb-1">Take the Career Assessment</h3>
              <p className="text-muted small mb-0" style={{ maxWidth: "700px" }}>
                Answer a few short questions about your strengths, interests, and learning preferences to receive AI-powered career recommendations.
              </p>
            </div>
            <div className="d-flex gap-2">
              <Link to="/assessment" className="btn btn-primary px-4 py-2 fw-semibold shadow-sm">
                Start AI Assessment →
              </Link>
              <Link to="/dashboard" className="btn btn-outline-secondary px-3 py-2">
                ← Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default EducationSelection;