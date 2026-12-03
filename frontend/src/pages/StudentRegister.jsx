import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function StudentRegister() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [userCategory, setUserCategory] = useState("school");

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!fullName.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please verify both fields.");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await fetch("http://127.0.0.1:5000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
          password: password,
          user_category: userCategory,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage("Account created successfully! Redirecting...");

        if (data.token) {
          localStorage.setItem("token", data.token);
        }
        if (data.student) {
          localStorage.setItem("student", JSON.stringify(data.student));
          localStorage.setItem("studentId", data.student.student_id);
        }

        setTimeout(() => {
          navigate("/dashboard");
        }, 1200);
      } else {
        setErrorMessage(data.message || "Registration failed. Please try again.");
      }
    } catch (error) {
      console.error("Registration network error:", error);
      setErrorMessage("Unable to connect to the backend server. Please verify Flask is running.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="career-app">
      <Navbar />

      <div className="login-page">
        <div className="login-left">
          <div className="login-content">
            <span className="login-badge">START YOUR JOURNEY</span>

            <h1>
              Create your <span>career profile.</span>
            </h1>

            <p>
              Create your account to explore pathways tailored for school students, college
              graduates, working professionals, and career changers.
            </p>

            <div className="login-benefits">
              <div>
                <span className="login-benefits-icon">✓</span>
                <span>Support for School, College, Grads & Working Professionals</span>
              </div>
              <div>
                <span className="login-benefits-icon">✓</span>
                <span>Adaptive cognitive and domain aptitude assessments</span>
              </div>
              <div>
                <span className="login-benefits-icon">✓</span>
                <span>AI/ML driven pathway suitability benchmarks</span>
              </div>
              <div>
                <span className="login-benefits-icon">✓</span>
                <span>Downloadable professional PDF career reports</span>
              </div>
            </div>
          </div>
        </div>

        <div className="login-right">
          <div className="login-box">
            <div className="text-center mb-4">
              <div className="login-icon">📝</div>
              <h2>Create Account</h2>
              <p>Join the Intelligent Career Guidance Platform</p>
            </div>

            {errorMessage && (
              <div className="alert alert-danger py-2 small" role="alert">
                ⚠️ {errorMessage}
              </div>
            )}

            {successMessage && (
              <div className="alert alert-success py-2 small" role="alert">
                ✓ {successMessage}
              </div>
            )}

            <form onSubmit={handleRegister}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., Chandana Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">I Am Currently A</label>
                <select
                  className="form-select"
                  value={userCategory}
                  onChange={(e) => setUserCategory(e.target.value)}
                  required
                >
                  <option value="school">School Student (Class 10 or 12)</option>
                  <option value="college">College / Undergraduate Student</option>
                  <option value="graduate">Recent Graduate (Seeking job / higher studies)</option>
                  <option value="professional">Working Professional (Growth / Career change)</option>
                  <option value="career_changer">Career Changer / Returning to Work</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center">
                  <label className="form-label small fw-semibold mb-0">Password</label>
                  <button
                    type="button"
                    className="btn btn-link p-0 small text-decoration-none"
                    style={{ fontSize: "11px" }}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-control mt-1"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold">Confirm Password</label>
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-control"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 py-2 fw-semibold"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Creating Account..." : "Register Now →"}
              </button>
            </form>

            <div className="text-center mt-4">
              <span className="text-muted small">Already registered? </span>
              <Link to="/student-login" className="small fw-semibold text-decoration-none">
                Log In Here
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentRegister;