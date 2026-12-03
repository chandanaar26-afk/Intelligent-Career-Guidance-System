import { useState, useEffect } from "react";
import AdminLayout from "./AdminLayout";

function AdminFeedback() {
  const token = localStorage.getItem("token");
  const [feedbacks, setFeedbacks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        setIsLoading(true);
        const res = await fetch("http://127.0.0.1:5000/api/admin/feedback", {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (res.ok) {
          setFeedbacks(data.feedbacks || []);
        }
      } catch (err) {
        console.error("Fetch feedback error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFeedback();
  }, [token]);

  return (
    <AdminLayout
      title="User Feedback & Recommendation Satisfaction"
      subtitle="Review qualitative and quantitative ratings submitted by candidates regarding recommendation relevance"
    >
      <div className="card shadow-sm border-0 rounded-4 p-4 mb-4 bg-white">
        <div className="d-flex justify-content-between align-items-center">
          <span className="small text-muted fw-semibold text-uppercase">
            Total Feedback Submissions: {feedbacks.length}
          </span>
          <span className="badge bg-light text-secondary border px-3 py-2">
            Average Rating: {feedbacks.length > 0 ? (feedbacks.reduce((acc, f) => acc + f.rating, 0) / feedbacks.length).toFixed(1) : "5.0"} / 5.0 ⭐
          </span>
        </div>
      </div>

      <div className="card shadow-sm border-0 rounded-4 p-0 overflow-hidden bg-white mb-4">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-dark">
              <tr>
                <th className="p-3">Candidate</th>
                <th className="p-3">Category</th>
                <th className="p-3">Rating</th>
                <th className="p-3">Career Evaluated</th>
                <th className="p-3">User Comments</th>
                <th className="p-3">Submitted At</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted">
                    Loading feedback entries...
                  </td>
                </tr>
              ) : feedbacks.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted">
                    No user feedback submitted yet.
                  </td>
                </tr>
              ) : (
                feedbacks.map((f) => (
                  <tr key={f.feedback_id}>
                    <td className="p-3">
                      <strong>{f.full_name}</strong>
                      <div className="text-muted" style={{ fontSize: "11px" }}>{f.email}</div>
                    </td>
                    <td className="p-3 text-capitalize">{f.user_category?.replace("_", " ")}</td>
                    <td className="p-3">
                      <span className="text-warning fw-bold">{"⭐".repeat(f.rating)}</span>
                      <small className="text-muted ms-1">({f.rating}/5)</small>
                    </td>
                    <td className="p-3"><code>{f.career_id}</code></td>
                    <td className="p-3 text-dark">{f.feedback_text || "—"}</td>
                    <td className="p-3 text-muted">{f.submitted_at?.substring(0, 16)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminFeedback;
