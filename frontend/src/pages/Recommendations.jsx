import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { getCareerImage, handleCareerImageError } from "../utils/careerImages";

function Recommendations() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const studentId = localStorage.getItem("studentId");

  const [recommendationsData, setRecommendationsData] = useState(null);
  const [hasAssessment, setHasAssessment] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Goal & Feedback state
  const [goalMessage, setGoalMessage] = useState("");
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  useEffect(() => {
    if (!token || !studentId) {
      navigate("/student-login");
      return;
    }

    const fetchRecommendations = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`http://127.0.0.1:5000/api/recommendations/${studentId}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const data = await res.json();

        if (res.ok) {
          setHasAssessment(data.has_assessment !== false);
          setRecommendationsData(data.data);
        } else {
          setError(data.message || "Failed to load career recommendations.");
        }
      } catch (err) {
        console.error("Error fetching recommendations:", err);
        setError("Unable to connect to backend server. Please verify Flask is running.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecommendations();
  }, [studentId, token, navigate]);

  const handleAddGoal = async (career) => {
    try {
      setIsAddingGoal(true);
      setGoalMessage("");
      const res = await fetch("http://127.0.0.1:5000/api/career-goals", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          student_id: studentId,
          career_id: career.id,
          career_title: career.title,
          category: career.category,
          match_percentage: career.suitability_score || career.match_percentage
        })
      });
      const data = await res.json();
      if (res.ok) {
        setGoalMessage(`✓ '${career.title}' added to your dashboard goals!`);
        setTimeout(() => setGoalMessage(""), 4000);
      } else {
        setGoalMessage(`⚠️ ${data.message || "Could not save goal."}`);
      }
    } catch {
      setGoalMessage("⚠️ Error saving goal to database.");
    } finally {
      setIsAddingGoal(false);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      setIsDownloadingPdf(true);
      const res = await fetch(`http://127.0.0.1:5000/api/reports/career-guidance-pdf/${studentId}`, {
        headers: {
          Authorization: `Bearer ${token}`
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
      alert("Failed to download PDF report. Please verify Flask server is running.");
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch("http://127.0.0.1:5000/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          career_id: recommendationsData?.top_recommendation?.id || "general",
          rating: feedbackRating,
          helpfulness_rating: feedbackRating,
          feedback_text: feedbackText
        })
      });
      setFeedbackSent(true);
      setTimeout(() => {
        setShowFeedbackModal(false);
        setFeedbackSent(false);
        setFeedbackText("");
      }, 2000);
    } catch (err) {
      console.error("Feedback error:", err);
    }
  };

  // Extract Top 3 Recommended Pathways
  const topThreePathways = useMemo(() => {
    if (!recommendationsData) return [];
    const list = [];
    if (recommendationsData.top_recommendation) {
      list.push({ ...recommendationsData.top_recommendation, rank: 1, isTop: true });
    }
    const others = Array.isArray(recommendationsData.other_options)
      ? recommendationsData.other_options
      : [];
    others.slice(0, 2).forEach((career, idx) => {
      list.push({ ...career, rank: idx + 2, isTop: false });
    });
    return list;
  }, [recommendationsData]);

  const topRec = topThreePathways[0] || null;
  const secondaryRecs = topThreePathways.slice(1);

  return (
    <DashboardLayout
      badge="STEP 4 • CAREER RESULTS"
      title="Your Career Recommendations"
      subtitle="Top personalized career pathways based on your assessment aptitude, interest profile, and academic baseline."
      actions={
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <button
            onClick={handleDownloadPdf}
            disabled={isDownloadingPdf}
            className="btn btn-outline-primary btn-sm px-3 d-flex align-items-center gap-2 fw-semibold shadow-sm"
          >
            <span>📄</span>
            <span>{isDownloadingPdf ? "Downloading..." : "Download PDF Report"}</span>
          </button>
          <button
            onClick={() => setShowFeedbackModal(true)}
            className="btn btn-outline-secondary btn-sm px-3"
          >
            ⭐ Rate Guidance
          </button>
        </div>
      }
    >
      {/* Goal Notification */}
      {goalMessage && (
        <div className="alert alert-success py-2 small mb-4 rounded-3 shadow-sm border-0 d-flex justify-content-between align-items-center" role="alert">
          <div>{goalMessage}</div>
          <Link to="/dashboard" className="text-success fw-bold text-decoration-none small">
            View in Dashboard →
          </Link>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="alert alert-danger py-3 mb-4 rounded-4 shadow-sm border-0" role="alert">
          ⚠️ {error}
        </div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div className="card shadow-sm border-0 rounded-4 p-5 text-center bg-white my-4">
          <div className="spinner-border text-primary mx-auto mb-3" style={{ width: "3rem", height: "3rem" }} role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <h4 className="h5 fw-bold text-dark mb-1">Evaluating Your Career Matches</h4>
          <p className="text-muted small mb-0">Analyzing your assessment responses and strengths to find your top career pathways...</p>
        </div>
      ) : !hasAssessment ? (
        <div className="card shadow-sm border-0 rounded-4 p-5 text-center bg-white my-4">
          <div className="fs-1 text-primary mb-3">📝</div>
          <h3 className="h4 fw-bold text-dark mb-2">Assessment Required for Career Recommendations</h3>
          <p className="text-muted small mx-auto mb-4" style={{ maxWidth: "520px" }}>
            Complete the career assessment to receive personalized, AI-powered career recommendations matched to your strengths and interests.
          </p>
          <div className="d-flex justify-content-center gap-3">
            <Link to="/assessment" className="btn btn-primary px-4 py-2 fw-semibold">
              Take Career Assessment →
            </Link>
            <Link to="/profile" className="btn btn-outline-secondary px-4 py-2">
              Update Profile First
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* ========================================================= */}
          {/* A. TOP CAREER RECOMMENDATION (#1 PRIMARY FEATURE)         */}
          {/* ========================================================= */}
          {topRec && (
            <div className="card shadow-sm border-0 rounded-4 overflow-hidden mb-4 bg-white border-start border-primary border-5">
              {/* Career Pathway Banner Image */}
              <div className="position-relative" style={{ height: "210px", overflow: "hidden" }}>
                <img
                  src={getCareerImage(topRec.id || topRec.title)}
                  alt={topRec.title}
                  onError={handleCareerImageError}
                  className="w-100 h-100 career-img-cover"
                />
                <div
                  className="position-absolute inset-0 top-0 start-0 end-0 bottom-0 d-flex align-items-end p-4"
                  style={{
                    background: "linear-gradient(to top, rgba(15, 23, 42, 0.88) 0%, rgba(15, 23, 42, 0.25) 60%, rgba(15, 23, 42, 0.05) 100%)",
                  }}
                >
                  <div className="d-flex justify-content-between align-items-end w-100 flex-wrap gap-3">
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                        <span className="badge bg-primary text-white px-3 py-1 rounded-pill small fw-bold">
                          🏆 TOP RECOMMENDATION #1
                        </span>
                        <span className="badge bg-white text-dark px-2 py-1 small fw-semibold">
                          {topRec.category}
                        </span>
                      </div>
                      <h2 className="h3 fw-bold text-white mb-0">{topRec.title}</h2>
                    </div>

                    <div
                      className="px-3 py-2 rounded-3 text-center"
                      style={{ backgroundColor: "rgba(255, 255, 255, 0.95)" }}
                    >
                      <div className="h3 fw-bold text-primary mb-0">
                        {topRec.suitability_score || topRec.match_percentage || 85}%
                      </div>
                      <span className="text-muted fw-semibold d-block" style={{ fontSize: "11px" }}>
                        Match Score
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 p-md-5">

              {/* B. Why This Career? */}
              <div className="p-3 rounded-3 bg-light border mb-3">
                <span className="text-muted small fw-bold text-uppercase d-block mb-1" style={{ fontSize: "11px" }}>
                  💡 Why This Career Matches You:
                </span>
                <p className="text-dark small mb-0" style={{ lineHeight: "1.6" }}>
                  {topRec.why_recommended}
                </p>
              </div>

              {/* Key Validated Strengths */}
              {topRec.relevant_strengths && topRec.relevant_strengths.length > 0 && (
                <div className="mb-3">
                  <span className="text-muted small fw-bold text-uppercase d-block mb-2" style={{ fontSize: "11px" }}>
                    Your Key Strengths For This Career:
                  </span>
                  <div className="d-flex flex-wrap gap-2">
                    {topRec.relevant_strengths.map((str, idx) => (
                      <span key={idx} className="badge bg-success-subtle text-success border border-success-subtle px-3 py-1 rounded-pill small">
                        ✓ {str}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* C. Skills to Develop & Required Skills Grid */}
              <div className="row g-3 mb-4">
                {/* Required Skills */}
                <div className="col-12 col-md-6">
                  <div className="p-3 bg-light rounded-3 h-100 border">
                    <span className="text-muted small fw-bold text-uppercase d-block mb-2" style={{ fontSize: "11px" }}>
                      🛠️ Required Competencies:
                    </span>
                    <div className="d-flex flex-wrap gap-1">
                      {topRec.core_skills?.slice(0, 5).map((s, idx) => (
                        <span key={idx} className="badge bg-white text-dark border px-2 py-1 small">
                          {s.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Skills to Develop */}
                <div className="col-12 col-md-6">
                  <div className="p-3 bg-light rounded-3 h-100 border">
                    <span className="text-muted small fw-bold text-uppercase d-block mb-2" style={{ fontSize: "11px" }}>
                      ⚡ Priority Skills to Develop:
                    </span>
                    <div className="d-flex flex-wrap gap-1">
                      {topRec.areas_for_improvement && topRec.areas_for_improvement.length > 0 ? (
                        topRec.areas_for_improvement.slice(0, 3).map((imp, idx) => (
                          <span key={idx} className="badge bg-warning-subtle text-dark border border-warning-subtle px-2 py-1 small">
                            {imp}
                          </span>
                        ))
                      ) : (
                        <span className="text-muted small">Targeted hands-on project practice</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Step */}
              {topRec.next_educational_step && (
                <div className="p-3 rounded-3 bg-primary-subtle text-dark border border-primary-subtle mb-4">
                  <span className="text-primary small fw-bold text-uppercase d-block mb-1" style={{ fontSize: "11px" }}>
                    🚀 Recommended Action Step:
                  </span>
                  <span className="small text-dark fw-medium">
                    {topRec.next_educational_step}
                  </span>
                </div>
              )}

              {/* D. Clear Navigation Actions */}
              <div className="d-flex flex-wrap gap-2 pt-3 border-top">
                <Link
                  to={`/career-roadmap?career_id=${topRec.id}`}
                  className="btn btn-primary px-4 py-2 fw-semibold shadow-sm d-inline-flex align-items-center gap-1"
                >
                  <span>View Career Roadmap</span>
                  <span>→</span>
                </Link>

                <Link
                  to={`/skill-gap?career_id=${topRec.id}`}
                  className="btn btn-outline-primary px-4 py-2 fw-medium"
                >
                  View Skill Gap Analysis
                </Link>

                <Link
                  to="/compare"
                  className="btn btn-outline-secondary px-3 py-2 fw-medium"
                >
                  Compare Pathways
                </Link>

                <button
                  onClick={() => handleAddGoal(topRec)}
                  disabled={isAddingGoal}
                  className="btn btn-light px-3 py-2 text-dark border ms-sm-auto"
                >
                  📌 Add to Goals
                </button>
              </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECONDARY RECOMMENDATIONS (#2 AND #3)                     */}
          {/* ========================================================= */}
          {secondaryRecs.length > 0 && (
            <div className="mb-4">
              <h3 className="h5 fw-bold text-dark mb-3">
                Other Top Recommended Pathways
              </h3>

              <div className="row g-3">
                {secondaryRecs.map((career) => (
                  <div key={career.id} className="col-12 col-lg-6">
                    <div className="card shadow-sm border-0 rounded-4 overflow-hidden h-100 bg-white career-visual-card d-flex flex-column">
                      <div className="position-relative overflow-hidden" style={{ height: "155px" }}>
                        <img
                          src={getCareerImage(career.id || career.title)}
                          alt={career.title}
                          onError={handleCareerImageError}
                          className="w-100 h-100 career-img-cover"
                          loading="lazy"
                        />
                        <span
                          className="position-absolute top-0 start-0 m-2 badge bg-primary text-white px-2 py-1 small fw-semibold"
                        >
                          MATCH #{career.rank}
                        </span>
                        <span
                          className="position-absolute top-0 end-0 m-2 badge bg-white text-primary fw-bold px-2 py-1 shadow-sm"
                        >
                          {career.suitability_score || career.match_percentage || 75}% Match
                        </span>
                      </div>
                      <div className="p-4 d-flex flex-column flex-grow-1">
                        <div className="mb-2">
                          <span className="badge bg-light text-secondary border small mb-1">
                            {career.category}
                          </span>
                          <h4 className="h6 fw-bold text-dark mb-0">{career.title}</h4>
                        </div>

                      {/* Short Why Recommended */}
                      <p className="text-muted small mb-3 flex-grow-1" style={{ fontSize: "13px", lineHeight: "1.5" }}>
                        {career.why_recommended?.substring(0, 150)}...
                      </p>

                      {/* Required Skills */}
                      <div className="mb-3">
                        <span className="text-muted small fw-bold text-uppercase d-block mb-1" style={{ fontSize: "10px" }}>
                          Core Skills:
                        </span>
                        <div className="d-flex flex-wrap gap-1">
                          {career.core_skills?.slice(0, 3).map((s, sIdx) => (
                            <span key={sIdx} className="badge bg-light text-secondary border small" style={{ fontSize: "11px" }}>
                              {s.name}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="d-flex gap-2 pt-2 border-top mt-auto">
                        <Link
                          to={`/career-roadmap?career_id=${career.id}`}
                          className="btn btn-outline-primary btn-sm flex-grow-1 fw-medium"
                        >
                          View Roadmap →
                        </Link>
                        <Link
                          to={`/skill-gap?career_id=${career.id}`}
                          className="btn btn-outline-secondary btn-sm"
                        >
                          Skill Gap
                        </Link>
                        <button
                          onClick={() => handleAddGoal(career)}
                          className="btn btn-light btn-sm border"
                          title="Save to Goals"
                        >
                          📌
                        </button>
                      </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* COMPARE PATHWAYS SIDE-BY-SIDE BANNER                      */}
          {/* ========================================================= */}
          <div className="card shadow-sm border-0 rounded-4 p-4 bg-light text-center mb-4">
            <h4 className="h6 fw-bold text-dark mb-1">Want to compare careers side by side?</h4>
            <p className="text-muted small mb-3">
              Review required skills, entry roles, learning resources, and career progression across different pathways.
            </p>
            <div>
              <Link to="/compare" className="btn btn-outline-primary btn-sm px-4 fw-semibold shadow-sm">
                Compare Careers Side-by-Side →
              </Link>
            </div>
          </div>
        </>
      )}

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold text-dark">Rate Your Career Recommendations</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowFeedbackModal(false)}
                ></button>
              </div>
              <div className="modal-body p-4">
                {feedbackSent ? (
                  <div className="text-center py-4 text-success">
                    <h4>✓ Thank You!</h4>
                    <p className="small text-muted">Your feedback helps improve our recommendation system.</p>
                  </div>
                ) : (
                  <form onSubmit={handleFeedbackSubmit}>
                    <div className="mb-3">
                      <label className="form-label small fw-semibold">How helpful were these recommendations?</label>
                      <select
                        className="form-select"
                        value={feedbackRating}
                        onChange={(e) => setFeedbackRating(parseInt(e.target.value, 10))}
                      >
                        <option value="5">⭐⭐⭐⭐⭐ Extremely Helpful & Accurate</option>
                        <option value="4">⭐⭐⭐⭐ Very Helpful</option>
                        <option value="3">⭐⭐⭐ Moderately Relevant</option>
                        <option value="2">⭐⭐ Needs Improvement</option>
                        <option value="1">⭐ Not Relevant</option>
                      </select>
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold">Comments or Suggestions (Optional)</label>
                      <textarea
                        className="form-control"
                        rows="3"
                        placeholder="Tell us what you liked or how we can improve..."
                        value={feedbackText}
                        onChange={(e) => setFeedbackText(e.target.value)}
                      ></textarea>
                    </div>

                    <div className="d-flex justify-content-end gap-2">
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() => setShowFeedbackModal(false)}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary btn-sm">
                        Submit Feedback
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default Recommendations;
