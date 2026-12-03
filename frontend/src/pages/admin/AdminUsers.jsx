import { useState, useEffect, useCallback } from "react";
import AdminLayout from "./AdminLayout";

function AdminUsers() {
  const token = localStorage.getItem("token");
  const rawStudent = localStorage.getItem("student");
  let currentAdmin = null;
  try {
    if (rawStudent) currentAdmin = JSON.parse(rawStudent);
  } catch {
    currentAdmin = null;
  }

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState({ type: "", text: "" });

  const fetchUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (categoryFilter) params.append("category", categoryFilter);
      if (roleFilter) params.append("role", roleFilter);
      if (statusFilter) params.append("status", statusFilter);

      const res = await fetch(`http://127.0.0.1:5000/api/admin/users?${params.toString()}`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        setUsers(data.users || []);
      } else {
        setActionMessage({ type: "danger", text: data.message || "Failed to load users." });
      }
    } catch (err) {
      console.error("Users fetch error:", err);
      setActionMessage({ type: "danger", text: "Failed to connect to backend server." });
    } finally {
      setIsLoading(false);
    }
  }, [categoryFilter, roleFilter, search, statusFilter, token]);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const params = new URLSearchParams();
        if (categoryFilter) params.append("category", categoryFilter);
        if (roleFilter) params.append("role", roleFilter);
        if (statusFilter) params.append("status", statusFilter);

        const res = await fetch(`http://127.0.0.1:5000/api/admin/users?${params.toString()}`, {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (!ignore) {
          if (res.ok) {
            setUsers(data.users || []);
          } else {
            setActionMessage({ type: "danger", text: data.message || "Failed to load users." });
          }
        }
      } catch (err) {
        if (!ignore) {
          console.error("Users fetch error:", err);
          setActionMessage({ type: "danger", text: "Failed to connect to backend server." });
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [categoryFilter, roleFilter, statusFilter, token]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const handleToggleStatus = async (user) => {
    const newStatus = user.status === "active" ? "inactive" : "active";
    if (!window.confirm(`Are you sure you want to change status of ${user.full_name} to '${newStatus}'?`)) {
      return;
    }

    try {
      const res = await fetch(`http://127.0.0.1:5000/api/admin/users/${user.student_id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (res.ok) {
        setActionMessage({ type: "success", text: data.message });
        fetchUsers();
      } else {
        setActionMessage({ type: "danger", text: data.message });
      }
    } catch {
      setActionMessage({ type: "danger", text: "Error updating status." });
    }
  };

  const handleToggleRole = async (user) => {
    const newRole = user.role === "admin" ? "student" : "admin";
    if (!window.confirm(`Are you sure you want to change role of ${user.full_name} to '${newRole}'?`)) {
      return;
    }

    try {
      const res = await fetch(`http://127.0.0.1:5000/api/admin/users/${user.student_id}/role`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });
      const data = await res.json();
      if (res.ok) {
        setActionMessage({ type: "success", text: data.message });
        fetchUsers();
      } else {
        setActionMessage({ type: "danger", text: data.message });
      }
    } catch {
      setActionMessage({ type: "danger", text: "Error updating role." });
    }
  };

  return (
    <AdminLayout
      title="User Accounts & Role Management"
      subtitle="Search, filter, inspect profiles, and manage role-based permissions with lockout safeguards"
    >
      {actionMessage.text && (
        <div className={`alert alert-${actionMessage.type} py-2 small mb-4`} role="alert">
          {actionMessage.text}
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="card shadow-sm border-0 rounded-4 p-4 mb-4 bg-white">
        <form onSubmit={handleSearchSubmit} className="row g-3 align-items-end">
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Search User</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Name or email address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="col-md-2">
            <label className="form-label small fw-semibold">Category</label>
            <select
              className="form-select form-select-sm"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              <option value="school">School</option>
              <option value="college">College</option>
              <option value="graduate">Graduate</option>
              <option value="professional">Professional</option>
              <option value="career_changer">Career Changer</option>
            </select>
          </div>

          <div className="col-md-2">
            <label className="form-label small fw-semibold">Role</label>
            <select
              className="form-select form-select-sm"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="">All Roles</option>
              <option value="student">Student</option>
              <option value="admin">Administrator</option>
            </select>
          </div>

          <div className="col-md-2">
            <label className="form-label small fw-semibold">Status</label>
            <select
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="col-md-2">
            <button type="submit" className="btn btn-primary btn-sm w-100 fw-semibold">
              Filter Users
            </button>
          </div>
        </form>
      </div>

      {/* Users Table */}
      <div className="card shadow-sm border-0 rounded-4 p-0 overflow-hidden bg-white mb-4">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-dark">
              <tr>
                <th className="p-3">User Details</th>
                <th className="p-3">Category</th>
                <th className="p-3">Education / Score</th>
                <th className="p-3">Assessments</th>
                <th className="p-3">Role</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="text-center py-5 text-muted">
                    <div className="spinner-border text-primary mx-auto mb-2" role="status"></div>
                    <p className="mb-0">Loading accounts...</p>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-5 text-muted">
                    No matching users found.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isSelf = currentAdmin && currentAdmin.student_id === u.student_id;
                  return (
                    <tr key={u.student_id}>
                      <td className="p-3">
                        <div className="fw-bold text-dark">
                          {u.full_name} {isSelf && <span className="badge bg-info text-dark ms-1">You</span>}
                        </div>
                        <div className="text-muted" style={{ fontSize: "11px" }}>{u.email}</div>
                        <div className="text-secondary" style={{ fontSize: "10px" }}>Joined: {u.created_at?.substring(0, 10)}</div>
                      </td>
                      <td className="p-3 text-capitalize">{u.user_category?.replace("_", " ")}</td>
                      <td className="p-3">
                        <div>{u.education || "Not specified"}</div>
                        {u.academic_performance !== null && (
                          <small className="text-muted">Score: {u.academic_performance}%</small>
                        )}
                      </td>
                      <td className="p-3">
                        <span className="badge bg-light text-dark border">
                          {u.assessments_count} Completed
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`badge ${u.role === "admin" ? "bg-warning text-dark" : "bg-light text-secondary border"}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`badge ${u.status === "active" ? "bg-success-subtle text-success" : "bg-danger-subtle text-danger"}`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="p-3 text-end">
                        <div className="d-flex justify-content-end gap-1">
                          <button
                            onClick={() => handleToggleRole(u)}
                            disabled={isSelf}
                            className="btn btn-outline-secondary btn-sm py-1 px-2"
                            style={{ fontSize: "11px" }}
                            title={isSelf ? "Cannot change own role" : `Change role to ${u.role === "admin" ? "student" : "admin"}`}
                          >
                            {u.role === "admin" ? "Demote" : "Make Admin"}
                          </button>
                          <button
                            onClick={() => handleToggleStatus(u)}
                            disabled={isSelf}
                            className={`btn btn-sm py-1 px-2 ${u.status === "active" ? "btn-outline-danger" : "btn-outline-success"}`}
                            style={{ fontSize: "11px" }}
                            title={isSelf ? "Cannot deactivate own account" : `Toggle status`}
                          >
                            {u.status === "active" ? "Deactivate" : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminUsers;
