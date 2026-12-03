import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { getCareerImage, handleCareerImageError } from "../utils/careerImages";

const STAGE_VISUALS = {
  1: { icon: "📚", color: "#2563eb", label: "Stage 1 • Foundation" },
  2: { icon: "⚙️", color: "#7c3aed", label: "Stage 2 • Core Skills" },
  3: { icon: "🚀", color: "#0ea5e9", label: "Stage 3 • Practical Projects" },
  4: { icon: "🧠", color: "#d97706", label: "Stage 4 • Advanced Learning" },
  5: { icon: "🎓", color: "#10b981", label: "Stage 5 • Internship & Placement Prep" },
};

function CareerRoadmap() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = localStorage.getItem("token");
  const studentId = localStorage.getItem("studentId");
  const targetCareerId = searchParams.get("career_id");

  const [completedStages, setCompletedStages] = useState([]);
  const [roadmapData, setRoadmapData] = useState(null);
  const [hasAssessment, setHasAssessment] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingProgress, setIsSavingProgress] = useState(false);
  const [error, setError] = useState("");
  const [saveNotification, setSaveNotification] = useState("");

  useEffect(() => {
    if (!token || !studentId) {
      navigate("/student-login");
      return;
    }

    const fetchRoadmapAndProgress = async () => {
      try {
        setIsLoading(true);
        setError("");

        const query = targetCareerId
          ? `?career_id=${encodeURIComponent(targetCareerId)}`
          : "";
        const res = await fetch(
          `http://127.0.0.1:5000/api/career-roadmap/${studentId}${query}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const data = await res.json();

        if (res.ok) {
          setHasAssessment(data.has_assessment !== false);
          setRoadmapData(data.data);

          const cId = data.data?.career_id || targetCareerId || "";
          const progRes = await fetch(
            `http://127.0.0.1:5000/api/career-roadmap/progress/${studentId}?career_id=${encodeURIComponent(cId)}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const progData = await progRes.json();
          if (progRes.ok && Array.isArray(progData.completed_stages)) {
            setCompletedStages(progData.completed_stages);
          } else {
            setCompletedStages([]);
          }
        } else {
          setError(data.message || "Failed to load career roadmap.");
        }
      } catch (err) {
        console.error("Roadmap fetch error:", err);
        setError("Unable to connect to the backend server. Please verify Flask is running.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchRoadmapAndProgress();
  }, [studentId, token, targetCareerId, navigate]);

  const toggleStage = async (stageNumber) => {
    const isNowCompleted = !completedStages.includes(stageNumber);
    const updated = isNowCompleted
      ? [...completedStages, stageNumber]
      : completedStages.filter((item) => item !== stageNumber);

    setCompletedStages(updated);

    const currentCareerId = roadmapData?.career_id || targetCareerId || "general";
    try {
      setIsSavingProgress(true);
      const res = await fetch("http://127.0.0.1:5000/api/career-roadmap/progress", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          student_id: parseInt(studentId, 10),
          career_id: currentCareerId,
          stage_number: stageNumber,
          is_completed: isNowCompleted,
          notes: `Stage ${stageNumber} status updated on ${new Date().toLocaleDateString()}`,
        }),
      });
      if (res.ok) {
        setSaveNotification(
          isNowCompleted
            ? `✓ Stage ${stageNumber} marked as completed!`
            : `Stage ${stageNumber} marked as in progress.`
        );
        setTimeout(() => setSaveNotification(""), 3500);
      }
    } catch (err) {
      console.error("Failed to persist progress:", err);
    } finally {
      setIsSavingProgress(false);
    }
  };

  const stages = useMemo(() => roadmapData?.stages || [], [roadmapData]);
  const totalStagesCount = stages.length || 5;
  const overallProgressPct = Math.round((completedStages.length / totalStagesCount) * 100);
  const careerImage = getCareerImage(roadmapData?.career_id || roadmapData?.target_career);

  return (
    <DashboardLayout
      badge="STEP 6 • PERSONALIZED CAREER ROADMAP"
      title="Career Preparation Roadmap"
      subtitle={`Structured 5-stage learning timeline, practical projects, and placement preparation for ${
        roadmapData?.target_career || "your chosen pathway"
      }.`}
      actions={
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <Link to="/recommendations" className="btn btn-outline-secondary btn-sm px-3">
            ← Recommendations
          </Link>
          <Link
            to={`/skill-gap?career_id=${encodeURIComponent(roadmapData?.career_id || "")}`}
            className="btn btn-primary btn-sm px-3 fw-semibold shadow-sm"
          >
            Skill Gap Analysis →
          </Link>
        </div>
      }
    >
      {saveNotification && (
        <div className="alert alert-success py-2 small mb-4 rounded-3 shadow-sm border-0 d-flex justify-content-between align-items-center">
          <div>{saveNotification}</div>
          <span className="badge bg-white text-success border">Saved</span>
        </div>
      )}

      {error && (
        <div className="alert alert-danger py-3 mb-4 rounded-4 shadow-sm border-0" role="alert">
          ⚠️ {error}
        </div>
      )}

      {isLoading ? (
        <div className="card shadow-sm border-0 p-5 text-center bg-white rounded-4 my-4">
          <div className="spinner-border text-primary mx-auto mb-3" style={{ width: "3rem", height: "3rem" }} role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <h4 className="h5 fw-bold text-dark mb-1">Building Your Career Roadmap</h4>
          <p className="text-muted small mb-0">Sequencing stages, hands-on projects, and career preparation steps...</p>
        </div>
      ) : !hasAssessment ? (
        <div className="card shadow-sm border-0 rounded-4 p-5 text-center bg-white my-4">
          <div className="fs-1 text-primary mb-3">🗺️</div>
          <h3 className="h4 fw-bold text-dark mb-2">Complete Assessment to Unlock Your Roadmap</h3>
          <p className="text-muted small mx-auto mb-4" style={{ maxWidth: "520px" }}>
            Complete the adaptive career assessment to unlock your personalized 5-stage preparation timeline and progress tracking.
          </p>
          <Link to="/assessment" className="btn btn-primary px-4 py-2 fw-semibold">
            Take Career Assessment →
          </Link>
        </div>
      ) : (
        <>
          {/* ========================================================= */}
          {/* 1. VISUAL CAREER ROADMAP HERO + PROGRESS TRACKER          */}
          {/* ========================================================= */}
          <div className="card shadow-sm border-0 rounded-4 overflow-hidden mb-4 bg-white">
            <div className="row g-0 align-items-stretch">
              <div className="col-md-4 col-lg-3 position-relative" style={{ minHeight: "190px" }}>
                <img
                  src={careerImage}
                  alt={roadmapData?.target_career || "Career Roadmap"}
                  onError={handleCareerImageError}
                  className="w-100 h-100 career-img-cover"
                  style={{ objectFit: "cover", maxHeight: "260px" }}
                />
                <span
                  className="position-absolute top-0 start-0 m-3 badge rounded-pill px-3 py-1 fw-semibold"
                  style={{ backgroundColor: "rgba(15, 23, 42, 0.85)", color: "#ffffff", fontSize: "11px" }}
                >
                  {roadmapData?.category || "Career Track"}
                </span>
              </div>

              <div className="col-md-8 col-lg-9 p-4">
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-3">
                  <div>
                    <span className="badge bg-primary px-3 py-1 rounded-pill small mb-2">
                      CAREER PREPARATION PROGRESS
                    </span>
                    <h2 className="h4 fw-bold text-dark mb-1">
                      {roadmapData?.target_career}
                    </h2>
                    <small className="text-muted">
                      Toggle each milestone stage as you complete its learning activities and projects.
                    </small>
                  </div>

                  <div className="text-sm-end">
                    <div className="display-6 fw-bold text-primary mb-0">{overallProgressPct}%</div>
                    <small className="text-muted fw-semibold">
                      {completedStages.length} of {totalStagesCount} Stages Done
                    </small>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="progress rounded-pill mb-3" style={{ height: "14px", backgroundColor: "#e2e8f0" }}>
                  <div
                    className="progress-bar bg-success rounded-pill fw-bold"
                    role="progressbar"
                    style={{ width: `${overallProgressPct}%`, fontSize: "11px" }}
                    aria-valuenow={overallProgressPct}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  >
                    {overallProgressPct >= 15 ? `${overallProgressPct}%` : ""}
                  </div>
                </div>

                {/* Stage Step Indicators */}
                <div className="row g-2">
                  {stages.map((stg) => {
                    const isDone = completedStages.includes(stg.number);
                    const vis = STAGE_VISUALS[stg.number] || { icon: "📌", color: "#2563eb" };
                    return (
                      <div key={stg.number} className="col-6 col-md">
                        <div
                          className={`p-2 rounded-3 text-center border h-100 ${
                            isDone ? "bg-success text-white border-success shadow-sm" : "bg-light text-dark border"
                          }`}
                          style={{ fontSize: "12px" }}
                        >
                          <div className="fw-bold">
                            {isDone ? "✓" : vis.icon} Stage {stg.number}
                          </div>
                          <div className="text-truncate" style={{ fontSize: "11px", opacity: isDone ? 0.95 : 0.75 }}>
                            {stg.stage_name || stg.title}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-2 text-end small">
                  {isSavingProgress ? (
                    <span className="text-primary fw-semibold">Saving progress...</span>
                  ) : (
                    <span className="text-success fw-medium">✓ Progress saved</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* 2. ATTRACTIVE 5-STAGE VERTICAL TIMELINE                   */}
          {/* ========================================================= */}
          <div className="mb-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <div>
                <span
                  className="badge border px-3 py-1 rounded-pill small fw-semibold mb-1"
                  style={{ backgroundColor: "#f3e8ff", color: "#6b21a8", borderColor: "#e9d5ff" }}
                >
                  5-STAGE LEARNING TIMELINE
                </span>
                <h3 className="h5 fw-bold text-dark mb-0">
                  Step-by-Step Career Development Journey
                </h3>
              </div>
              <span className="text-muted small">
                Foundation → Core Skills → Practical Projects → Advanced Learning → Internship & Placement
              </span>
            </div>

            <div className="roadmap-timeline">
              {stages.map((stage) => {
                const isCompleted = completedStages.includes(stage.number);
                const vis = STAGE_VISUALS[stage.number] || {
                  icon: "🎯",
                  color: "#2563eb",
                  label: `Stage ${stage.number}`,
                };

                return (
                  <div key={stage.number} className="roadmap-timeline-item">
                    {/* Timeline Node */}
                    <div
                      className="roadmap-timeline-node shadow-sm"
                      style={{
                        backgroundColor: isCompleted ? "#10b981" : vis.color,
                        color: "#ffffff",
                      }}
                    >
                      {isCompleted ? "✓" : vis.icon}
                    </div>

                    {/* Timeline Stage Card */}
                    <div
                      className={`card border-0 rounded-4 shadow-sm p-4 flex-grow-1 ${
                        isCompleted ? "bg-light border-start border-success border-4" : "bg-white border-start border-4"
                      }`}
                      style={!isCompleted ? { borderLeftColor: vis.color } : undefined}
                    >
                      <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap mb-3">
                        <div>
                          <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                            <span
                              className="badge px-2 py-1 small fw-semibold text-white"
                              style={{ backgroundColor: isCompleted ? "#10b981" : vis.color }}
                            >
                              {vis.label}
                            </span>
                            <span className="badge bg-light text-secondary border small">
                              ⏱️ {stage.duration}
                            </span>
                            {isCompleted && (
                              <span className="badge bg-success-subtle text-success border border-success-subtle small">
                                ✓ Verified in Skill Gap
                              </span>
                            )}
                          </div>
                          <h4 className="h5 fw-bold text-dark mb-0">{stage.title}</h4>
                        </div>

                        {/* Completion Switch */}
                        <div className="form-check form-switch bg-light py-2 px-3 rounded-pill border">
                          <input
                            className="form-check-input ms-0 me-2"
                            type="checkbox"
                            role="switch"
                            id={`stage-switch-${stage.number}`}
                            checked={isCompleted}
                            onChange={() => toggleStage(stage.number)}
                            style={{ cursor: "pointer", width: "2.3em", height: "1.15em" }}
                          />
                          <label
                            className={`form-check-label small fw-semibold ${
                              isCompleted ? "text-success" : "text-dark"
                            }`}
                            htmlFor={`stage-switch-${stage.number}`}
                            style={{ cursor: "pointer" }}
                          >
                            {isCompleted ? "Completed" : "Mark Complete"}
                          </label>
                        </div>
                      </div>

                      {/* Stage Objective & Description */}
                      <p className="text-dark small mb-3" style={{ lineHeight: 1.6 }}>
                        {stage.learning_objectives || stage.description}
                      </p>

                      {/* Two-column Practical Activities + Project Recommendation */}
                      <div className="row g-3">
                        <div className="col-md-6">
                          <div className="p-3 rounded-3 bg-light border h-100">
                            <span className="text-muted small fw-bold text-uppercase d-block mb-2" style={{ fontSize: "11px" }}>
                              🛠️ Practical Learning Activities & Skills
                            </span>
                            <div className="d-flex flex-wrap gap-2">
                              {(stage.skills || []).map((skill, sIdx) => (
                                <span
                                  key={sIdx}
                                  className="badge bg-white text-dark border px-2 py-1 small fw-medium"
                                >
                                  ✓ {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="col-md-6">
                          <div
                            className="p-3 rounded-3 h-100 border-start border-4"
                            style={{
                              backgroundColor: "#f0f9ff",
                              borderColor: "#0ea5e9",
                            }}
                          >
                            <span className="text-primary small fw-bold text-uppercase d-block mb-1" style={{ fontSize: "11px" }}>
                              💡 Project Recommendation & Deliverable
                            </span>
                            <p className="text-dark small mb-0" style={{ lineHeight: 1.5 }}>
                              {stage.project || "Build and document a portfolio project demonstrating these skills."}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ========================================================= */}
          {/* 3. RECOMMENDED LEARNING RESOURCES                         */}
          {/* ========================================================= */}
          {Array.isArray(roadmapData?.learning_resources) &&
            roadmapData.learning_resources.length > 0 && (
              <div className="card shadow-sm border-0 rounded-4 p-4 bg-white mb-4">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                  <div>
                    <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1 small fw-semibold mb-1">
                      PREPARATION GUIDANCE
                    </span>
                    <h3 className="h6 fw-bold text-dark mb-0">
                      Recommended Study Resources for {roadmapData?.target_career}
                    </h3>
                  </div>
                  <span className="fs-5">📚</span>
                </div>

                <div className="row g-3">
                  {roadmapData.learning_resources.map((res, idx) => (
                    <div key={idx} className="col-md-4">
                      <div className="p-3 rounded-3 bg-light border h-100 d-flex flex-column justify-content-between">
                        <strong className="text-dark small mb-2">{res}</strong>
                        <a
                          href={`https://www.google.com/search?q=${encodeURIComponent(res + " course")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="small fw-semibold text-primary text-decoration-none"
                        >
                          Explore Resource ↗
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
        </>
      )}
    </DashboardLayout>
  );
}

export default CareerRoadmap;
