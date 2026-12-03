import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { getCareerImage, handleCareerImageError } from "../utils/careerImages";

const AVAILABLE_CAREERS = [
  { id: "cs-software-engineering", title: "Software Engineering & Computer Science" },
  { id: "data-science-ai", title: "Data Science & Artificial Intelligence" },
  { id: "cloud-devops", title: "Cloud Engineering & DevOps" },
  { id: "cloud-architect", title: "Cloud Solutions Architect & Strategist" },
  { id: "cybersecurity", title: "Cybersecurity & InfoSec Analysis" },
  { id: "fullstack-web-dev", title: "Full-Stack Web Development" },
  { id: "ai-ml-specialist", title: "Machine Learning & Applied AI" },
  { id: "commerce-management", title: "Business Administration & Management" },
  { id: "business-intelligence-analyst", title: "Business Intelligence & Analytics" },
  { id: "finance-banking", title: "Corporate Finance & Banking" },
  { id: "digital-design-uiux", title: "Digital Product Design & UI/UX" },
  { id: "product-management", title: "Technical Product Management" },
  { id: "digital-marketing-specialist", title: "Digital Marketing & Growth" },
  { id: "healthcare-allied-sciences", title: "Healthcare & Allied Health Sciences" },
  { id: "law-legal-studies", title: "Corporate Law & Legal Studies" },
  { id: "puc-science", title: "Higher Secondary Science (11th/12th)" },
  { id: "puc-commerce", title: "Higher Secondary Commerce (11th/12th)" },
  { id: "puc-arts", title: "Higher Secondary Arts (11th/12th)" },
  { id: "diploma-engineering", title: "Polytechnic Engineering Diploma" },
  { id: "iti-vocational", title: "ITI Vocational Trades" },
];

function CareerComparison() {
  const [searchParams] = useSearchParams();
  const c1 = searchParams.get("c1") || "cs-software-engineering";
  const c2 = searchParams.get("c2") || "data-science-ai";
  const c3 = searchParams.get("c3") || "cloud-devops";

  const [careerId1, setCareerId1] = useState(c1);
  const [careerId2, setCareerId2] = useState(c2);
  const [careerId3, setCareerId3] = useState(c3);

  const [comparisonData, setComparisonData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchComparison = async () => {
      try {
        setIsLoading(true);
        setError("");
        const ids = [careerId1, careerId2, careerId3].filter(Boolean);
        const res = await fetch("http://127.0.0.1:5000/api/careers/compare", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ career_ids: ids }),
        });
        const data = await res.json();
        if (res.ok) {
          setComparisonData(data.comparison || []);
        } else {
          setError(data.message || "Failed to fetch career comparison.");
        }
      } catch (err) {
        console.error("Comparison error:", err);
        setError("Unable to connect to backend server.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchComparison();
  }, [careerId1, careerId2, careerId3]);

  return (
    <DashboardLayout>
      <div>
        {/* Title */}
        <div className="text-center mb-4">
          <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-1 rounded-pill small mb-2">
            SIDE-BY-SIDE CAREER COMPARISON
          </span>
          <h1 className="h3 fw-bold text-dark mb-1">Compare Career Pathways</h1>
          <p className="text-muted small mx-auto" style={{ maxWidth: "650px" }}>
            Benchmark required skills, prerequisites, certifications, entry-level opportunities, and preparation steps across multiple disciplines.
          </p>
        </div>

        {/* Dropdowns */}
        <div className="card shadow-sm border-0 rounded-4 p-4 mb-4 bg-white">
          <span className="small text-muted fw-semibold text-uppercase d-block mb-3">
            Select Up to 3 Career Pathways to Compare:
          </span>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Career Option #1</label>
              <select
                className="form-select form-select-sm"
                value={careerId1}
                onChange={(e) => setCareerId1(e.target.value)}
              >
                {AVAILABLE_CAREERS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Career Option #2</label>
              <select
                className="form-select form-select-sm"
                value={careerId2}
                onChange={(e) => setCareerId2(e.target.value)}
              >
                {AVAILABLE_CAREERS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Career Option #3 (Optional)</label>
              <select
                className="form-select form-select-sm"
                value={careerId3}
                onChange={(e) => setCareerId3(e.target.value)}
              >
                <option value="">-- None --</option>
                {AVAILABLE_CAREERS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small mb-4" role="alert">
            ⚠️ {error}
          </div>
        )}

        {isLoading ? (
          <div className="card shadow-sm border-0 p-5 text-center bg-white rounded-4">
            <div className="spinner-border text-primary mx-auto mb-2" role="status"></div>
            <p className="text-muted mb-0">Loading comparative dimensions...</p>
          </div>
        ) : comparisonData.length > 0 ? (
          <div className="card shadow-sm border-0 rounded-4 p-0 overflow-hidden bg-white mb-4">
            <div className="table-responsive">
              <table className="table table-bordered mb-0 align-middle">
                <thead style={{ backgroundColor: "#1e1b4b", color: "#ffffff" }}>
                  <tr>
                    <th style={{ width: "220px", backgroundColor: "#0f172a", color: "#f8fafc" }} className="p-3">
                      Comparison Dimension
                    </th>
                    {comparisonData.map((c, idx) => (
                      <th key={idx} className="p-3 text-white" style={{ backgroundColor: "#1e1b4b" }}>
                        <div className="rounded-3 overflow-hidden mb-2" style={{ height: "110px" }}>
                          <img
                            src={getCareerImage(c.id || c.title)}
                            alt={c.title}
                            onError={handleCareerImageError}
                            className="w-100 h-100 career-img-cover"
                            loading="lazy"
                          />
                        </div>
                        <div className="badge bg-primary px-2 py-1 mb-1 small">Option #{idx + 1}</div>
                        <h2 className="h6 fw-bold mb-0 text-white">{c.title}</h2>
                        <small className="text-light opacity-75">{c.category}</small>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-3 fw-bold bg-light">Target User Stage</td>
                    {comparisonData.map((c, idx) => (
                      <td key={idx} className="p-3 small text-capitalize">
                        {c.target_user_group?.replace("_", " ")}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="p-3 fw-bold bg-light">Prerequisites & Eligibility</td>
                    {comparisonData.map((c, idx) => (
                      <td key={idx} className="p-3 small">
                        {c.prerequisites}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="p-3 fw-bold bg-light">Core Required Skills</td>
                    {comparisonData.map((c, idx) => (
                      <td key={idx} className="p-3 small">
                        <div className="d-flex flex-wrap gap-1">
                          {c.core_skills?.map((s, sIdx) => (
                            <span key={sIdx} className="badge bg-secondary-subtle text-dark border small">
                              {s}
                            </span>
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="p-3 fw-bold bg-light">Recommended Certifications</td>
                    {comparisonData.map((c, idx) => (
                      <td key={idx} className="p-3 small">
                        <ul className="mb-0 ps-3">
                          {c.certifications?.map((cert, certIdx) => (
                            <li key={certIdx}>{cert}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="p-3 fw-bold bg-light">Entry-Level Roles</td>
                    {comparisonData.map((c, idx) => (
                      <td key={idx} className="p-3 small">
                        {c.entry_level_roles?.join(", ") || "Standard entry roles"}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="p-3 fw-bold bg-light">Progression Pathways</td>
                    {comparisonData.map((c, idx) => (
                      <td key={idx} className="p-3 small">
                        {c.progression_paths?.join(" → ") || "Standard promotions"}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="p-3 fw-bold bg-light">Action Links</td>
                    {comparisonData.map((c, idx) => (
                      <td key={idx} className="p-3">
                        <div className="d-flex flex-column gap-1">
                          <Link
                            to={`/career-roadmap?career_id=${c.id}`}
                            className="btn btn-primary btn-sm fw-semibold"
                          >
                            Roadmap ({c.total_stages} Stages) →
                          </Link>
                          <Link
                            to={`/skill-gap?career_id=${c.id}`}
                            className="btn btn-outline-secondary btn-sm"
                          >
                            Skill Gap Analysis
                          </Link>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </div>
    </DashboardLayout>
  );
}

export default CareerComparison;
