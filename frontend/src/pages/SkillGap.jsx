import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { getCareerImage, handleCareerImageError } from "../utils/careerImages";

// Education-level streams (10th / 12th / PUC) are NOT career pathways and must be excluded
// from the Skill Gap career pathway selection UI (backend support remains intact).
const EXCLUDED_EDUCATION_LEVEL_IDS = new Set([
  "puc-science",
  "puc-commerce",
  "puc-arts",
]);

const isEducationLevelOption = (p) => {
  if (!p) return true;
  if (EXCLUDED_EDUCATION_LEVEL_IDS.has(p.id)) return true;
  const text = `${p.title || ""} ${p.category || ""}`.toLowerCase();
  return (
    text.includes("10th") ||
    text.includes("11th") ||
    text.includes("12th") ||
    text.includes("higher secondary") ||
    text.includes("puc")
  );
};

// Clean icon & display metadata for each career pathway
const PATHWAY_UI_META = {
  "cs-software-engineering": { icon: "💻", short: "Software Engineering", group: "Technology & AI" },
  "fullstack-web-dev": { icon: "🌐", short: "Full-Stack Web Dev", group: "Technology & AI" },
  "ai-ml-specialist": { icon: "🤖", short: "AI & Machine Learning", group: "Technology & AI" },
  "data-science-ai": { icon: "📊", short: "Data Science & AI", group: "Data & Cloud" },
  "business-intelligence-analyst": { icon: "📈", short: "Business Intelligence", group: "Data & Cloud" },
  "cloud-devops": { icon: "☁️", short: "Cloud & DevOps", group: "Data & Cloud" },
  "cloud-architect": { icon: "🏗️", short: "Cloud Solutions Architect", group: "Data & Cloud" },
  "cybersecurity": { icon: "🛡️", short: "Cybersecurity Analyst", group: "Technology & AI" },
  "commerce-management": { icon: "💼", short: "Business & Management", group: "Business & Finance" },
  "finance-banking": { icon: "🏦", short: "Finance & Banking", group: "Business & Finance" },
  "product-management": { icon: "📋", short: "Product Management", group: "Business & Finance" },
  "digital-marketing-specialist": { icon: "📣", short: "Digital Marketing", group: "Business & Finance" },
  "digital-design-uiux": { icon: "🎨", short: "UI/UX & Product Design", group: "Design, Health & Law" },
  "healthcare-allied-sciences": { icon: "🩺", short: "Healthcare & Life Sciences", group: "Design, Health & Law" },
  "law-legal-studies": { icon: "⚖️", short: "Law & Legal Studies", group: "Design, Health & Law" },
  "diploma-engineering": { icon: "⚙️", short: "Engineering Diploma", group: "Technology & AI" },
  "iti-vocational": { icon: "🛠️", short: "Technical & Skilled Trades", group: "Technology & AI" },
};

const parseResource = (rawItem, fallbackSkill = "Core Skill") => {
  if (typeof rawItem === "object" && rawItem !== null) {
    return {
      title: rawItem.title || rawItem.name || "Learning Course",
      provider: rawItem.provider || "Online Course",
      skill: rawItem.skill || fallbackSkill,
      link:
        rawItem.link ||
        `https://www.google.com/search?q=${encodeURIComponent(rawItem.title || "online course")}`,
    };
  }

  const str = String(rawItem || "").trim();
  let title = str;
  let provider = "Online Academy";

  const parenMatch = str.match(/^(.*?)\s*\((.*?)\)$/);
  if (parenMatch) {
    title = parenMatch[1].trim();
    provider = parenMatch[2].trim();
  } else if (str.toLowerCase().includes("coursera")) {
    provider = "Coursera";
  } else if (str.toLowerCase().includes("udemy")) {
    provider = "Udemy";
  } else if (str.toLowerCase().includes("youtube")) {
    provider = "YouTube Tutorials";
  } else if (str.toLowerCase().includes("google")) {
    provider = "Google Career Certificates";
  } else if (str.toLowerCase().includes("edx")) {
    provider = "edX";
  }

  return {
    title,
    provider,
    skill: fallbackSkill,
    link: `https://www.google.com/search?q=${encodeURIComponent(title + " course")}`,
  };
};

const parseCertification = (rawCert, careerTitle = "Selected Pathway") => {
  if (typeof rawCert === "object" && rawCert !== null) {
    return {
      name: rawCert.name || rawCert.title || "Professional Credential",
      provider: rawCert.provider || "Accredited Body",
      description: rawCert.description || `Validates industry competency for ${careerTitle}.`,
      link:
        rawCert.link ||
        `https://www.google.com/search?q=${encodeURIComponent(rawCert.name || "certification")}`,
    };
  }

  const str = String(rawCert || "").trim();
  let provider = "Accredited Body";
  let description = `Validates practical competency required for ${careerTitle}.`;
  const lower = str.toLowerCase();
  if (lower.includes("aws") || lower.includes("amazon")) {
    provider = "Amazon Web Services (AWS)";
    description = "Global standard for cloud infrastructure, architecture, and deployment.";
  } else if (lower.includes("google") || lower.includes("gcp")) {
    provider = "Google Cloud";
    description = "Demonstrates expertise in Google Cloud, analytics, and engineering.";
  } else if (lower.includes("microsoft") || lower.includes("azure")) {
    provider = "Microsoft";
    description = "Industry standard certifying proficiency in enterprise cloud and analytics.";
  } else if (lower.includes("comptia")) {
    provider = "CompTIA";
    description = "Foundational vendor-neutral cybersecurity and infrastructure credential.";
  } else if (lower.includes("cisco") || lower.includes("ccna")) {
    provider = "Cisco Systems";
    description = "Validates hands-on network engineering and troubleshooting.";
  } else if (lower.includes("meta")) {
    provider = "Meta";
    description = "Covers modern web development or digital marketing execution.";
  }

  return {
    name: str,
    provider,
    description,
    link: `https://www.google.com/search?q=${encodeURIComponent(str + " certification")}`,
  };
};

function SkillGap() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const token = localStorage.getItem("token");
  const studentId = localStorage.getItem("studentId");
  const targetCareerId = searchParams.get("career_id");

  const [skillGapData, setSkillGapData] = useState(null);
  const [hasAssessment, setHasAssessment] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeSkillFilter, setActiveSkillFilter] = useState("all");

  useEffect(() => {
    if (!token || !studentId) {
      navigate("/student-login");
      return;
    }

    let isMounted = true;
    const fetchSkillGap = async () => {
      try {
        setIsLoading(true);
        setError("");
        const query = targetCareerId
          ? `?career_id=${encodeURIComponent(targetCareerId)}`
          : "";
        const res = await fetch(
          `http://127.0.0.1:5000/api/skill-gap/${studentId}${query}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const data = await res.json();

        if (isMounted) {
          if (res.ok) {
            setHasAssessment(data.has_assessment !== false);
            const payload = data.data || null;
            // If default returned pathway is a 10th/12th education level and user didn't explicitly pick it,
            // switch automatically to the first genuine career pathway
            if (
              !targetCareerId &&
              payload &&
              isEducationLevelOption({
                id: payload.career_id,
                title: payload.selected_career,
                category: payload.category,
              }) &&
              Array.isArray(payload.all_pathways)
            ) {
              const firstCareer = payload.all_pathways.find((p) => !isEducationLevelOption(p));
              if (firstCareer) {
                setSearchParams({ career_id: firstCareer.id }, { replace: true });
                return;
              }
            }
            setSkillGapData(payload);
            setActiveSkillFilter("all");
          } else {
            setError(data.message || "Failed to load skill gap analysis.");
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error("Error fetching skill gap:", err);
          setError("Unable to connect to the server. Please verify the backend is running.");
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchSkillGap();
    return () => {
      isMounted = false;
    };
  }, [studentId, token, targetCareerId, navigate, setSearchParams]);

  // All career pathways (excluding 10th / 12th education levels)
  const careerPathways = useMemo(() => {
    const raw = Array.isArray(skillGapData?.all_pathways)
      ? skillGapData.all_pathways
      : [];
    return raw
      .filter((p) => !isEducationLevelOption(p))
      .map((p) => {
        const meta = PATHWAY_UI_META[p.id] || {
          icon: "🎯",
          short: p.title,
          group: "Other Careers",
        };
        return {
          ...p,
          icon: meta.icon,
          shortTitle: meta.short,
          group: meta.group,
        };
      });
  }, [skillGapData]);

  const recommendedCareerPathways = useMemo(
    () => careerPathways.filter((p) => p.is_recommended),
    [careerPathways]
  );
  const otherCareerPathways = useMemo(
    () => careerPathways.filter((p) => !p.is_recommended),
    [careerPathways]
  );

  // Normalized skills
  const normalizedSkills = useMemo(() => {
    const rawSkills = Array.isArray(skillGapData?.skills_analysis)
      ? skillGapData.skills_analysis
      : [];
    return rawSkills.map((s) => {
      const isAssessed =
        s.is_assessed === true &&
        s.current_proficiency !== null &&
        s.current_proficiency !== undefined;
      const current = isAssessed ? Number(s.current_proficiency) : null;
      const required = Number(s.required_proficiency || 85);
      const isAchieved = isAssessed && current >= required;
      const gap = isAssessed ? Math.max(0, Math.round(required - current)) : null;

      let statusCode = "not_assessed";
      if (isAssessed) {
        statusCode = isAchieved ? "achieved" : "priority";
      }

      let sourceLabel = "Recommended Practical Skill";
      if (s.evidence_type === "roadmap_milestone") {
        sourceLabel = "Verified via Completed Roadmap";
      } else if (s.evidence_type === "aptitude_test") {
        sourceLabel = "Measured via Career Assessment";
      } else if (s.evidence_type === "profile_declared") {
        sourceLabel = "From Your Student Profile";
      }

      return {
        ...s,
        is_assessed: isAssessed,
        current_proficiency: current,
        required_proficiency: required,
        gap_percentage_points: gap,
        is_achieved: isAchieved,
        status_code: statusCode,
        source_label: sourceLabel,
      };
    });
  }, [skillGapData]);

  const achievedCount = normalizedSkills.filter((s) => s.status_code === "achieved").length;
  const improvementCount = normalizedSkills.filter((s) => s.status_code === "priority").length;
  const notAssessedCount = normalizedSkills.filter((s) => s.status_code === "not_assessed").length;

  const filteredSkills = useMemo(() => {
    let list = [...normalizedSkills];
    if (activeSkillFilter !== "all") {
      list = list.filter((s) => s.status_code === activeSkillFilter);
    }
    list.sort((a, b) => {
      if (a.status_code === "priority" && b.status_code !== "priority") return -1;
      if (b.status_code === "priority" && a.status_code !== "priority") return 1;
      const gapA = a.gap_percentage_points !== null ? a.gap_percentage_points : -1;
      const gapB = b.gap_percentage_points !== null ? b.gap_percentage_points : -1;
      return gapB - gapA;
    });
    return list;
  }, [normalizedSkills, activeSkillFilter]);

  const learningResources = useMemo(() => {
    const rawList = Array.isArray(skillGapData?.recommended_learning)
      ? skillGapData.recommended_learning
      : [];
    const gaps = normalizedSkills.filter((s) => s.status_code === "priority");
    return rawList.map((item, idx) => {
      const relatedSkillName =
        gaps[idx % Math.max(1, gaps.length)]?.name ||
        normalizedSkills[0]?.name ||
        "Core Skill";
      return parseResource(item, relatedSkillName);
    });
  }, [skillGapData, normalizedSkills]);

  const certifications = useMemo(() => {
    const rawCerts = Array.isArray(skillGapData?.certifications)
      ? skillGapData.certifications
      : [];
    return rawCerts.map((c) =>
      parseCertification(c, skillGapData?.selected_career || "Selected Pathway")
    );
  }, [skillGapData]);

  const roadmapStages = Array.isArray(skillGapData?.roadmap_stages)
    ? skillGapData.roadmap_stages
    : [];

  const pathwayImage = getCareerImage(
    skillGapData?.career_id || skillGapData?.selected_career
  );

  return (
    <DashboardLayout
      badge="SKILL GAP ANALYSIS"
      title="Skill Gap Analysis"
      subtitle="Select any career pathway below to compare your existing skills against industry requirements and discover practical next steps."
      actions={
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <Link
            to={
              skillGapData?.career_id
                ? `/career-roadmap?career_id=${encodeURIComponent(skillGapData.career_id)}`
                : "/career-roadmap"
            }
            className="btn btn-primary btn-sm px-3 py-2 fw-semibold shadow-sm"
          >
            Open Career Roadmap →
          </Link>
          <Link
            to="/recommendations"
            className="btn btn-outline-secondary btn-sm px-3 py-2 fw-medium"
          >
            ← Back to Recommendations
          </Link>
        </div>
      }
    >
      {error && (
        <div
          className="alert alert-danger py-3 mb-4 rounded-4 shadow-sm border-0 d-flex justify-content-between align-items-center"
          role="alert"
        >
          <div>
            <strong>⚠️ Connection Notice:</strong> {error}
          </div>
          <button
            onClick={() => window.location.reload()}
            className="btn btn-outline-danger btn-sm px-3"
          >
            Retry
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="card shadow-sm border-0 rounded-4 p-5 text-center bg-white my-4">
          <div
            className="spinner-border text-primary mx-auto mb-3"
            style={{ width: "3rem", height: "3rem" }}
            role="status"
          >
            <span className="visually-hidden">Loading...</span>
          </div>
          <h4 className="h5 fw-bold text-dark mb-1">Analyzing Skill Readiness</h4>
          <p className="text-muted small mb-0">
            Comparing your profile and assessment strengths against career benchmarks...
          </p>
        </div>
      ) : !hasAssessment ? (
        <div className="card shadow-sm border-0 rounded-4 p-5 text-center bg-white my-4">
          <div className="fs-1 text-primary mb-3">📝</div>
          <h3 className="h4 fw-bold text-dark mb-2">
            Complete Assessment to View Skill Gaps
          </h3>
          <p className="text-muted small mb-4 mx-auto" style={{ maxWidth: "520px" }}>
            Complete the career assessment to benchmark your existing skills and uncover targeted learning paths across career pathways.
          </p>
          <Link to="/assessment" className="btn btn-primary btn-sm px-4 py-2 fw-semibold">
            Take Career Assessment →
          </Link>
        </div>
      ) : (
        <>
          {/* ========================================================= */}
          {/* 1. CLEAN DROPDOWN CAREER PATHWAY SELECTOR (NO 10TH/12TH)  */}
          {/* ========================================================= */}
          <div className="card shadow-sm border-0 rounded-4 p-4 mb-4 bg-white border-start border-primary border-4">
            <div className="row align-items-center g-3">
              <div className="col-lg-6">
                <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-1 rounded-pill small fw-semibold mb-1">
                  CAREER PATHWAY SELECTOR
                </span>
                <h2 className="h5 fw-bold text-dark mb-1">Select a Career Pathway to Analyze</h2>
                <p className="text-muted small mb-0">
                  Choose any of the {careerPathways.length} career pathways from the menu to inspect its required skills and improvement plan.
                </p>
              </div>

              <div className="col-lg-6">
                <label
                  htmlFor="career-pathway-dropdown"
                  className="form-label small fw-bold text-dark mb-1"
                >
                  🎯 Career Pathway ({careerPathways.length} Available)
                </label>
                <select
                  id="career-pathway-dropdown"
                  className="form-select form-select-lg bg-light text-dark fw-semibold border-primary-subtle shadow-sm"
                  value={skillGapData?.career_id || ""}
                  onChange={(e) => {
                    const newId = e.target.value;
                    if (newId) setSearchParams({ career_id: newId });
                  }}
                  style={{ fontSize: "15px" }}
                >
                  {recommendedCareerPathways.length > 0 && (
                    <optgroup label="★ Recommended For Your Profile">
                      {recommendedCareerPathways.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.icon} {p.title}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {otherCareerPathways.length > 0 && (
                    <optgroup label="All Other Career Pathways">
                      {otherCareerPathways.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.icon} {p.title}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* 2. SELECTED CAREER PATHWAY OVERVIEW CARD                  */}
          {/* ========================================================= */}
          <div className="card shadow-sm border-0 rounded-4 overflow-hidden mb-4 bg-white">
            <div className="row g-0 align-items-stretch">
              <div className="col-md-4 col-lg-3 position-relative" style={{ minHeight: "180px" }}>
                <img
                  src={pathwayImage}
                  alt={skillGapData?.selected_career || "Career Pathway"}
                  onError={handleCareerImageError}
                  className="w-100 h-100 career-img-cover"
                  style={{ objectFit: "cover", maxHeight: "240px" }}
                />
                <span
                  className="position-absolute top-0 start-0 m-3 badge rounded-pill px-3 py-1 fw-semibold"
                  style={{ backgroundColor: "rgba(15, 23, 42, 0.85)", color: "#ffffff", fontSize: "11px" }}
                >
                  {skillGapData?.category || "Career Track"}
                </span>
              </div>

              <div className="col-md-8 col-lg-9 p-4 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex align-items-center gap-2 flex-wrap mb-2">
                    <span className="badge bg-primary text-white px-3 py-1 small rounded-pill">
                      ACTIVE PATHWAY
                    </span>
                    {skillGapData?.is_recommended_pathway && (
                      <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 small">
                        ★ Recommended For You
                      </span>
                    )}
                  </div>
                  <h2 className="h4 fw-bold text-dark mb-2">
                    {skillGapData?.selected_career || "Selected Career Pathway"}
                  </h2>
                  {skillGapData?.career_description && (
                    <p className="text-muted small mb-3" style={{ lineHeight: "1.6", maxWidth: "740px" }}>
                      {skillGapData.career_description}
                    </p>
                  )}
                </div>

                {Array.isArray(skillGapData?.entry_level_roles) &&
                  skillGapData.entry_level_roles.length > 0 && (
                    <div className="d-flex align-items-center gap-2 flex-wrap pt-2 border-top">
                      <span className="text-muted small fw-semibold" style={{ fontSize: "12px" }}>
                        Career Opportunities:
                      </span>
                      {skillGapData.entry_level_roles.map((role, rIdx) => (
                        <span
                          key={rIdx}
                          className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1 small"
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  )}
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* 3. KPI SUMMARY CARDS (EXISTING / MISSING / RECOMMENDED)   */}
          {/* ========================================================= */}
          <div className="row g-3 mb-4">
            <div className="col-6 col-lg-3">
              <div className="card shadow-sm border-0 rounded-4 p-3 bg-white h-100 border-start border-primary border-4">
                <span className="text-muted small fw-bold text-uppercase" style={{ fontSize: "11px" }}>
                  Overall Readiness
                </span>
                <h3 className="h3 fw-bold text-dark mb-0 mt-1">
                  {skillGapData?.overall_readiness_percentage !== null &&
                  skillGapData?.overall_readiness_percentage !== undefined
                    ? `${Math.round(skillGapData.overall_readiness_percentage)}%`
                    : "N/A"}
                </h3>
                <small className="text-muted" style={{ fontSize: "11px" }}>
                  {skillGapData?.assessed_skills_count || 0} of {normalizedSkills.length} skills measured
                </small>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="card shadow-sm border-0 rounded-4 p-3 bg-white h-100 border-start border-success border-4">
                <span className="text-muted small fw-bold text-uppercase" style={{ fontSize: "11px" }}>
                  Existing Strengths
                </span>
                <h3 className="h3 fw-bold text-success mb-0 mt-1">{achievedCount}</h3>
                <small className="text-muted" style={{ fontSize: "11px" }}>Meets target level</small>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="card shadow-sm border-0 rounded-4 p-3 bg-white h-100 border-start border-warning border-4">
                <span className="text-muted small fw-bold text-uppercase" style={{ fontSize: "11px" }}>
                  Areas to Improve
                </span>
                <h3 className="h3 fw-bold text-warning mb-0 mt-1">{improvementCount}</h3>
                <small className="text-muted" style={{ fontSize: "11px" }}>Skills needing practice</small>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="card shadow-sm border-0 rounded-4 p-3 bg-white h-100 border-start border-secondary border-4">
                <span className="text-muted small fw-bold text-uppercase" style={{ fontSize: "11px" }}>
                  Recommended Skills
                </span>
                <h3 className="h3 fw-bold text-secondary mb-0 mt-1">{notAssessedCount}</h3>
                <small className="text-muted" style={{ fontSize: "11px" }}>Hands-on tools to build</small>
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* 4. SKILL BREAKDOWN & ALIGNED PROGRESS BARS                */}
          {/* ========================================================= */}
          <div className="card shadow-sm border-0 rounded-4 p-4 mb-4 bg-white">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <div>
                <h3 className="h5 fw-bold text-dark mb-1">
                  Skills & Competency Breakdown
                </h3>
                <p className="text-muted small mb-0" style={{ fontSize: "13px" }}>
                  Compare your existing strengths, missing/weak skills, and recommended practical tools for this pathway.
                </p>
              </div>

              <div className="d-flex flex-wrap gap-2">
                {[
                  { id: "all", label: `All (${normalizedSkills.length})` },
                  { id: "priority", label: `⚡ Missing / Weak (${improvementCount})` },
                  { id: "achieved", label: `✓ Existing (${achievedCount})` },
                  { id: "not_assessed", label: `🛠️ Recommended (${notAssessedCount})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveSkillFilter(tab.id)}
                    className={`btn btn-sm px-3 py-1 rounded-pill ${
                      activeSkillFilter === tab.id
                        ? "btn-primary fw-semibold shadow-sm"
                        : "btn-light text-secondary border"
                    }`}
                    style={{ fontSize: "12px" }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <hr className="my-3 text-muted opacity-25" />

            {filteredSkills.length === 0 ? (
              <div className="p-4 text-center text-muted bg-light rounded-3 my-2">
                No skills in this category for {skillGapData?.selected_career}.
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {filteredSkills.map((s, idx) => {
                  const isPriority = s.status_code === "priority";
                  const isAchieved = s.status_code === "achieved";
                  const matchedResource =
                    learningResources.find(
                      (res) =>
                        res.skill?.toLowerCase() === s.name?.toLowerCase() ||
                        res.title?.toLowerCase().includes(s.name?.toLowerCase())
                    ) || learningResources[idx % Math.max(1, learningResources.length)];

                  const borderClass = isAchieved
                    ? "border-success"
                    : isPriority
                    ? "border-warning"
                    : "border-secondary";

                  return (
                    <div
                      key={`${skillGapData?.career_id}-${s.name}-${idx}`}
                      className={`card border-0 rounded-4 shadow-sm bg-white p-4 border-start ${borderClass} border-4`}
                    >
                      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
                        <div>
                          <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                            <span
                              className={`badge fw-semibold px-2 py-1 ${
                                isAchieved
                                  ? "bg-success-subtle text-success border border-success-subtle"
                                  : isPriority
                                  ? "bg-warning-subtle text-dark border border-warning-subtle"
                                  : "bg-secondary-subtle text-secondary border border-secondary-subtle"
                              }`}
                              style={{ fontSize: "11px" }}
                            >
                              {isAchieved
                                ? "✓ EXISTING STRENGTH"
                                : isPriority
                                ? "⚡ MISSING / NEEDS IMPROVEMENT"
                                : "🛠️ RECOMMENDED PRACTICAL SKILL"}
                            </span>
                            <span className="badge bg-light text-secondary border px-2 py-1" style={{ fontSize: "11px" }}>
                              {s.category || "Core Skill"}
                            </span>
                            <span className="badge bg-info-subtle text-dark border border-info-subtle px-2 py-1" style={{ fontSize: "11px" }}>
                              {s.source_label}
                            </span>
                          </div>
                          <h4 className="h6 fw-bold text-dark mb-0">{s.name}</h4>
                        </div>

                        <div className="d-flex align-items-center gap-2 flex-wrap">
                          {s.is_assessed ? (
                            <>
                              <span className="badge bg-light text-dark border px-2 py-1" style={{ fontSize: "12px" }}>
                                Current: <strong>{Math.round(s.current_proficiency)}%</strong>
                              </span>
                              <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1" style={{ fontSize: "12px" }}>
                                Target: <strong>{Math.round(s.required_proficiency)}%</strong>
                              </span>
                              {s.gap_percentage_points > 0 ? (
                                <span className="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1" style={{ fontSize: "12px" }}>
                                  Gap: {s.gap_percentage_points}%
                                </span>
                              ) : (
                                <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1" style={{ fontSize: "12px" }}>
                                  ✓ Achieved
                                </span>
                              )}
                            </>
                          ) : (
                            <>
                              <span className="badge bg-light text-secondary border px-2 py-1" style={{ fontSize: "12px" }}>
                                Status: <strong>To Build</strong>
                              </span>
                              <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1" style={{ fontSize: "12px" }}>
                                Target: <strong>{Math.round(s.required_proficiency)}%</strong>
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Aligned Progress Bar with Target Marker */}
                      <div className="position-relative my-3">
                        <div className="progress rounded-pill" style={{ height: "10px", backgroundColor: "#e2e8f0" }}>
                          {s.is_assessed && (
                            <div
                              className={`progress-bar rounded-pill ${isAchieved ? "bg-success" : "bg-warning"}`}
                              role="progressbar"
                              style={{ width: `${Math.min(100, Math.max(0, s.current_proficiency))}%` }}
                              aria-valuenow={s.current_proficiency}
                              aria-valuemin="0"
                              aria-valuemax="100"
                            />
                          )}
                        </div>
                        <div
                          title={`Target Benchmark: ${Math.round(s.required_proficiency)}%`}
                          style={{
                            position: "absolute",
                            left: `${Math.min(100, s.required_proficiency)}%`,
                            top: "-3px",
                            width: "3px",
                            height: "16px",
                            backgroundColor: "#0f172a",
                            borderRadius: "2px",
                          }}
                        />
                      </div>

                      {/* Practical Suggestion */}
                      <div className="p-3 rounded-3 bg-light border mb-2">
                        <div className="row g-3">
                          <div className="col-12 col-md-6">
                            <span className="text-muted small fw-bold text-uppercase d-block" style={{ fontSize: "11px" }}>
                              Current Standing
                            </span>
                            <p className="text-dark small mb-0 mt-1" style={{ lineHeight: "1.45" }}>
                              {s.evidence_detail || s.feedback}
                            </p>
                          </div>
                          <div className="col-12 col-md-6">
                            <span className="text-muted small fw-bold text-uppercase d-block" style={{ fontSize: "11px" }}>
                              Practical Improvement Suggestion
                            </span>
                            <p className="text-primary small fw-semibold mb-0 mt-1" style={{ lineHeight: "1.45" }}>
                              💡 {s.roadmap_project || "Complete a practical hands-on project to build this skill."}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Action Footer */}
                      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 pt-2 border-top mt-2">
                        {isPriority && matchedResource ? (
                          <>
                            <div className="d-flex align-items-center gap-2 flex-wrap small">
                              <span className="badge px-2 py-1 fw-semibold text-white" style={{ backgroundColor: "#7c3aed", fontSize: "11px" }}>
                                Recommended Learning
                              </span>
                              <strong className="text-dark">{matchedResource.title}</strong>
                              <span className="text-muted">• {matchedResource.provider}</span>
                            </div>
                            <a
                              href={matchedResource.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-sm btn-primary px-3 py-1 fw-semibold"
                              style={{ fontSize: "12px" }}
                            >
                              Start Learning ↗
                            </a>
                          </>
                        ) : (
                          <>
                            <span className="text-muted small" style={{ fontSize: "12px" }}>
                              📌 Included in Roadmap: <strong className="text-dark">Stage {s.roadmap_stage_number || 1}: {s.roadmap_stage_title || "Core Phase"}</strong>
                            </span>
                            <Link
                              to={`/career-roadmap?career_id=${encodeURIComponent(skillGapData?.career_id || "")}`}
                              className="btn btn-sm btn-outline-primary px-3 py-1 fw-medium"
                              style={{ fontSize: "12px" }}
                            >
                              Open in Roadmap →
                            </Link>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ========================================================= */}
          {/* 5. RECOMMENDED LEARNING & CERTIFICATIONS                  */}
          {/* ========================================================= */}
          <div className="row g-4 mb-4">
            <div className="col-12 col-lg-6">
              <div className="card shadow-sm border-0 rounded-4 p-4 bg-white h-100 border-top border-4" style={{ borderColor: "#7c3aed" }}>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <div>
                    <span className="badge px-2 py-1 small fw-semibold text-white" style={{ backgroundColor: "#7c3aed" }}>
                      RECOMMENDED LEARNING PATHS
                    </span>
                    <h3 className="h6 fw-bold text-dark mt-2 mb-0">Courses & Study Resources</h3>
                  </div>
                  <span className="fs-5">📚</span>
                </div>
                <p className="small text-muted mb-3" style={{ fontSize: "12px" }}>
                  Curated study materials tailored to {skillGapData?.selected_career}.
                </p>

                {learningResources.length === 0 ? (
                  <div className="p-3 bg-light text-muted small text-center rounded-3">
                    No custom learning resources listed for this pathway.
                  </div>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {learningResources.map((resItem, idx) => (
                      <div key={idx} className="p-3 rounded-3 bg-light border">
                        <strong className="text-dark d-block mb-1" style={{ fontSize: "13px" }}>
                          {resItem.title}
                        </strong>
                        <div className="d-flex justify-content-between align-items-center mt-2 flex-wrap gap-1">
                          <div style={{ fontSize: "11px" }}>
                            <span className="text-muted">Focus: </span>
                            <span className="badge bg-white text-dark border">{resItem.skill}</span>
                            <span className="text-muted ms-1">• {resItem.provider}</span>
                          </div>
                          <a
                            href={resItem.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-sm btn-outline-primary py-1 px-2 fw-semibold"
                            style={{ fontSize: "11px" }}
                          >
                            Learn Now ↗
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="col-12 col-lg-6">
              <div className="card shadow-sm border-0 rounded-4 p-4 bg-white h-100 border-top border-4" style={{ borderColor: "#2563eb" }}>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <div>
                    <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1 small fw-semibold">
                      INDUSTRY CREDENTIALS
                    </span>
                    <h3 className="h6 fw-bold text-dark mt-2 mb-0">Suggested Certifications</h3>
                  </div>
                  <span className="fs-5">🎖️</span>
                </div>
                <p className="small text-muted mb-3" style={{ fontSize: "12px" }}>
                  Recognized credentials relevant to {skillGapData?.selected_career}.
                </p>

                {certifications.length === 0 ? (
                  <div className="p-3 bg-light text-muted small text-center rounded-3">
                    No certifications listed for this pathway.
                  </div>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {certifications.map((cert, idx) => (
                      <div key={idx} className="p-3 rounded-3 bg-light border">
                        <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                          <strong className="text-dark" style={{ fontSize: "13px" }}>
                            {cert.name}
                          </strong>
                          <span className="badge bg-primary text-white" style={{ fontSize: "10px" }}>
                            {cert.provider}
                          </span>
                        </div>
                        <p className="text-muted small mb-2" style={{ fontSize: "12px", lineHeight: "1.4" }}>
                          {cert.description}
                        </p>
                        <div className="text-end">
                          <a
                            href={cert.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-sm btn-outline-primary py-1 px-3 fw-semibold"
                            style={{ fontSize: "11px" }}
                          >
                            Explore ↗
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Roadmap Link Banner */}
          {roadmapStages.length > 0 && (
            <div className="card shadow-sm border-0 rounded-4 p-4 bg-light border d-flex flex-md-row align-items-md-center justify-content-between gap-3">
              <div>
                <h3 className="h6 fw-bold text-dark mb-1">
                  Ready to follow the step-by-step plan for {skillGapData?.selected_career}?
                </h3>
                <p className="text-muted small mb-0">
                  Track your milestones and hands-on projects in the interactive 5-stage Career Roadmap.
                </p>
              </div>
              <Link
                to={`/career-roadmap?career_id=${encodeURIComponent(skillGapData?.career_id || "")}`}
                className="btn btn-primary btn-sm px-4 py-2 fw-semibold shadow-sm text-nowrap"
              >
                Open Career Roadmap →
              </Link>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}

export default SkillGap;
