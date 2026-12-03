import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";

const CATEGORY_META = {
  background: { icon: "🎓", label: "Background & Profile" },
  aptitude: { icon: "🧠", label: "Cognitive Aptitude" },
  interests: { icon: "💡", label: "Domain Interests" },
  work_preferences: { icon: "⚙️", label: "Work Style & Environment" },
  aspirations: { icon: "🎯", label: "Aspirations & Goals" },
};

function Assessment() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const studentId = localStorage.getItem("studentId");
  const rawStudent = localStorage.getItem("student");

  let initialCategory = "school";
  try {
    if (rawStudent) {
      const parsed = JSON.parse(rawStudent);
      if (parsed.user_category) initialCategory = parsed.user_category;
    }
  } catch {
    // fallback
  }

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [questions, setQuestions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isPreloaded, setIsPreloaded] = useState(false);

  // Fetch assessment questions from backend API
  useEffect(() => {
    if (!token || !studentId) {
      navigate("/student-login");
      return;
    }

    const loadQuestionsAndPreviousAnswers = async () => {
      try {
        setIsLoading(true);

        // 1. Fetch questions bank for selected category
        const qRes = await fetch(
          `http://127.0.0.1:5000/api/assessment/questions?category=${selectedCategory}`
        );
        const qData = await qRes.json();

        if (qRes.ok && qData.questions && qData.questions.length > 0) {
          setQuestions(qData.questions);
          setCategories(qData.categories || []);
        }

        // 2. Fetch previously saved answers if any
        const aRes = await fetch(
          `http://127.0.0.1:5000/api/assessments/${studentId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const aData = await aRes.json();

        if (aRes.ok && aData.assessment && aData.assessment.answers) {
          setAnswers(aData.assessment.answers);
          setIsPreloaded(true);
        }
      } catch (err) {
        console.error("Error loading assessment data:", err);
        setErrorMessage(
          "Could not connect to the backend server. Please verify Flask is running."
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadQuestionsAndPreviousAnswers();
  }, [studentId, token, selectedCategory, navigate]);

  const currentQuestion = questions[currentStep];

  // Visited question ids (used to distinguish "skipped" from "not yet visited")
  const [visited, setVisited] = useState(() => new Set());
  const [showSubmitReview, setShowSubmitReview] = useState(false);

  const isQuestionAnswered = (q) =>
    !!q && answers[q.id] !== undefined && answers[q.id] !== null && answers[q.id] !== "";

  // Reset visited tracking whenever the question set changes
  useEffect(() => {
    setVisited(new Set());
    setShowSubmitReview(false);
  }, [questions]);

  // Mark the current question as visited when it is displayed
  useEffect(() => {
    if (!currentQuestion) return;
    setVisited((prev) => {
      if (prev.has(currentQuestion.id)) return prev;
      const next = new Set(prev);
      next.add(currentQuestion.id);
      return next;
    });
  }, [currentQuestion]);

  // Skipped = the student navigated away from it without answering.
  // The red status persists (even when revisiting) until an answer is selected.
  const [leftUnanswered, setLeftUnanswered] = useState(() => new Set());
  const isSkippedQ = (q) => !!q && leftUnanswered.has(q.id) && !isQuestionAnswered(q);

  useEffect(() => {
    setLeftUnanswered(new Set());
  }, [questions]);

  const skippedIndexes = questions
    .map((q, idx) => ({ q, idx }))
    .filter(({ q }) => isSkippedQ(q))
    .map(({ idx }) => idx);
  const unansweredIndexes = questions
    .map((q, idx) => ({ q, idx }))
    .filter(({ q }) => !isQuestionAnswered(q))
    .map(({ idx }) => idx);

  const goToStep = (idx) => {
    if (currentQuestion && idx !== currentStep && !isQuestionAnswered(currentQuestion)) {
      setLeftUnanswered((prev) => new Set(prev).add(currentQuestion.id));
    }
    setCurrentStep(idx);
    setErrorMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Explicitly skip the current question (it stays unanswered and is marked red)
  const handleSkip = () => {
    if (currentStep < questions.length - 1) {
      goToStep(currentStep + 1);
    }
  };

  const handleSelectOption = (questionId, value) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
    setErrorMessage("");
  };

  const handleNext = () => {
    if (!currentQuestion) return;

    const currentAnswer = answers[currentQuestion.id];
    if (
      currentAnswer === undefined ||
      currentAnswer === null ||
      currentAnswer === ""
    ) {
      setErrorMessage(
        "Please select an option before proceeding to the next question."
      );
      return;
    }

    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
      setErrorMessage("");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      goToStep(currentStep - 1);
    }
  };

  const handleSubmit = async (confirmed = false) => {
    if (!currentQuestion) return;

    // Before final submission, clearly show unanswered questions.
    // Submission with unanswered questions remains allowed (existing behaviour),
    // but only after the student explicitly confirms. Unanswered questions are
    // NOT sent as answers.
    if (unansweredIndexes.length > 0 && confirmed !== true) {
      setShowSubmitReview(true);
      return;
    }
    setShowSubmitReview(false);

    try {
      setIsSubmitting(true);
      setErrorMessage("");

      const payload = {
        student_id: parseInt(studentId, 10),
        pathway: selectedCategory,
        user_category: selectedCategory,
        // Only genuinely answered questions are submitted
        answers: Object.fromEntries(
          Object.entries(answers).filter(([, v]) => v !== undefined && v !== null && v !== "")
        ),
      };

      const res = await fetch("http://127.0.0.1:5000/api/assessments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        navigate("/recommendations");
      } else {
        setErrorMessage(
          data.message || "Failed to submit assessment. Please try again."
        );
      }
    } catch (err) {
      console.error("Submission error:", err);
      setErrorMessage(
        "Failed to connect to the server while submitting your assessment."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const answeredCount = Object.keys(answers).filter(
    (k) => answers[k] !== undefined && answers[k] !== null && answers[k] !== ""
  ).length;

  const progressPercentage =
    questions.length > 0
      ? Math.round((answeredCount / questions.length) * 100)
      : 0;

  const currentCategoryInfo = categories.find(
    (c) => c.id === currentQuestion?.category_id
  );

  // Jump to first question of a category
  const handleJumpToCategory = (catId) => {
    const firstIdx = questions.findIndex((q) => q.category_id === catId);
    if (firstIdx !== -1) {
      setCurrentStep(firstIdx);
      setErrorMessage("");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <DashboardLayout>
      <div>
        {/* Clean, Compact Assessment Introduction */}
        <div className="card shadow-sm border-0 rounded-4 p-4 mb-4 bg-white border-start border-primary border-4">
          <div className="row align-items-center g-3">
            <div className="col-lg-8">
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-1 rounded-pill small mb-2 fw-semibold">
                🧭 CAREER ASSESSMENT
              </span>
              <h1 className="h3 fw-bold text-dark mb-1">
                Discover Your Best Career Pathways
              </h1>
              <p className="text-muted mb-0 small" style={{ lineHeight: "1.6", maxWidth: "640px" }}>
                Answer {questions.length || 25} short questions about your strengths, interests, and preferences to receive AI-powered career recommendations. You can skip a question and return to it anytime.
              </p>
            </div>

            <div className="col-lg-4 text-lg-end">
              <label htmlFor="assessment-group-select" className="small text-muted fw-semibold d-block mb-1">
                Your Current Stage:
              </label>
              <select
                id="assessment-group-select"
                className="form-select form-select-sm bg-light text-dark fw-semibold border rounded-3 d-inline-block"
                style={{ width: "auto", minWidth: "220px" }}
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setCurrentStep(0);
                }}
              >
                <option value="school">School Student (10th / 12th)</option>
                <option value="college">College / Undergraduate</option>
                <option value="graduate">Recent Graduate</option>
                <option value="professional">Working Professional</option>
                <option value="career_changer">Career Changer / Adult</option>
              </select>
            </div>
          </div>
        </div>

        {/* Status Alerts */}
        {isPreloaded && (
          <div className="alert alert-info py-2 px-3 small mb-4 d-flex align-items-center justify-content-between border-0 shadow-sm rounded-3 bg-info bg-opacity-10 text-dark">
            <div className="d-flex align-items-center gap-2">
              <span className="fs-5">ℹ️</span>
              <span>
                Preloaded with your previously saved responses. You can review,
                refine, or update any answer.
              </span>
            </div>
            <span className="badge bg-info text-dark">Saved Draft Active</span>
          </div>
        )}

        {errorMessage && (
          <div
            className="alert alert-danger py-2 px-3 small mb-4 shadow-sm border-0 rounded-3 d-flex align-items-center gap-2"
            role="alert"
          >
            <span className="fs-5">⚠️</span>
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Main Dual-Pane Grid */}
        <div className="row g-4">
          {/* Left Column: Progress Tracker & Section Navigator */}
          <div className="col-lg-4 col-xl-4">
            <div
              className="card shadow-sm border-0 rounded-4 p-4 bg-white mb-4 position-sticky"
              style={{ top: "90px" }}
            >
              {/* Overall Progress Header */}
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="small text-muted fw-bold text-uppercase">
                  Overall Completion
                </span>
                <span className="badge bg-primary px-2 py-1 small fw-bold">
                  {progressPercentage}%
                </span>
              </div>

              <div className="progress mb-3" style={{ height: "8px" }}>
                <div
                  className="progress-bar bg-primary progress-bar-striped progress-bar-animated"
                  role="progressbar"
                  style={{ width: `${progressPercentage}%` }}
                  aria-valuenow={progressPercentage}
                  aria-valuemin="0"
                  aria-valuemax="100"
                ></div>
              </div>

              <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
                <small className="text-muted">
                  Questions Answered:{" "}
                  <strong className="text-dark">
                    {answeredCount} / {questions.length}
                  </strong>
                </small>
                <small className="text-muted">
                  Remaining:{" "}
                  <strong className="text-dark">
                    {Math.max(0, questions.length - answeredCount)}
                  </strong>
                </small>
              </div>

              {skippedIndexes.length > 0 && (
                <div className="assessment-skipped-banner p-2 px-3 mb-4 small d-flex align-items-center justify-content-between" role="status" aria-live="polite">
                  <span>
                    <strong>⚠ {skippedIndexes.length} skipped</strong> question{skippedIndexes.length > 1 ? "s" : ""} marked in red
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger py-0 px-2"
                    onClick={() => goToStep(skippedIndexes[0])}
                  >
                    Review
                  </button>
                </div>
              )}

              {/* Question Navigation Matrix */}
              <div>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small text-muted fw-bold text-uppercase">
                    Questions ({questions.length})
                  </span>
                  <small className="text-muted" style={{ fontSize: "11px" }}>
                    Click any number to jump
                  </small>
                </div>

                <div className="assessment-nav-grid">
                  {questions.map((q, idx) => {
                    const isAnswered = isQuestionAnswered(q);
                    const isCurrent = idx === currentStep;
                    const isSkipped = isSkippedQ(q);

                    let btnClass = "assessment-nav-btn";
                    let statusText = visited.has(q.id) ? "visited" : "not yet visited";
                    if (isCurrent) {
                      btnClass += isSkipped ? " current skipped" : " current";
                      statusText = isAnswered ? "current, answered" : isSkipped ? "current, skipped" : "current";
                    } else if (isAnswered) {
                      btnClass += " answered";
                      statusText = "answered";
                    } else if (isSkipped) {
                      btnClass += " skipped";
                      statusText = "skipped, unanswered";
                    }

                    return (
                      <button
                        key={q.id || idx}
                        type="button"
                        onClick={() => goToStep(idx)}
                        className={btnClass}
                        title={`Question ${idx + 1} (${statusText})`}
                        aria-label={`Question ${idx + 1}, ${statusText}`}
                        aria-current={isCurrent ? "step" : undefined}
                      >
                        {isAnswered && !isCurrent ? `✓ ${idx + 1}` : isSkipped ? `! ${idx + 1}` : idx + 1}
                      </button>
                    );
                  })}
                </div>

                {/* Status Legend */}
                <div className="d-flex flex-wrap gap-3 mt-3 pt-3 border-top small text-muted" style={{ fontSize: "11px" }}>
                  <span className="d-flex align-items-center gap-1"><span className="assessment-legend-dot answered"></span>Answered</span>
                  <span className="d-flex align-items-center gap-1"><span className="assessment-legend-dot skipped"></span>Skipped</span>
                  <span className="d-flex align-items-center gap-1"><span className="assessment-legend-dot current"></span>Current</span>
                  <span className="d-flex align-items-center gap-1"><span className="assessment-legend-dot unvisited"></span>Not visited</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Question Stage Card */}
          <div className="col-lg-8 col-xl-8">
            {isLoading ? (
              <div className="card shadow-sm border-0 p-5 text-center bg-white rounded-4">
                <div
                  className="spinner-border text-primary mx-auto mb-3"
                  style={{ width: "3rem", height: "3rem" }}
                  role="status"
                ></div>
                <h4 className="fw-bold text-dark mb-1">
                  Loading Assessment Questions...
                </h4>
                <p className="text-muted small mb-0">
                  Calibrating 25 adaptive questions for {selectedCategory} category.
                </p>
              </div>
            ) : currentQuestion ? (
              <div className="card shadow-sm border-0 rounded-4 p-4 p-md-5 bg-white">
                {/* Question Stage Header */}
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4 pb-3 border-bottom">
                  <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-1 rounded-pill small fw-semibold">
                    {CATEGORY_META[currentQuestion.category_id]?.icon}{" "}
                    {currentCategoryInfo?.name || "Career Assessment"}
                  </span>

                  <div className="d-flex align-items-center gap-2">
                    <span className="badge bg-light text-dark border px-3 py-1 rounded-pill small fw-bold">
                      Question {currentStep + 1} of {questions.length}
                    </span>
                    {isSkippedQ(currentQuestion) && (
                      <span className="badge bg-danger px-3 py-1 rounded-pill small fw-bold" role="status">
                        ⚠ Skipped
                      </span>
                    )}
                  </div>
                </div>

                {/* Question Prompt */}
                <h2
                  className="h4 fw-bold text-dark mb-4"
                  style={{ lineHeight: "1.5" }}
                >
                  {currentQuestion.question}
                </h2>

                <p className="text-muted small mb-4">
                  Choose the option that best reflects your answer:
                </p>

                {/* Options List (Arranged Vertically) */}
                <div className="d-flex flex-column gap-3 mb-5">
                  {currentQuestion.options?.map((option, idx) => {
                    const isSelected =
                      String(answers[currentQuestion.id]) ===
                      String(option.value);

                    return (
                      <div
                        key={idx}
                        onClick={() =>
                          handleSelectOption(currentQuestion.id, option.value)
                        }
                        className={`assessment-option-card ${
                          isSelected ? "selected" : ""
                        }`}
                      >
                        <div className="d-flex align-items-center gap-3">
                          <div className="assessment-option-badge">
                            {isSelected ? "✓" : String.fromCharCode(65 + idx)}
                          </div>
                          <span
                            className={`fs-6 ${
                              isSelected ? "fw-bold text-primary" : "text-dark"
                            }`}
                          >
                            {option.label}
                          </span>
                        </div>

                        {isSelected && (
                          <span className="badge bg-primary text-white small px-3 py-1 rounded-pill">
                            Selected ✓
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Pre-submission review of unanswered questions */}
                {showSubmitReview && unansweredIndexes.length > 0 && (
                  <div className="assessment-skipped-banner p-3 mb-4" role="alert">
                    <strong className="d-block mb-1">
                      ⚠ You have {unansweredIndexes.length} unanswered question{unansweredIndexes.length > 1 ? "s" : ""}
                    </strong>
                    <div className="small mb-2">
                      Unanswered: {unansweredIndexes.map((i) => (
                        <button
                          key={i}
                          type="button"
                          className="btn btn-sm btn-outline-danger py-0 px-2 me-1 mb-1"
                          onClick={() => { setShowSubmitReview(false); goToStep(i); }}
                        >
                          Q{i + 1}
                        </button>
                      ))}
                    </div>
                    <div className="small mb-3" style={{ color: "#7f1d1d" }}>
                      Unanswered questions are not submitted as answers. The model uses a neutral baseline for any dimension you skip, which can make your results less accurate.
                    </div>
                    <div className="d-flex gap-2 flex-wrap">
                      <button
                        type="button"
                        className="btn btn-danger btn-sm px-3 fw-semibold"
                        onClick={() => { setShowSubmitReview(false); goToStep(unansweredIndexes[0]); }}
                      >
                        Answer remaining questions
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm px-3"
                        onClick={() => handleSubmit(true)}
                        disabled={isSubmitting}
                      >
                        Submit anyway
                      </button>
                    </div>
                  </div>
                )}

                {/* Bottom Navigation Actions */}
                <div className="d-flex justify-content-between align-items-center pt-4 border-top flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handlePrevious}
                    disabled={currentStep === 0}
                    className="btn btn-outline-secondary px-4 py-2 rounded-3 fw-semibold"
                  >
                    ← Previous Question
                  </button>

                  {currentStep < questions.length - 1 && !isQuestionAnswered(currentQuestion) && (
                    <button
                      type="button"
                      onClick={handleSkip}
                      className="btn btn-outline-danger px-3 py-2 rounded-3 fw-semibold"
                      title="Leave this question unanswered for now (it will be marked in red)"
                    >
                      Skip for now
                    </button>
                  )}

                  {currentStep < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="btn btn-primary px-4 py-2 rounded-3 fw-bold shadow-sm"
                    >
                      Next Question →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className="btn btn-success px-4 px-md-5 py-2 rounded-3 fw-bold shadow-sm d-flex align-items-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <span
                            className="spinner-border spinner-border-sm"
                            role="status"
                            aria-hidden="true"
                          ></span>
                          <span>Generating Recommendations...</span>
                        </>
                      ) : (
                        <span>Submit & View Recommendations →</span>
                      )}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="card shadow-sm border-0 p-5 text-center bg-white rounded-4">
                <p className="text-muted mb-3">
                  No questions found for this category.
                </p>
                <button
                  onClick={() => setSelectedCategory("all")}
                  className="btn btn-primary btn-sm px-3"
                >
                  Reset All Questions
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Assessment;
