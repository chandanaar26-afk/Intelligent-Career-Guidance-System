import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { getCareerImage, handleCareerImageError } from "../utils/careerImages";

const AFTER_10TH_STREAMS = [
  {
    id: "puc-science",
    badge: "2 Years • PUC",
    title: "PUC / Higher Secondary (Science)",
    desc: "Physics, Chemistry, Mathematics with Computer Science (PCMC) or Biology (PCMB). Prepares for Engineering (JEE/CET), Medicine (NEET), Pure Sciences, and Research.",
    prereq: "Strong foundation in Class 10 Mathematics & Physical Science.",
    btnLabel: "Select PUC Science →",
  },
  {
    id: "puc-commerce",
    badge: "2 Years • PUC",
    title: "PUC / Higher Secondary (Commerce)",
    desc: "Accountancy, Business Studies, Economics, and Statistics/Computer Science. Ideal pathway for B.Com, BBA, CA, CS, Banking, and Corporate Management.",
    prereq: "Interest in numerical analysis, business concepts, and finance.",
    btnLabel: "Select PUC Commerce →",
  },
  {
    id: "puc-arts",
    badge: "2 Years • PUC",
    title: "PUC / Higher Secondary (Arts & Humanities)",
    desc: "History, Political Science, Sociology, Psychology, and Journalism. Leads to Law (BA-LLB), Civil Services (UPSC), Design, Media, and Education.",
    prereq: "Strong verbal expression, reading comprehension, and analytical curiosity.",
    btnLabel: "Select PUC Arts →",
  },
  {
    id: "diploma-engineering",
    badge: "3 Years • Polytechnic",
    title: "Polytechnic 3-Year Technical Diploma",
    desc: "Hands-on engineering specialization in Computer Science, Mechanical, Civil, or Electronics with direct lateral entry into 2nd year B.Tech.",
    prereq: "Class 10 pass with Mathematics and Science.",
    btnLabel: "Select Polytechnic Diploma →",
  },
  {
    id: "iti-vocational",
    badge: "1–2 Years • Job Ready",
    title: "ITI Trades & Vocational Programs",
    desc: "Practical industrial certification in Electrician, Fitter, COPA (Computer Operator), Machinist, and Electronics Mechanic with apprenticeship opportunities.",
    prereq: "Class 10 pass with practical hands-on aptitude.",
    btnLabel: "Select ITI Vocational →",
  },
];

function After10th() {
  const navigate = useNavigate();

  const handlePathway = (pathway) => {
    localStorage.setItem("selectedEducationLevel", "10th");
    localStorage.setItem("selectedPathway", pathway);
    navigate(`/assessment?pathway=${pathway}`);
  };

  return (
    <DashboardLayout>
      <div>
        <div className="mb-3">
          <Link to="/education-selection" className="text-decoration-none small text-muted fw-medium">
            ← Back to Education Level Selection
          </Link>
        </div>

        {/* Header Banner */}
        <div
          className="p-4 p-lg-5 mb-4 rounded-4 text-white shadow-sm position-relative overflow-hidden"
          style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #1d4ed8 100%)" }}
        >
          <div className="row align-items-center">
            <div className="col-lg-8">
              <span className="badge bg-primary px-3 py-1 rounded-pill small mb-3 fw-bold">
                AFTER 10TH • EDUCATIONAL PATHWAYS
              </span>
              <h1 className="h2 fw-bold text-white mb-2">
                Explore Your Streams After Class 10
              </h1>
              <p className="mb-3 fs-6" style={{ color: "#e2e8f0", maxWidth: "780px" }}>
                Choose between Pre-University College (PUC) streams (Science, Commerce, Arts),
                3-year technical polytechnic diplomas, and job-oriented ITI vocational certifications.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/assessment?stage=10th" className="btn btn-primary btn-sm px-4 py-2 fw-bold shadow-sm">
                  Start Class 10 AI Assessment →
                </Link>
                <Link to="/education-selection" className="btn btn-outline-light btn-sm px-3 py-2">
                  Change Education Level
                </Link>
              </div>
            </div>
            <div className="col-lg-4 d-none d-lg-block text-end pe-4">
              <div className="display-3 mb-1">🔬</div>
              <small style={{ color: "#cbd5e1" }}>Secondary Guidance Matrix</small>
            </div>
          </div>
        </div>

        {/* Streams Grid with Matching Pathway Images */}
        <div className="row g-4 mb-5">
          {AFTER_10TH_STREAMS.map((stream) => (
            <div key={stream.id} className="col-md-6 col-xl-4">
              <div className="card shadow-sm border-0 rounded-4 overflow-hidden h-100 bg-white career-visual-card d-flex flex-column">
                <div className="position-relative overflow-hidden" style={{ height: "160px" }}>
                  <img
                    src={getCareerImage(stream.id)}
                    alt={stream.title}
                    onError={handleCareerImageError}
                    className="w-100 h-100 career-img-cover"
                    loading="lazy"
                  />
                  <span
                    className="position-absolute top-0 end-0 m-2 badge rounded-pill px-2 py-1"
                    style={{ backgroundColor: "rgba(15, 23, 42, 0.85)", color: "#ffffff", fontSize: "11px" }}
                  >
                    {stream.badge}
                  </span>
                </div>
                <div className="p-4 d-flex flex-column flex-grow-1">
                  <h2 className="h5 fw-bold text-dark mb-2">{stream.title}</h2>
                  <p className="small text-muted mb-3 flex-grow-1" style={{ lineHeight: "1.6" }}>
                    {stream.desc}
                  </p>
                  <div className="p-2 rounded-2 bg-light border small text-dark mb-3">
                    <strong>Prerequisites:</strong> {stream.prereq}
                  </div>
                  <div className="d-flex gap-2 mt-auto">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm flex-grow-1 fw-semibold"
                      onClick={() => handlePathway(stream.id)}
                    >
                      {stream.btnLabel}
                    </button>
                    <Link
                      to={`/skill-gap?career_id=${stream.id}`}
                      className="btn btn-outline-secondary btn-sm"
                    >
                      Skill Gap
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default After10th;
