import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";

function StudentLogin() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const from = location.state?.from?.pathname || "/dashboard";

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch("http://127.0.0.1:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("student", JSON.stringify(data.student));
        localStorage.setItem("studentId", data.student.student_id);

        if (data.student.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate(from, { replace: true });
      }
      } else {
        setErrorMessage(data.message || "Invalid credentials. Please try again.");
      }
    } catch (error) {
      console.error("Login error:", error);
      setErrorMessage("Unable to connect to the backend server. Please verify Flask is running.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="career-app">
      <Navbar />

      <div className="login-page">
        <div className="login-left">
          <div className="login-content">
            <span className="login-badge">INTELLIGENT CAREER GUIDANCE</span>

            <h1>
              Welcome back to <span>CareerGuide.</span>
            </h1>

            <p>
              Log in to access your student profile, continue your career assessment,
              and review your personalized recommendations and skill roadmap.
            </p>

            <div className="login-benefits">
              <div>
                <span className="login-benefits-icon">✓</span>
                <span>Continuous assessment progress saving</span>
              </div>
              <div>
                <span className="login-benefits-icon">✓</span>
                <span>Explainable career recommendation results</span>
              </div>
              <div>
                <span className="login-benefits-icon">✓</span>
                <span>Tailored After 10th and After 12th pathways</span>
              </div>
              <div>
                <span className="login-benefits-icon">✓</span>
                <span>Actionable skill gap learning targets</span>
              </div>
            </div>
          </div>
        </div>

        <div className="login-right">
          <div className="login-box">
            <div className="text-center mb-4">
              <div className="login-icon">🎓</div>
              <h2>Student Login</h2>
              <p>Enter your email and password to access your dashboard</p>
            </div>

            {errorMessage && (
              <div className="alert alert-danger py-2 small" role="alert">
                ⚠️ {errorMessage}
              </div>
            )}

            <form onSubmit={handleLogin}>
              <div className="mb-3">
                <label className="form-label fw-semibold small">Email Address</label>
                <input
                  type="email"
                  className="form-control form-control-lg"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center">
                  <label className="form-label fw-semibold small mb-0">Password</label>
                </div>

                <div className="input-group mt-1">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="form-control form-control-lg border-end-0"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary border-start-0 bg-white"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex="-1"
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "👁️" : "🙈"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn login-button w-100 btn-lg mt-2"
                disabled={isLoading}
              >
                {isLoading ? "Verifying..." : "Login to Dashboard →"}
              </button>
            </form>

            <div className="login-divider">
              <span>OR</span>
            </div>

            <div className="text-center">
              <p className="mb-0 text-muted small">
                Don't have an account yet?{" "}
                <Link to="/student-register" className="register-link fw-semibold">
                  Create Account
                </Link>
              </p>
            </div>

            <div className="text-center mt-3">
              <Link to="/" className="back-home small">
                ← Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentLogin;
