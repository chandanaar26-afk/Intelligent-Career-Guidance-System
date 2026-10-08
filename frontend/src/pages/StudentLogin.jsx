import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function StudentLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        "http://127.0.0.1:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email,
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem(
          "student",
          JSON.stringify(data.student)
        );

        alert("Login successful!");

        navigate("/education-selection");
      } else {
        alert(data.message || "Login failed");
      }
    } catch (error) {
      console.error(error);
      alert("Unable to connect to the server.");
    }
  };

  return (
    <div className="login-page">

      <div className="login-left">
        <Link to="/" className="login-brand">
          🎯 CareerGuide
        </Link>

        <div className="login-content">
          <span className="login-badge">
            INTELLIGENT CAREER GUIDANCE
          </span>

          <h1>
            Your future
            <span> starts here.</span>
          </h1>

          <p>
            Explore education pathways, discover your strengths,
            and get personalized career guidance.
          </p>

          <div className="login-benefits">
            <div>✓ Personalized career guidance</div>
            <div>✓ After 10th & After 12th pathways</div>
            <div>✓ Skill gap & career roadmap</div>
          </div>
        </div>
      </div>

      <div className="login-right">

        <div className="login-box">

          <div className="text-center mb-4">
            <div className="login-icon">
              🎓
            </div>

            <h2>Welcome Back</h2>

            <p>
              Login to continue your career journey
            </p>
          </div>

          <form onSubmit={handleLogin}>

            <div className="mb-3">
              <label className="form-label">
                Email Address
              </label>

              <input
                type="email"
                className="form-control form-control-lg"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <div className="d-flex justify-content-between">

                <label className="form-label">
                  Password
                </label>

                <a href="#" className="forgot-link">
                  Forgot password?
                </a>

              </div>

              <input
                type="password"
                className="form-control form-control-lg"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn login-button w-100 btn-lg"
            >
              Login →
            </button>

          </form>

          <div className="login-divider">
            <span>OR</span>
          </div>

          <div className="text-center">
            <p className="mb-0">
              Don't have an account?

              <Link
                to="/student-register"
                className="btn btn-link register-link"
              >
                Create Account
              </Link>

            </p>
          </div>

          <div className="text-center mt-4">
            <Link to="/" className="back-home">
              ← Back to Home
            </Link>
          </div>

        </div>

      </div>

    </div>
  );
}

export default StudentLogin;