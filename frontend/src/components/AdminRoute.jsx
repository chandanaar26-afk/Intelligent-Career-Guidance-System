import { Navigate, useLocation } from "react-router-dom";

function AdminRoute({ children }) {
  const token = localStorage.getItem("token");
  const rawStudent = localStorage.getItem("student");
  const location = useLocation();

  if (!token) {
    return <Navigate to="/student-login" state={{ from: location }} replace />;
  }

  let student = null;
  try {
    if (rawStudent) student = JSON.parse(rawStudent);
  } catch {
    student = null;
  }

  if (!student || student.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default AdminRoute;
