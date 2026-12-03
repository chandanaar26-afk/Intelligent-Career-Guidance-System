import { useState, useEffect } from "react";
import AdminLayout from "./AdminLayout";

function AdminQuestions() {
  const [questions, setQuestions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState("all");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`http://127.0.0.1:5000/api/assessment/questions?category=${selectedGroup}`);
        const data = await res.json();
        if (res.ok) {
          setQuestions(data.questions || []);
          setCategories(data.categories || []);
        }
      } catch (err) {
        console.error("Fetch questions error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuestions();
  }, [selectedGroup]);

  return (
    <AdminLayout
      title="Adaptive Assessment Question Bank"
      subtitle="Inspect question dimensions, answer choices, scoring schemes, and target user mappings"
    >
      <div className="card shadow-sm border-0 rounded-4 p-4 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Filter by Target User Group:</label>
            <select
              className="form-select form-select-sm"
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
            >
              <option value="all">All Groups (Complete Bank)</option>
              <option value="school">School Students (10th/12th)</option>
              <option value="college">College / Undergraduate Students</option>
              <option value="graduate">Recent Graduates</option>
              <option value="professional">Working Professionals</option>
              <option value="career_changer">Career Changers / Adult Learners</option>
            </select>
          </div>
          <div className="col-md-6 text-md-end">
            <span className="badge bg-light text-secondary border px-3 py-2">
              Active Questions: {questions.length} across {categories.length} Sections
            </span>
          </div>
        </div>
      </div>

      <div className="d-flex flex-column gap-3 mb-4">
        {isLoading ? (
          <div className="card shadow-sm border-0 p-5 text-center bg-white rounded-4">
            <div className="spinner-border text-primary mx-auto mb-2" role="status"></div>
            <p className="text-muted mb-0">Loading question bank...</p>
          </div>
        ) : (
          questions.map((q, idx) => (
            <div key={q.id} className="card shadow-sm border-0 rounded-4 p-4 bg-white">
              <div className="d-flex justify-content-between align-items-start mb-2 flex-wrap gap-2">
                <div>
                  <span className="badge bg-primary-subtle text-primary small me-2">Q#{idx + 1}</span>
                  <span className="badge bg-light text-secondary border small me-2"><code>{q.id}</code></span>
                  <span className="badge bg-info-subtle text-info border small me-2">Dimension: {q.dimension}</span>
                  <span className="badge bg-secondary-subtle text-dark border small">Type: {q.type}</span>
                </div>
              </div>

              <h2 className="h6 fw-bold text-dark mb-3">{q.question}</h2>

              <div className="p-3 rounded-3 bg-light border">
                <span className="small text-muted fw-semibold d-block mb-2 text-uppercase">
                  Configured Answer Choices & Scoring Weights:
                </span>
                <div className="row g-2">
                  {q.options?.map((opt, oIdx) => (
                    <div key={oIdx} className="col-md-6">
                      <div className="p-2 rounded-2 bg-white border small d-flex justify-content-between align-items-center">
                        <span className="text-dark">{opt.label}</span>
                        {opt.score !== undefined && (
                          <span className="badge bg-light text-muted border">Score: {opt.score}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminLayout>
  );
}

export default AdminQuestions;
