import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import RadialGauge from "../components/RadialGauge";
import { getCareerImage, handleCareerImageError } from "../utils/careerImages";

function StudentDashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const studentId = localStorage.getItem("studentId");
  const rawStudent = localStorage.getItem("student");
  let studentObj = null;
  try {
    if (rawStudent) studentObj = JSON.parse(rawStudent);
  } catch {
    studentObj = null;
  }
  const isAdmin = studentObj?.role === "admin";

  const [dashboardData, setDashboardData] = useState(null);
  const [savedGoals, setSavedGoals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token || !studentId) {
      navigate("/student-login");
      return;
    }

    let isMounted = true;

    const loadDashboard = async () => {
      try {
        // 1. Fetch dashboard overview
        const res = await fetch(`http://127.0.0.1:5000/api/students/${studentId}/dashboard`, {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        const data = await res.json();

        if (isMounted) {
          if (res.ok) {
            setDashboardData(data);
          } else {
            setError(data.message || "Failed to load dashboard data.");
          }
        }

        // 2. Fetch saved career goals
        const goalsRes = await fetch(`http://127.0.0.1:5000/api/career-goals/${studentId}`, {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        const goalsData = await goalsRes.json();
        if (isMounted && goalsRes.ok && goalsData.goals) {
          setSavedGoals(goalsData.goals);
        }
      } catch (err) {
        if (isMounted) {
          console.error("Dashboard fetch error:", err);
          setError("Unable to connect to the backend server. Please verify Flask is running.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, [studentId, token, navigate]);

  const handleDeleteGoal = async (goalId) => {
    try {
      const res = await fetch(`http://127.0.0.1:5000/api/career-goals/${goalId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (res.ok) {
        setSavedGoals((prev) => prev.filter((g) => g.goal_id !== goalId));
      }
    } catch (err) {
      console.error("Delete goal error:", err);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      setIsDownloadingPdf(true);
      const res = await fetch(`http://127.0.0.1:5000/api/reports/career-guidance-pdf/${studentId}`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("PDF download failed");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `CareerGuidance_Report_${studentId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download error:", err);
      alert("Failed to download PDF report.");
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const userCategory = dashboardData?.student?.user_category || "school";
  const getCategoryTitle = (cat) => {
    switch (cat) {
      case "college":
        return "COLLEGE & UNDERGRADUATE DASHBOARD";
      case "graduate":
        return "RECENT GRADUATE CAREER HUB";
      case "professional":
        return "PROFESSIONAL ADVANCEMENT DASHBOARD";
      case "career_changer":
        return "CAREER TRANSITION HUB";
      case "school":
      default:
        return "SCHOOL STUDENT DASHBOARD";
    }
  };

  const getCategoryTip = (cat) => {
    switch (cat) {
      case "college":
        return "Focus on technical problem-solving, open-source portfolio repositories, and preparing for campus and off-campus recruitment drives.";
      case "graduate":
        return "Target entry-level technical associate roles, specialized credentials (AWS/PL-300), and polished LinkedIn networking.";
      case "professional":
        return "Benchmark your skills for senior engineering or architect tiers, and build cross-functional leadership and FinOps competencies.";
      case "career_changer":
        return "Emphasize your transferable strengths, complete practical project milestones, and assemble demonstrable case studies.";
      case "school":
      default:
        return "Focus on solidifying core mathematics and sciences, discovering your natural interests, and preparing for entrance counseling.";
    }
  };

  return (
    <DashboardLayout>
        {/* Welcome Banner */}
        <div
          className="p-4 p-lg-5 mb-4 rounded-4 text-white shadow-sm border-0 position-relative overflow-hidden"
          style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)" }}
        >
          <div className="row align-items-center">
            <div className="col-lg-8">
              <span className="badge bg-white text-dark px-3 py-1 rounded-pill small mb-3 fw-bold" style={{ fontSize: 'var(--font-size-badge)' }}>
                {getCategoryTitle(userCategory)}
              </span>
              <h1 className="h2 fw-bold text-white mb-2">
                Welcome back, {dashboardData?.student?.full_name || "User"}
              </h1>
              <p className="text-light opacity-90 mb-3 fs-6" style={{ maxWidth: "800px" }}>
                {getCategoryTip(userCategory)}
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/recommendations" className="btn btn-primary btn-sm px-3 py-2 fw-semibold shadow-sm">
                  View Career Matches →
                </Link>
                <Link to="/assessment" className="btn btn-outline-light btn-sm px-3 py-2">
                  {dashboardData?.assessment_status?.completed ? "Retake Assessment" : "Start Assessment"}
                </Link>
                <button
                  onClick={handleDownloadPdf}
                  disabled={isDownloadingPdf}
                  className="btn btn-light btn-sm px-3 py-2 fw-semibold text-primary shadow-sm"
                >
                  📄 {isDownloadingPdf ? "Downloading..." : "PDF Guidance Report"}
                </button>
                {isAdmin && (
                  <Link to="/admin" className="btn btn-outline-warning btn-sm ms-3">
                    Admin Console
                  </Link>
                )}
              </div>
            </div>

            <div className="col-lg-4 d-none d-lg-block text-end pe-4">
              <div className="display-3 mb-1 opacity-75">🧭</div>
              <span className="text-white fw-bold d-block">Intelligent Career Guidance</span>
              <small className="text-light opacity-75">AI-Powered Career Guidance Platform</small>
            </div>
          </div>
        </div>

        {/* 4-Stat High-Impact SaaS Metrics Bar */}
        <div className="row g-3 mb-4">
          <div className="col-sm-6 col-xl-3">
            <div className="card shadow-sm border-0 rounded-4 p-4 h-100 bg-white saas-metric-card">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <span className="small text-muted fw-semibold text-uppercase d-block mb-1">Profile Health</span>
                  <div className="h4 fw-bold text-dark mb-1">
                    {dashboardData?.profile_status?.education_level || "Profile Incomplete"}
                  
                
                
                </div>

                  <Link to="/profile" className="small text-primary text-decoration-none fw-semibold">
                    Edit Profile Details →
                  </Link>
                
                
                
                </div>

                <RadialGauge
                  value={dashboardData?.profile_status?.percentage || 0}
                  size={58}
                  strokeWidth={5}
                />
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xl-3">
            <div className="card shadow-sm border-0 rounded-4 p-4 h-100 bg-white saas-metric-card">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <span className="small text-muted fw-semibold text-uppercase d-block mb-1">Career Assessment</span>
                  <div className="h4 fw-bold text-dark mb-1">
                    {dashboardData?.assessment_status?.completed ? "Completed" : "Pending"}
                  
                
                
                </div>

                  <Link to="/assessment" className="small text-primary text-decoration-none fw-semibold">
                    {dashboardData?.assessment_status?.completed ? "Retake Evaluation →" : "Start Questionnaire →"}
                  </Link>
                
                
                
                </div>

                <div
                  className={`rounded-circle d-flex align-items-center justify-content-center ${
                    dashboardData?.assessment_status?.completed
                      ? "bg-success bg-opacity-10 text-success"
                      : "bg-warning bg-opacity-10 text-warning"
                  }`}
                  style={{ width: "54px", height: "54px", fontSize: "24px" }}
                >
                  {dashboardData?.assessment_status?.completed ? "✓" : "📝"}
                
                
                
                </div>

              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xl-3">
            <div className="card shadow-sm border-0 rounded-4 p-4 h-100 bg-white saas-metric-card">
              <div className="d-flex justify-content-between align-items-center">
                <div className="pe-2 text-truncate">
                  <span className="small text-muted fw-semibold text-uppercase d-block mb-1">Top Prediction</span>
                  <div className="h5 fw-bold text-dark mb-1 text-truncate" title={dashboardData?.top_recommendation?.title || "No Matches"}>
                    {dashboardData?.top_recommendation?.title || "Pending Test"}
                  
                
                
                </div>

                  <Link to="/recommendations" className="small text-primary text-decoration-none fw-semibold">
                    View Pathways →
                  </Link>
                
                
                
                </div>

                <RadialGauge
                  value={dashboardData?.top_recommendation?.match_percentage || 0}
                  size={58}
                  strokeWidth={5}
                  color="#4f46e5"
                />
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xl-3">
            <div className="card shadow-sm border-0 rounded-4 p-4 h-100 bg-white saas-metric-card">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <span className="small text-muted fw-semibold text-uppercase d-block mb-1">Roadmap Tracking</span>
                  <div className="h4 fw-bold text-dark mb-1">
                    {dashboardData?.stages_completed || 0} Stages Done
                  
                
                
                </div>

                  <Link to="/career-roadmap" className="small text-success text-decoration-none fw-semibold">
                    Milestone Tasks →
                  </Link>
                
                
                
                </div>

                <div
                  className="rounded-circle bg-success bg-opacity-10 text-success d-flex align-items-center justify-content-center"
                  style={{ width: "54px", height: "54px", fontSize: "24px" }}
                >
                  🗺️
                
                
                
                </div>

              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger py-3 mb-4" role="alert">
            ⚠️ {error}
          </div>
        )}

        {isLoading ? (
          <div className="card shadow-sm border-0 p-5 text-center bg-white rounded-4">
            <div className="spinner-border text-primary mx-auto mb-3" role="status"></div>
            <p className="text-muted mb-0">Loading your guidance dashboard...</p>
          </div>
        ) : (
          <div className="row g-4">
            {/* Left Column */}
            <div className="col-lg-8">
              {/* Assessment Action Callout if not completed */}
              {!dashboardData?.assessment_status?.completed && (
                <div className="alert alert-warning border-0 rounded-4 p-4 mb-4 d-flex justify-content-between align-items-center flex-wrap gap-3 shadow-sm">
                  <div>
                    <h3 className="h6 fw-bold text-dark mb-1">⚠️ Adaptive Assessment Required</h3>
                    <p className="small text-muted mb-0">
                      Complete your 23-dimension adaptive questionnaire to activate AI-driven career matching and explainable competency scoring.
                    </p>
                  
                
                
                </div>

                  <Link to="/assessment" className="btn btn-warning btn-sm px-4 py-2 fw-bold text-dark shadow-sm">
                    Begin Assessment Now →
                  </Link>
                
                
                
                </div>

              )}

              {/* Top Career Recommendation Card */}
              {dashboardData?.top_recommendation ? (
                <div className="card shadow-sm border-0 rounded-4 overflow-hidden mb-4 bg-white border-start border-primary border-5 saas-card">
                  <div style={{ height: "160px", overflow: "hidden" }}>
                    <img
                      src={getCareerImage(dashboardData.top_recommendation.id || dashboardData.top_recommendation.title)}
                      alt={dashboardData.top_recommendation.title}
                      onError={handleCareerImageError}
                      className="w-100 h-100 career-img-cover"
                    />
                  </div>
                  <div className="p-4 p-lg-5">
                  <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-3">
                    <div>
                      <span className="badge bg-primary px-3 py-1 rounded-pill small mb-2 fw-semibold">
                        🏆 TOP RECOMMENDED PATHWAY
                      </span>
                      <h3 className="h4 fw-bold text-dark mb-1">
                        {dashboardData.top_recommendation.title}
                      </h3>
                      <span className="badge bg-light text-secondary border small">
                        {dashboardData.top_recommendation.category}
                      </span>
                    
                
                
                </div>

                    <div className="text-center">
                      <RadialGauge
                        value={dashboardData.top_recommendation.match_percentage}
                        size={84}
                        strokeWidth={7}
                        sublabel="MATCH"
                        color="#4f46e5"
                      />
                    
                
                
                </div>

                  
                
                
                </div>


                  <div className="p-3 rounded-3 bg-light my-3 small text-dark border-start border-3 border-info">
                    <strong>Next Action Step:</strong> {dashboardData.top_recommendation.next_step || "Explore prerequisites and milestone roadmap."}
                  
                
                
                </div>


                  <div className="d-flex flex-wrap gap-2 pt-2 border-top">
                    <Link to="/recommendations" className="btn btn-primary btn-sm px-3 py-2 fw-semibold shadow-sm">
                      Full Recommendations →
                    </Link>
                    <Link to="/career-roadmap" className="btn btn-outline-primary btn-sm px-3 py-2">
                      Interactive Roadmap
                    </Link>
                    <Link to="/skill-gap" className="btn btn-outline-secondary btn-sm px-3 py-2">
                      Skill Gap Analysis
                    </Link>
                  </div>
                  </div>
                </div>

              ) : (
                <div className="card shadow-sm border-0 rounded-4 p-4 mb-4 bg-white text-center">
                  <p className="text-muted mb-2">No recommendations generated yet.</p>
                  <div>
                    <Link to="/assessment" className="btn btn-primary btn-sm">
                      Take Career Assessment Now →
                    </Link>
                  
                
                
                </div>

                
                
                
                </div>

              )}

              {/* Saved Career Goals Module */}
              <div className="card shadow-sm border-0 rounded-4 p-4 bg-white mb-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h3 className="h6 fw-bold text-dark mb-0">📌 My Saved Career Goals</h3>
                  <Link to="/recommendations" className="small text-primary text-decoration-none">
                    + Explore More
                  </Link>
                
                
                
                </div>


                {savedGoals.length === 0 ? (
                  <p className="small text-muted mb-0">
                    You have not saved any career goals yet. Browse recommendations and click "Add to My Goals" to bookmark target roles.
                  </p>
                ) : (
                  <div className="d-flex flex-column gap-2">
                    {savedGoals.map((goal) => (
                      <div
                        key={goal.goal_id}
                        className="p-3 rounded-3 border bg-light d-flex justify-content-between align-items-center flex-wrap gap-2"
                      >
                        <div>
                          <strong className="text-dark small d-block">{goal.career_title}</strong>
                          <small className="text-muted">{goal.category} • Saved on {goal.saved_at?.substring(0, 10)}</small>
                        
                
                
                </div>

                        <div className="d-flex align-items-center gap-2">
                          <Link
                            to={`/career-roadmap?career_id=${goal.career_id}`}
                            className="btn btn-outline-primary btn-sm py-1 px-2"
                            style={{ fontSize: "12px" }}
                          >
                            Roadmap
                          </Link>
                          <button
                            onClick={() => handleDeleteGoal(goal.goal_id)}
                            className="btn btn-outline-danger btn-sm py-1 px-2"
                            style={{ fontSize: "12px" }}
                            title="Remove from goals"
                          >
                            ✕
                          </button>
                        
                
                
                </div>

                      
                
                
                </div>

                    ))}
                  
                
                
                </div>

                )}
              </div>
            </div>

            {/* Right Column */}
            <div className="col-lg-4">
              {/* Roadmap Progress Widget */}
              <div className="card shadow-sm border-0 rounded-4 p-4 mb-4 bg-white">
                <h3 className="h6 fw-bold text-dark mb-2">Roadmap Progress</h3>
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="small text-muted">Completed Stages</span>
                  <span className="badge bg-success px-2 py-1">
                    {dashboardData?.stages_completed || 0} Stages Done
                  </span>
                
                
                
                </div>

                <p className="small text-muted mb-3">
                  Your roadmap progress is saved automatically. Check off tasks as you achieve milestones.
                </p>
                <Link to="/career-roadmap" className="btn btn-outline-success btn-sm w-100 fw-semibold">
                  Update Roadmap Progress →
                </Link>
              </div>

              {/* Priority Skills to Develop */}
              <div className="card shadow-sm border-0 rounded-4 p-4 mb-4 bg-white">
                <h3 className="h6 fw-bold text-dark mb-2">Priority Skills to Develop</h3>
                {dashboardData?.priority_skills && dashboardData.priority_skills.length > 0 ? (
                  <div className="d-flex flex-column gap-2 mb-3">
                    {dashboardData.priority_skills.map((skill, idx) => (
                      <div key={idx} className="p-2 rounded-2 bg-light border small">
                        <div className="d-flex justify-content-between">
                          <strong>{skill.skill_name}</strong>
                          <span className="badge bg-warning text-dark">{skill.priority}</span>
                        
                
                
                </div>

                        <small className="text-muted">{skill.category}</small>
                      
                
                
                </div>

                    ))}
                  
                
                
                </div>

                ) : (
                  <p className="small text-muted mb-3">
                    Complete your profile skills to view benchmarked gap priorities.
                  </p>
                )}
                <Link to="/skill-gap" className="btn btn-outline-secondary btn-sm w-100">
                  Detailed Skill Gap Analysis →
                </Link>
              </div>

              {/* Career Comparison Quick Link */}
              <div className="card shadow-sm border-0 rounded-4 p-4 bg-light text-center">
                <h3 className="h6 fw-bold text-dark mb-1">Career Comparison Tool</h3>
                <p className="small text-muted mb-3">
                  Compare prerequisites, certifications, and progression between multiple careers.
                </p>
                <Link to="/compare" className="btn btn-outline-dark btn-sm w-100 fw-semibold">
                  Open Comparison Tool
                </Link>
              </div>
            </div>
          </div>
        )}
    </DashboardLayout>
  );
}

export default StudentDashboard;
