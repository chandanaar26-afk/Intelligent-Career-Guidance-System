import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import RadialGauge from "../components/RadialGauge";

function StudentProfile() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const studentId = localStorage.getItem("studentId");
  const rawStudent = localStorage.getItem("student");
  let studentData = null;
  try {
    if (rawStudent) studentData = JSON.parse(rawStudent);
  } catch {
    studentData = null;
  }

  const [formData, setFormData] = useState({
    phone: "",
    date_of_birth: "",
    user_category: studentData?.user_category || "school",
    education: "12th Science",
    current_occupation: "",
    experience_years: "0",
    degree_major: "",
    institution_or_company: "",
    skills: "",
    interests: "",
    academic_performance: "",
    career_preferences: "",
    certifications: "",
    preferred_work_environment: "Hybrid / Collaborative",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (!token || !studentId) {
      navigate("/student-login");
      return;
    }

    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`http://127.0.0.1:5000/api/students/${studentId}/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();

        if (res.ok && data.profile) {
          const p = data.profile;
          setFormData({
            phone: p.phone || "",
            date_of_birth: p.date_of_birth ? p.date_of_birth.substring(0, 10) : "",
            user_category: p.user_category || "school",
            education: p.education || "12th Science",
            current_occupation: p.current_occupation || "",
            experience_years:
              p.experience_years !== null && p.experience_years !== undefined
                ? String(p.experience_years)
                : "0",
            degree_major: p.degree_major || "",
            institution_or_company: p.institution_or_company || "",
            skills: p.skills || "",
            interests: p.interests || "",
            academic_performance:
              p.academic_performance !== null && p.academic_performance !== undefined
                ? p.academic_performance
                : "",
            career_preferences: p.career_preferences || "",
            certifications: p.certifications || "",
            preferred_work_environment: p.preferred_work_environment || "Hybrid / Collaborative",
          });
        }
      } catch (err) {
        console.error("Error fetching student profile:", err);
        setMessage({ type: "danger", text: "Could not load saved profile data from the server." });
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [studentId, token, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (formData.academic_performance !== "") {
      const perf = parseFloat(formData.academic_performance);
      if (isNaN(perf) || perf < 0 || perf > 100) {
        setMessage({
          type: "danger",
          text: "Academic performance must be a valid percentage between 0 and 100.",
        });
        return;
      }
    }

    try {
      setIsSaving(true);
      const res = await fetch(`http://127.0.0.1:5000/api/students/${studentId}/profile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          phone: formData.phone.trim(),
          date_of_birth: formData.date_of_birth || null,
          user_category: formData.user_category,
          education: formData.education,
          current_occupation: formData.current_occupation.trim(),
          experience_years: parseFloat(formData.experience_years) || 0.0,
          degree_major: formData.degree_major.trim(),
          institution_or_company: formData.institution_or_company.trim(),
          skills: formData.skills.trim(),
          interests: formData.interests.trim(),
          academic_performance:
            formData.academic_performance === "" ? null : parseFloat(formData.academic_performance),
          career_preferences: formData.career_preferences.trim(),
          certifications: formData.certifications.trim(),
          preferred_work_environment: formData.preferred_work_environment,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage({ type: "success", text: "Profile details saved successfully!" });
        if (studentData) {
          const updatedStudent = { ...studentData, user_category: formData.user_category };
          localStorage.setItem("student", JSON.stringify(updatedStudent));
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setMessage({ type: "danger", text: data.message || "Failed to update profile." });
      }
    } catch (err) {
      console.error("Profile submit error:", err);
      setMessage({
        type: "danger",
        text: "Could not save profile. Please verify Flask server is running.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const skillTags = useMemo(
    () =>
      formData.skills
        .split(/[,;]+/)
        .map((s) => s.trim())
        .filter(Boolean),
    [formData.skills]
  );

  const interestTags = useMemo(
    () =>
      formData.interests
        .split(/[,;]+/)
        .map((s) => s.trim())
        .filter(Boolean),
    [formData.interests]
  );

  const profileCompletion = useMemo(() => {
    let score = 0;
    if (formData.education) score += 20;
    if (skillTags.length > 0) score += 20;
    if (interestTags.length > 0) score += 20;
    if (formData.academic_performance !== "") score += 15;
    if (formData.current_occupation?.trim()) score += 15;
    if (formData.phone?.trim()) score += 10;
    return score;
  }, [formData, skillTags, interestTags]);

  const initials = useMemo(() => {
    const name = studentData?.full_name || "Student";
    return name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }, [studentData]);

  return (
    <DashboardLayout>
      {/* Modern Profile Hero Banner */}
      <div
        className="rounded-4 p-4 p-lg-5 mb-4 shadow-sm position-relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #3730a3 100%)",
          color: "#ffffff",
        }}
      >
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-4">
          <div className="d-flex align-items-center gap-3 gap-md-4">
            <div
              className="rounded-circle d-flex align-items-center justify-content-center fw-bold shadow"
              style={{
                width: "76px",
                height: "76px",
                background: "linear-gradient(135deg, #38bdf8, #6366f1)",
                color: "#ffffff",
                fontSize: "26px",
                flexShrink: 0,
                border: "3px solid rgba(255,255,255,0.35)",
              }}
            >
              {initials}
            </div>
            <div>
              <span
                className="badge rounded-pill px-3 py-1 mb-2 fw-semibold"
                style={{
                  backgroundColor: "rgba(56, 189, 248, 0.2)",
                  color: "#e0f2fe",
                  border: "1px solid rgba(56, 189, 248, 0.4)",
                  fontSize: "11px",
                }}
              >
                STUDENT PROFILE • {(formData.user_category || "school").replace("_", " ").toUpperCase()}
              </span>
              <h1 className="h3 fw-bold mb-1 text-white">
                {studentData?.full_name || "Student Profile"}
              </h1>
              <p className="mb-0 small" style={{ color: "#cbd5e1" }}>
                {studentData?.email || ""} {formData.institution_or_company ? `• ${formData.institution_or_company}` : ""}
              </p>
            </div>
          </div>

          <div className="d-flex align-items-center gap-3">
            <div
              className="p-3 rounded-4 d-flex align-items-center gap-3"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.18)",
              }}
            >
              <div>
                <span className="d-block small fw-semibold" style={{ color: "#e2e8f0" }}>
                  Profile Completeness
                </span>
                <small style={{ color: "#cbd5e1", fontSize: "11px" }}>
                  Improves career matches
                </small>
              </div>
              <RadialGauge
                value={profileCompletion}
                size={60}
                strokeWidth={6}
                sublabel="READY"
                color="#38bdf8"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Status Alert */}
      {message.text && (
        <div
          className={`alert alert-${message.type} py-3 px-4 mb-4 rounded-4 shadow-sm border-0 d-flex align-items-center justify-content-between`}
          role="alert"
        >
          <span>
            <strong>{message.type === "success" ? "✓" : "⚠️"}</strong> {message.text}
          </span>
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={() => setMessage({ type: "", text: "" })}
          />
        </div>
      )}

      <div className="row g-4">
        {/* Left Column: Summary Snapshot Card */}
        <div className="col-lg-4">
          <div className="card shadow-sm border-0 rounded-4 p-4 bg-white mb-4 position-sticky" style={{ top: "90px" }}>
            <h2 className="h6 fw-bold text-dark mb-3 d-flex align-items-center gap-2">
              <span>📋</span> Profile Snapshot
            </h2>

            <div className="d-flex flex-column gap-3 mb-4">
              <div className="p-3 rounded-3 bg-light border">
                <span className="text-muted small fw-semibold text-uppercase d-block" style={{ fontSize: "11px" }}>
                  Education Level
                </span>
                <strong className="text-dark small">{formData.education || "Not specified"}</strong>
                {formData.degree_major && (
                  <span className="d-block text-muted small" style={{ fontSize: "12px" }}>
                    Major: {formData.degree_major}
                  </span>
                )}
              </div>

              <div className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center">
                <div>
                  <span className="text-muted small fw-semibold text-uppercase d-block" style={{ fontSize: "11px" }}>
                    Academic Score
                  </span>
                  <strong className="text-dark h5 mb-0">
                    {formData.academic_performance !== "" ? `${formData.academic_performance}%` : "Not set"}
                  </strong>
                </div>
                <div className="text-end">
                  <span className="text-muted small fw-semibold text-uppercase d-block" style={{ fontSize: "11px" }}>
                    Experience
                  </span>
                  <strong className="text-dark h5 mb-0">{formData.experience_years || "0"} yrs</strong>
                </div>
              </div>

              {/* Visual Skill Pills */}
              <div>
                <span className="text-muted small fw-semibold text-uppercase d-block mb-2" style={{ fontSize: "11px" }}>
                  Declared Skills ({skillTags.length})
                </span>
                {skillTags.length > 0 ? (
                  <div className="d-flex flex-wrap gap-1">
                    {skillTags.map((sk, idx) => (
                      <span
                        key={idx}
                        className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1 small"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                ) : (
                  <small className="text-muted">Add skills to improve skill gap accuracy.</small>
                )}
              </div>

              {/* Visual Interest Pills */}
              <div>
                <span className="text-muted small fw-semibold text-uppercase d-block mb-2" style={{ fontSize: "11px" }}>
                  Interests ({interestTags.length})
                </span>
                {interestTags.length > 0 ? (
                  <div className="d-flex flex-wrap gap-1">
                    {interestTags.map((intr, idx) => (
                      <span
                        key={idx}
                        className="badge bg-info-subtle text-dark border border-info-subtle px-2 py-1 small"
                      >
                        {intr}
                      </span>
                    ))}
                  </div>
                ) : (
                  <small className="text-muted">Add areas of interest to personalize guidance.</small>
                )}
              </div>
            </div>

            <div className="d-grid gap-2">
              <Link to="/assessment" className="btn btn-primary btn-sm py-2 fw-semibold shadow-sm">
                📝 Take / Review Assessment →
              </Link>
              <Link to="/recommendations" className="btn btn-outline-primary btn-sm py-2 fw-medium">
                🎯 View Career Recommendations
              </Link>
              <Link to="/skill-gap" className="btn btn-outline-secondary btn-sm py-2 fw-medium">
                📊 Open Skill Gap Analysis
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column: 5 Clearly Organized Sections */}
        <div className="col-lg-8">
          {isLoading ? (
            <div className="card shadow-sm border-0 rounded-4 p-5 text-center bg-white">
              <div className="spinner-border text-primary mx-auto mb-3" role="status"></div>
              <p className="text-muted mb-0">Loading your saved profile...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="d-flex flex-column gap-4">
              {/* SECTION 1: PERSONAL INFORMATION */}
              <div className="card shadow-sm border-0 rounded-4 p-4 bg-white">
                <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                  <span className="badge bg-primary-subtle text-primary rounded-circle p-2">👤</span>
                  <div>
                    <h2 className="h6 fw-bold text-dark mb-0">1. Personal Information</h2>
                    <small className="text-muted">Basic contact details for your student profile</small>
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-dark">Full Name</label>
                    <input
                      type="text"
                      className="form-control bg-light text-dark"
                      value={studentData?.full_name || ""}
                      disabled
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-dark">Contact Phone</label>
                    <input
                      type="tel"
                      className="form-control"
                      name="phone"
                      placeholder="+91 9876543210"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-dark">Date of Birth</label>
                    <input
                      type="date"
                      className="form-control"
                      name="date_of_birth"
                      value={formData.date_of_birth}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-dark">Current Occupation / Role</label>
                    <input
                      type="text"
                      className="form-control"
                      name="current_occupation"
                      placeholder="e.g. Student, Intern, Software Developer"
                      value={formData.current_occupation}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: EDUCATIONAL BACKGROUND */}
              <div className="card shadow-sm border-0 rounded-4 p-4 bg-white">
                <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                  <span className="badge bg-success-subtle text-success rounded-circle p-2">🎓</span>
                  <div>
                    <h2 className="h6 fw-bold text-dark mb-0">2. Educational Background</h2>
                    <small className="text-muted">Academic qualifications used to tailor eligible pathways</small>
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-dark">Student / User Category</label>
                    <select
                      className="form-select"
                      name="user_category"
                      value={formData.user_category}
                      onChange={handleChange}
                    >
                      <option value="school">School Student (Class 10 or 12)</option>
                      <option value="college">College / Undergraduate Student</option>
                      <option value="graduate">Recent Graduate (Entry-level)</option>
                      <option value="professional">Working Professional</option>
                      <option value="career_changer">Career Changer / Non-Traditional</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-dark">Highest Qualification</label>
                    <select
                      className="form-select"
                      name="education"
                      value={formData.education}
                      onChange={handleChange}
                    >
                      <option value="10th">Class 10 (Secondary)</option>
                      <option value="12th Science">Class 12 - Science</option>
                      <option value="12th Commerce">Class 12 - Commerce</option>
                      <option value="12th Arts">Class 12 - Arts / Humanities</option>
                      <option value="Diploma">Polytechnic Diploma</option>
                      <option value="B.Tech Computer Science">B.Tech / BE Computer Science</option>
                      <option value="BCA / B.Sc Computing">BCA / B.Sc Computing</option>
                      <option value="B.Com / BBA">B.Com / BBA / Commerce</option>
                      <option value="Bachelor Degree (Other)">Bachelor Degree (Other)</option>
                      <option value="Master's Degree (MCA/MBA/M.Tech)">Master&apos;s Degree (MCA / MBA / M.Tech)</option>
                      <option value="Vocational / Self-Taught">Vocational / Self-Taught</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-dark">Degree Major / Stream</label>
                    <input
                      type="text"
                      className="form-control"
                      name="degree_major"
                      placeholder="e.g. Computer Science, Commerce, Biology"
                      value={formData.degree_major}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-dark">Institution / College / Company</label>
                    <input
                      type="text"
                      className="form-control"
                      name="institution_or_company"
                      placeholder="e.g. Bangalore University"
                      value={formData.institution_or_company}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-dark">Academic Score % (or CGPA × 9.5)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      className="form-control"
                      name="academic_performance"
                      placeholder="e.g. 82.5"
                      value={formData.academic_performance}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-dark">Work / Internship Experience (Years)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="40"
                      className="form-control"
                      name="experience_years"
                      placeholder="0"
                      value={formData.experience_years}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: SKILLS AND INTERESTS */}
              <div className="card shadow-sm border-0 rounded-4 p-4 bg-white">
                <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                  <span className="badge bg-info-subtle text-info rounded-circle p-2">🛠️</span>
                  <div>
                    <h2 className="h6 fw-bold text-dark mb-0">3. Skills and Interests</h2>
                    <small className="text-muted">Directly evaluated in your Skill Gap Analysis</small>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">Key Skills (Comma Separated)</label>
                  <input
                    type="text"
                    className="form-control"
                    name="skills"
                    placeholder="e.g. Python, SQL, React, Figma, Financial Analysis, Communication"
                    value={formData.skills}
                    onChange={handleChange}
                  />
                  <div className="form-text small text-muted">
                    Separate each skill with a comma. These are recognized as self-reported skills in Skill Gap Analysis.
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">Personal Interests & Domains</label>
                  <input
                    type="text"
                    className="form-control"
                    name="interests"
                    placeholder="e.g. Machine Learning, Healthcare, Cybersecurity, UI/UX Design"
                    value={formData.interests}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="form-label small fw-semibold text-dark">Certifications & Portfolio Projects</label>
                  <input
                    type="text"
                    className="form-control"
                    name="certifications"
                    placeholder="e.g. AWS Cloud Practitioner, Google UX Certificate, GitHub Projects"
                    value={formData.certifications}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* SECTION 4: CAREER PREFERENCES */}
              <div className="card shadow-sm border-0 rounded-4 p-4 bg-white">
                <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                  <span className="badge bg-warning-subtle text-dark rounded-circle p-2">🧭</span>
                  <div>
                    <h2 className="h6 fw-bold text-dark mb-0">4. Career Preferences</h2>
                    <small className="text-muted">Preferred working style and long-term career aspirations</small>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">Preferred Work Environment</label>
                  <select
                    className="form-select"
                    name="preferred_work_environment"
                    value={formData.preferred_work_environment}
                    onChange={handleChange}
                  >
                    <option value="Hybrid / Collaborative">Hybrid / Collaborative Team</option>
                    <option value="Remote / Independent">Remote / Independent Focus</option>
                    <option value="Onsite / High Interaction">Onsite / High Interpersonal Interaction</option>
                    <option value="Laboratory / Technical Workshop">Laboratory / Technical Workshop</option>
                  </select>
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold text-dark">Career Goals & Aspirations</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    name="career_preferences"
                    placeholder="Describe your desired target roles, industries, or career goals over the next 2–3 years..."
                    value={formData.career_preferences}
                    onChange={handleChange}
                  ></textarea>
                </div>

                <div className="d-flex justify-content-end gap-3 pt-3 border-top">
                  <Link to="/dashboard" className="btn btn-outline-secondary px-4 fw-medium">
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    className="btn btn-primary px-5 fw-semibold shadow-sm"
                    disabled={isSaving}
                  >
                    {isSaving ? "Saving..." : "Save Profile Changes"}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default StudentProfile;
