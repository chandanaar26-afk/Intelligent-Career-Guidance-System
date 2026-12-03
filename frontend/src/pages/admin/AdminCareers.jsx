import { useState, useEffect } from "react";
import AdminLayout from "./AdminLayout";

function AdminCareers() {
  const token = localStorage.getItem("token");
  const [careers, setCareers] = useState([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCareer, setSelectedCareer] = useState(null);

  useEffect(() => {
    const fetchCareers = async () => {
      try {
        setIsLoading(true);
        const res = await fetch("http://127.0.0.1:5000/api/admin/careers", {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (res.ok) {
          setCareers(data.careers || []);
        }
      } catch (err) {
        console.error("Fetch careers error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCareers();
  }, [token]);

  const filtered = careers.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase()) ||
      c.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout
      title="Career Knowledge Base Management"
      subtitle="Inspect, maintain, and audit career pathways, required skills, and roadmap stages"
    >
      <div className="card shadow-sm border-0 rounded-4 p-4 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          <div className="col-md-6">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Search careers by title, category, or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-6 text-md-end">
            <span className="badge bg-light text-secondary border px-3 py-2">
              Total Pathways: {careers.length}
            </span>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0 rounded-4 p-0 overflow-hidden bg-white mb-4">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-dark">
              <tr>
                <th className="p-3">Career ID & Title</th>
                <th className="p-3">Category</th>
                <th className="p-3">Target Group</th>
                <th className="p-3">Core Skills Count</th>
                <th className="p-3">Roadmap Stages</th>
                <th className="p-3 text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted">
                    Loading knowledge base...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted">
                    No matching careers found.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id}>
                    <td className="p-3">
                      <strong>{c.title}</strong>
                      <div className="text-muted" style={{ fontSize: "11px" }}><code>{c.id}</code></div>
                    </td>
                    <td className="p-3">{c.category}</td>
                    <td className="p-3 text-capitalize">{c.target_user_group?.replace("_", " ")}</td>
                    <td className="p-3">
                      <span className="badge bg-secondary-subtle text-dark border">
                        {c.core_skills?.length || 0} Skills
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="badge bg-info-subtle text-info border">
                        {c.stages_count} Stages
                      </span>
                    </td>
                    <td className="p-3 text-end">
                      <button
                        onClick={() => setSelectedCareer(c)}
                        className="btn btn-outline-primary btn-sm py-1 px-3"
                        style={{ fontSize: "12px" }}
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspect Modal */}
      {selectedCareer && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header">
                <div>
                  <span className="badge bg-primary-subtle text-primary small mb-1">{selectedCareer.category}</span>
                  <h5 className="modal-title fw-bold text-dark">{selectedCareer.title}</h5>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSelectedCareer(null)}
                ></button>
              </div>
              <div className="modal-body p-4">
                <div className="mb-3">
                  <strong className="small text-muted text-uppercase d-block mb-1">Prerequisites & Eligibility:</strong>
                  <p className="small text-dark mb-0">{selectedCareer.prerequisites || "Standard entry qualifications apply."}</p>
                </div>

                <div className="mb-3">
                  <strong className="small text-muted text-uppercase d-block mb-1">Core Required Skills:</strong>
                  <div className="d-flex flex-wrap gap-1">
                    {selectedCareer.core_skills?.map((s, idx) => (
                      <span key={idx} className="badge bg-light text-dark border small">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <strong className="small text-muted text-uppercase d-block mb-1">Milestone Stages:</strong>
                  <p className="small text-muted mb-0">Contains {selectedCareer.stages_count} sequentially structured roadmap milestone stages.</p>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedCareer(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminCareers;
