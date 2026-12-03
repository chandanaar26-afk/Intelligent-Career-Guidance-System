import { useState, useEffect, useCallback, useMemo } from "react";
import AdminLayout from "./AdminLayout";

// Friendly display mapping for pathways
const PATHWAY_DISPLAY_NAMES = {
  "college": "College Degree Tracks",
  "school": "Higher Secondary (School)",
  "12th": "Class 12 Higher Secondary",
  "12th_science": "Class 12 Science Stream",
  "diploma": "Polytechnic Engineering Diplomas",
  "10th": "Class 10 Vocational Trades",
  "graduate": "Post-Graduate Programs",
  "career_changer": "Career Transition Programs",
  "puc-science": "PUC (Science Stream)",
  "puc-commerce": "PUC (Commerce Stream)",
  "cs-software-engineering": "Software Engineering & CS",
  "data-science-ai": "Data Science & AI",
  "healthcare-allied-sciences": "Healthcare & Allied Sciences",
  "digital-design-uiux": "Digital Design & UI/UX"
};

// Distinct colors for chart slices
const PIE_COLORS = [
  "#2563eb", // blue
  "#7c3aed", // purple
  "#0ea5e9", // sky
  "#10b981", // emerald
  "#f59e0b", // amber
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#64748b"  // slate
];

// Reusable Pure SVG Pie / Doughnut Chart Component
function PieChartCard({ title, subtitle, data, centerLabel, centerSub }) {
  // data format: [{ label, count, color }]
  const total = data.reduce((acc, d) => acc + (d.count || 0), 0);

  const size = 160;
  const strokeWidth = 26;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let accumulatedPercent = 0;

  return (
    <div className="card shadow-sm border-0 rounded-4 p-4 bg-white h-100">
      <div className="mb-2">
        <h3 className="h6 fw-bold text-dark mb-1">{title}</h3>
        {subtitle && <p className="text-muted small mb-0" style={{ fontSize: "12px" }}>{subtitle}</p>}
      </div>

      {total === 0 ? (
        <div className="p-4 text-center text-muted bg-light rounded-3 small my-auto">
          No records logged in database.
        </div>
      ) : (
        <div className="row align-items-center g-3 my-auto pt-2">
          {/* SVG Doughnut */}
          <div className="col-12 col-sm-5 text-center">
            <div className="position-relative d-inline-block" style={{ width: size, height: size }}>
              <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                {/* Background base circle */}
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke="#f1f5f9"
                  strokeWidth={strokeWidth}
                  fill="transparent"
                />
                {/* Slices */}
                {data.map((slice, idx) => {
                  if (slice.count <= 0) return null;
                  const fraction = slice.count / total;
                  const strokeDasharray = `${fraction * circumference} ${circumference}`;
                  const strokeDashoffset = -accumulatedPercent * circumference;
                  accumulatedPercent += fraction;

                  return (
                    <circle
                      key={idx}
                      cx={size / 2}
                      cy={size / 2}
                      r={radius}
                      stroke={slice.color}
                      strokeWidth={strokeWidth}
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                      fill="transparent"
                      transform={`rotate(-90 ${size / 2} ${size / 2})`}
                      style={{ transition: "stroke-dasharray 0.5s ease" }}
                    />
                  );
                })}
              </svg>

              {/* Center counter */}
              <div
                className="position-absolute top-50 start-50 translate-middle text-center"
                style={{ pointerEvents: "none" }}
              >
                <strong className="d-block text-dark fw-bold" style={{ fontSize: "18px", lineHeight: 1.1 }}>
                  {centerLabel !== undefined ? centerLabel : total}
                </strong>
                <small className="text-muted" style={{ fontSize: "10px" }}>
                  {centerSub || "Total"}
                </small>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="col-12 col-sm-7">
            <div className="d-flex flex-column gap-2">
              {data.map((slice, idx) => {
                const pct = total > 0 ? ((slice.count / total) * 100).toFixed(1) : "0.0";
                return (
                  <div key={idx} className="d-flex justify-content-between align-items-center small">
                    <div className="d-flex align-items-center gap-2 text-truncate" style={{ maxWidth: "70%" }}>
                      <span
                        className="rounded-circle d-inline-block"
                        style={{ width: "10px", height: "10px", backgroundColor: slice.color, flexShrink: 0 }}
                      ></span>
                      <span className="text-dark text-truncate" title={slice.label} style={{ fontSize: "12px" }}>
                        {slice.label}
                      </span>
                    </div>
                    <div className="text-end font-monospace" style={{ fontSize: "11px" }}>
                      <strong className="text-dark me-1">{slice.count}</strong>
                      <span className="text-muted">({pct}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminDashboard() {
  const token = localStorage.getItem("token");

  // Analytics data state
  const [overviewStats, setOverviewStats] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Date-based student search state
  const [searchDate, setSearchDate] = useState("");
  const [isSearchingStudents, setIsSearchingStudents] = useState(false);
  const [dateSearchResults, setDateSearchResults] = useState(null);
  const [dateSearchError, setDateSearchError] = useState("");

  // 1. Fetch Overview & Analytics for Pie Charts
  const fetchDashboardData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const [overviewRes, analyticsRes] = await Promise.all([
        fetch("http://127.0.0.1:5000/api/admin/overview", {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch("http://127.0.0.1:5000/api/admin/analytics?range=30d", {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      const overviewJson = await overviewRes.json();
      const analyticsJson = await analyticsRes.json();

      if (overviewRes.ok) setOverviewStats(overviewJson.stats);
      if (analyticsRes.ok) setAnalyticsData(analyticsJson);
    } catch (err) {
      console.error("Dashboard data fetch error:", err);
      setError("Failed to connect to backend server. Please verify Flask is running.");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // 2. Fetch Students by Registration Date
  const handleFetchStudentsByDate = async (e) => {
    if (e) e.preventDefault();
    if (!searchDate) {
      setDateSearchError("Please select a date from the calendar first.");
      return;
    }

    try {
      setIsSearchingStudents(true);
      setDateSearchError("");

      const res = await fetch(
        `http://127.0.0.1:5000/api/admin/students/by-date?date=${encodeURIComponent(searchDate)}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      const data = await res.json();

      if (res.ok) {
        setDateSearchResults(data);
      } else {
        setDateSearchError(data.message || "Failed to fetch students for this date.");
      }
    } catch (err) {
      console.error("Date search error:", err);
      setDateSearchError("Network error while querying student registrations.");
    } finally {
      setIsSearchingStudents(false);
    }
  };

  const handleClearDateFilter = () => {
    setSearchDate("");
    setDateSearchResults(null);
    setDateSearchError("");
  };

  // -------------------------------------------------------------
  // PIE CHART DATA EXTRACTION (Real MySQL Data)
  // -------------------------------------------------------------
  const studentStats = analyticsData?.student_stats || {};
  const assessmentStats = analyticsData?.assessment_stats || {};
  const categoryDistribution = analyticsData?.category_distribution || overviewStats?.category_counts || [];
  const topPathways = analyticsData?.career_analytics?.top_pathways || [];

  const totalRegistered = studentStats.total_registered ?? overviewStats?.total_users ?? 0;
  const activeStudents = studentStats.active_students ?? totalRegistered;
  const inactiveStudents = studentStats.inactive_students ?? 0;
  const completedAssessments = studentStats.completed_assessments_all_time ?? 0;
  const pendingAssessments = studentStats.pending_assessments ?? Math.max(0, totalRegistered - completedAssessments);

  // Chart A: Student Registration Statistics (Active vs Inactive)
  const registrationChartData = useMemo(() => {
    return [
      { label: "Active Students", count: activeStudents, color: "#22c55e" },
      { label: "Inactive Students", count: inactiveStudents, color: "#94a3b8" }
    ];
  }, [activeStudents, inactiveStudents]);

  // Chart B: Career Recommendation Distribution
  const careerDistributionChartData = useMemo(() => {
    return topPathways.map((item, idx) => ({
      label: PATHWAY_DISPLAY_NAMES[item.pathway] || item.pathway?.replace("_", " "),
      count: item.count,
      color: PIE_COLORS[idx % PIE_COLORS.length]
    }));
  }, [topPathways]);

  // Chart C: Assessment Completion Statistics
  const assessmentChartData = useMemo(() => {
    return [
      { label: "Completed Assessments", count: completedAssessments, color: "#2563eb" },
      { label: "Pending Assessments", count: pendingAssessments, color: "#f59e0b" }
    ];
  }, [completedAssessments, pendingAssessments]);

  // Chart D: Student Education Category Distribution
  const educationCategoryChartData = useMemo(() => {
    return categoryDistribution.map((cat, idx) => ({
      label: cat.user_category ? cat.user_category.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "General",
      count: cat.count,
      color: PIE_COLORS[(idx + 2) % PIE_COLORS.length]
    }));
  }, [categoryDistribution]);

  return (
    <AdminLayout
      title="System Overview & Visual Analytics"
      subtitle="Interactive pie chart analytics and date-filtered student registration records"
      badge="Admin Analytics Console"
    >
      {error && (
        <div className="alert alert-danger py-2 mb-4 rounded-3 shadow-sm border-0" role="alert">
          ⚠️ {error}
        </div>
      )}

      {isLoading ? (
        <div className="card shadow-sm border-0 rounded-4 p-5 text-center bg-white my-4">
          <div className="spinner-border text-primary mx-auto mb-3" role="status" style={{ width: "3rem", height: "3rem" }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <h4 className="h5 fw-bold text-dark mb-1">Loading Analytics & Database Records</h4>
          <p className="text-muted small mb-0">Querying registered candidates, assessment logs, and pathway metrics...</p>
        </div>
      ) : (
        <>
          {/* ========================================================= */}
          {/* TOP SUMMARY STATS BAR                                     */}
          {/* ========================================================= */}
          <div className="row g-3 mb-4">
            <div className="col-6 col-lg-3">
              <div className="card shadow-sm border-0 rounded-4 p-3 bg-white h-100 border-start border-primary border-4">
                <span className="text-muted small fw-bold text-uppercase d-block mb-1" style={{ fontSize: "11px" }}>
                  Registered Students
                </span>
                <div className="h3 fw-bold text-dark mb-0">{totalRegistered}</div>
                <small className="text-muted" style={{ fontSize: "11px" }}>Total accounts in MySQL</small>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="card shadow-sm border-0 rounded-4 p-3 bg-white h-100 border-start border-success border-4">
                <span className="text-muted small fw-bold text-uppercase d-block mb-1" style={{ fontSize: "11px" }}>
                  Active Students
                </span>
                <div className="h3 fw-bold text-success mb-0">{activeStudents}</div>
                <small className="text-muted" style={{ fontSize: "11px" }}>Verified active status</small>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="card shadow-sm border-0 rounded-4 p-3 bg-white h-100 border-start border-info border-4">
                <span className="text-muted small fw-bold text-uppercase d-block mb-1" style={{ fontSize: "11px" }}>
                  Assessments Completed
                </span>
                <div className="h3 fw-bold text-info mb-0">{completedAssessments}</div>
                <small className="text-muted" style={{ fontSize: "11px" }}>Evaluated candidates</small>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="card shadow-sm border-0 rounded-4 p-3 bg-white h-100 border-start border-warning border-4">
                <span className="text-muted small fw-bold text-uppercase d-block mb-1" style={{ fontSize: "11px" }}>
                  Active Model
                </span>
                <div className="h6 fw-bold text-dark text-truncate mb-0 mt-1">Random Forest</div>
                <small className="text-muted" style={{ fontSize: "11px" }}>97.5% Benchmark Accuracy</small>
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* SECTION 1: PIE CHART ANALYTICS (2x2 GRID)                 */}
          {/* ========================================================= */}
          <div className="mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-1 rounded-pill small fw-semibold">
                  VISUAL ANALYTICS
                </span>
                <h2 className="h5 fw-bold text-dark mt-1 mb-0">System Distribution & Statistics</h2>
              </div>
              <span className="text-muted small">Real MySQL database records</span>
            </div>

            <div className="row g-4">
              {/* Pie Chart A: Student Registration Statistics */}
              <div className="col-12 col-lg-6">
                <PieChartCard
                  title="A. Student Registration Statistics"
                  subtitle="Active vs inactive student accounts currently registered in the system"
                  data={registrationChartData}
                  centerLabel={totalRegistered}
                  centerSub="Students"
                />
              </div>

              {/* Pie Chart B: Career Recommendation Distribution */}
              <div className="col-12 col-lg-6">
                <PieChartCard
                  title="B. Career Recommendation Distribution"
                  subtitle="Proportion of students mapped across recommended educational and career pathways"
                  data={careerDistributionChartData}
                  centerLabel={careerDistributionChartData.reduce((a, b) => a + b.count, 0)}
                  centerSub="Evaluations"
                />
              </div>

              {/* Pie Chart C: Assessment Statistics */}
              <div className="col-12 col-lg-6">
                <PieChartCard
                  title="C. Assessment Completion Statistics"
                  subtitle="Students who have completed adaptive assessments vs candidates pending evaluation"
                  data={assessmentChartData}
                  centerLabel={totalRegistered}
                  centerSub="Total"
                />
              </div>

              {/* Pie Chart D: Student Education Category */}
              <div className="col-12 col-lg-6">
                <PieChartCard
                  title="D. Student Education Category Distribution"
                  subtitle="Breakdown of registered candidates across school, college, graduate, and professional tiers"
                  data={educationCategoryChartData}
                  centerLabel={categoryDistribution.reduce((a, b) => a + b.count, 0)}
                  centerSub="Students"
                />
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* SECTION 2: DATE PICKER FOR STUDENT REGISTRATION           */}
          {/* ========================================================= */}
          <div className="card shadow-sm border-0 rounded-4 p-4 mb-4 bg-white border-start border-primary border-5">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <div>
                <span className="badge bg-primary px-3 py-1 rounded-pill small fw-semibold">
                  STUDENT REGISTRATION FILTER
                </span>
                <h3 className="h5 fw-bold text-dark mt-1 mb-0">Student Registrations by Date</h3>
              </div>
              <span className="text-muted small">
                Select a calendar date to fetch candidates registered on that specific day
              </span>
            </div>

            {/* Date Picker Form */}
            <form onSubmit={handleFetchStudentsByDate} className="p-3 bg-light rounded-4 border mb-4">
              <div className="row g-3 align-items-end">
                <div className="col-12 col-md-4">
                  <label htmlFor="reg-date-input" className="form-label small fw-bold text-dark mb-1">
                    Select Registration Date:
                  </label>
                  <input
                    id="reg-date-input"
                    type="date"
                    className="form-control form-control-sm bg-white"
                    value={searchDate}
                    onChange={(e) => setSearchDate(e.target.value)}
                    max={new Date().toISOString().split("T")[0]}
                  />
                </div>

                <div className="col-12 col-md-4 d-flex gap-2">
                  <button
                    type="submit"
                    disabled={isSearchingStudents || !searchDate}
                    className="btn btn-primary btn-sm px-3 fw-semibold d-inline-flex align-items-center gap-1 shadow-sm"
                  >
                    {isSearchingStudents ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                        Fetching...
                      </>
                    ) : (
                      <>
                        <span>🔍 Search / Fetch Students</span>
                      </>
                    )}
                  </button>

                  {dateSearchResults && (
                    <button
                      type="button"
                      onClick={handleClearDateFilter}
                      className="btn btn-outline-secondary btn-sm px-3"
                    >
                      Clear Filter
                    </button>
                  )}
                </div>

                {/* Quick Pick Date Buttons */}
                <div className="col-12 col-md-4 text-md-end">
                  <span className="text-muted small me-2" style={{ fontSize: "11px" }}>Quick Dates:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchDate("2026-11-25");
                    }}
                    className="btn btn-light btn-sm text-primary border me-1"
                    style={{ fontSize: "11px" }}
                  >
                    2026-11-25
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchDate("2026-11-14");
                    }}
                    className="btn btn-light btn-sm text-primary border me-1"
                    style={{ fontSize: "11px" }}
                  >
                    2026-11-14
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchDate("2026-10-27");
                    }}
                    className="btn btn-light btn-sm text-primary border"
                    style={{ fontSize: "11px" }}
                  >
                    2026-10-27
                  </button>
                </div>
              </div>

              {dateSearchError && (
                <div className="text-danger small mt-2">
                  ⚠️ {dateSearchError}
                </div>
              )}
            </form>

            {/* Results Display */}
            {dateSearchResults && dateSearchResults.has_searched ? (
              <div>
                <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                  <span className="badge bg-primary px-3 py-1 fs-6">
                    Total Registered on {dateSearchResults.date}: {dateSearchResults.total_students} student(s)
                  </span>
                  <button
                    onClick={handleClearDateFilter}
                    className="btn btn-link btn-sm text-decoration-none text-muted"
                  >
                    ✕ Close results
                  </button>
                </div>

                {dateSearchResults.students && dateSearchResults.students.length > 0 ? (
                  <div className="table-responsive rounded-3 border">
                    <table className="table table-hover mb-0 align-middle small">
                      <thead className="table-light">
                        <tr>
                          <th>Student ID</th>
                          <th>Student Name</th>
                          <th>Email Address</th>
                          <th>Registration Date & Time</th>
                          <th>Education Category</th>
                          <th>Account Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dateSearchResults.students.map((st) => (
                          <tr key={st.student_id}>
                            <td className="font-monospace text-muted fw-bold">#{st.student_id}</td>
                            <td>
                              <strong className="text-dark">{st.full_name}</strong>
                              {st.role === "admin" && (
                                <span className="badge bg-warning-subtle text-dark border ms-1" style={{ fontSize: "10px" }}>
                                  Admin
                                </span>
                              )}
                            </td>
                            <td className="text-muted">{st.email}</td>
                            <td className="font-monospace text-muted" style={{ fontSize: "11px" }}>
                              {st.created_at}
                            </td>
                            <td>
                              <span className="badge bg-light text-secondary border text-capitalize">
                                {st.user_category?.replace("_", " ") || "General"}
                              </span>
                            </td>
                            <td>
                              <span className={`badge ${st.status === "active" ? "bg-success-subtle text-success" : "bg-secondary"}`}>
                                {st.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-4 text-center bg-light rounded-3 text-muted">
                    <div className="fs-3 mb-1">📅</div>
                    <strong className="text-dark d-block">No students registered on {dateSearchResults.date}</strong>
                    <span className="small">There are no registration records logged in MySQL for this selected date.</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 text-center bg-light rounded-3 text-muted">
                <div className="fs-3 mb-1">🗓️</div>
                <strong className="text-dark d-block">Retrieve Students by Registration Date</strong>
                <span className="small">Select any date from the calendar above and click &quot;Search / Fetch Students&quot; to view registered candidates.</span>
              </div>
            )}
          </div>
        </>
      )}
    </AdminLayout>
  );
}

export default AdminDashboard;
