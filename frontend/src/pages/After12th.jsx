import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { getCareerImage, handleCareerImageError } from "../utils/careerImages";

const AFTER_12TH_DEGREES = [
  {
    id: "cs-software-engineering",
    badge: "4 Years • B.Tech / BCA",
    title: "Computer Science & Software Development",
    desc: "B.Tech CSE, IT, BCA, or B.Sc Computer Science. Focuses on algorithms, full-stack systems, databases, cloud engineering, and software architecture.",
    prereq: "Class 12 with Physics & Mathematics (or Math for BCA); JEE/State CET.",
  },
  {
    id: "data-science-ai",
    badge: "3–4 Years • B.Tech / B.Sc",
    title: "Data Science & Artificial Intelligence",
    desc: "Statistics, Python analytics, machine learning algorithms, deep learning, and data visualization for high-demand analytics and AI engineering roles.",
    prereq: "Class 12 with strong Mathematics & Statistics aptitude.",
  },
  {
    id: "commerce-management",
    badge: "3 Years • BBA / B.Com",
    title: "Business Administration & Management",
    desc: "Corporate finance, strategic management, marketing, operations, and business analytics preparing for management trainee roles or MBA.",
    prereq: "Class 12 pass from any stream (Commerce or Math preferred).",
  },
  {
    id: "digital-design-uiux",
    badge: "3–4 Years • B.Des / Diploma",
    title: "Design, Digital Media & UI/UX",
    desc: "Interaction design, Figma prototyping, user research, design systems, and visual storytelling for modern digital products.",
    prereq: "Class 12 from any stream; UCEED/NID or creative portfolio.",
  },
  {
    id: "healthcare-allied-sciences",
    badge: "3–5 Years • B.Sc / MBBS",
    title: "Healthcare & Allied Health Sciences",
    desc: "Biotechnology, clinical diagnostics, patient care, pharmacy, physiotherapy, and health informatics in hospitals and research labs.",
    prereq: "Class 12 Science with Biology (PCB); NEET for clinical programs.",
  },
  {
    id: "law-legal-studies",
    badge: "5 Years • BA-LLB / BBA-LLB",
    title: "Corporate Law & Legal Studies",
    desc: "Constitutional law, corporate governance, cyber law, contract drafting, and legal advocacy for law firms and regulatory bodies.",
    prereq: "Class 12 from any stream; CLAT / AILET entrance exams.",
  },
];

function After12th() {
  const navigate = useNavigate();

  const handlePathway = (pathway) => {
    localStorage.setItem("selectedEducationLevel", "12th");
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
          style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #4338ca 100%)" }}
        >
          <div className="row align-items-center">
            <div className="col-lg-8">
              <span className="badge bg-primary px-3 py-1 rounded-pill small mb-3 fw-bold">
                AFTER 12TH • UNDERGRADUATE GUIDANCE
              </span>
              <h1 className="h2 fw-bold text-white mb-2">
                Explore Your Degree Pathways After Class 12
              </h1>
              <p className="mb-3 fs-6" style={{ color: "#e2e8f0", maxWidth: "780px" }}>
                Class 12 opens direct avenues into undergraduate engineering, data science, management,
                commerce, legal studies, healthcare, and creative UI/UX design.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/assessment?stage=12th" className="btn btn-primary btn-sm px-4 py-2 fw-bold shadow-sm">
                  Start Class 12 AI Assessment →
                </Link>
                <Link to="/education-selection" className="btn btn-outline-light btn-sm px-3 py-2">
                  Change Education Level
                </Link>
              </div>
            </div>
            <div className="col-lg-4 d-none d-lg-block text-end pe-4">
              <div className="display-3 mb-1">🎓</div>
              <small style={{ color: "#cbd5e1" }}>Undergraduate Matrix</small>
            </div>
          </div>
        </div>

        {/* Degrees Grid with Matching Career Images */}
        <div className="row g-4 mb-5">
          {AFTER_12TH_DEGREES.map((deg) => (
            <div key={deg.id} className="col-md-6 col-xl-4">
              <div className="card shadow-sm border-0 rounded-4 overflow-hidden h-100 bg-white career-visual-card d-flex flex-column">
                <div className="position-relative overflow-hidden" style={{ height: "160px" }}>
                  <img
                    src={getCareerImage(deg.id)}
                    alt={deg.title}
                    onError={handleCareerImageError}
                    className="w-100 h-100 career-img-cover"
                    loading="lazy"
                  />
                  <span
                    className="position-absolute top-0 end-0 m-2 badge rounded-pill px-2 py-1"
                    style={{ backgroundColor: "rgba(15, 23, 42, 0.85)", color: "#ffffff", fontSize: "11px" }}
                  >
                    {deg.badge}
                  </span>
                </div>
                <div className="p-4 d-flex flex-column flex-grow-1">
                  <h2 className="h5 fw-bold text-dark mb-2">{deg.title}</h2>
                  <p className="small text-muted mb-3 flex-grow-1" style={{ lineHeight: "1.6" }}>
                    {deg.desc}
                  </p>
                  <div className="p-2 rounded-2 bg-light border small text-dark mb-3">
                    <strong>Prerequisites:</strong> {deg.prereq}
                  </div>
                  <div className="d-flex gap-2 mt-auto">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm flex-grow-1 fw-semibold"
                      onClick={() => handlePathway(deg.id)}
                    >
                      Take Assessment →
                    </button>
                    <Link
                      to={`/skill-gap?career_id=${deg.id}`}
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

export default After12th;
