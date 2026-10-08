import { Link, useNavigate } from "react-router-dom";

function StudentRegister() {
  const navigate = useNavigate();

  const handleRegister = (e) => {
    e.preventDefault();

    navigate("/education-selection");
  };

  return (
    <div className="login-page">

      <div className="login-left">

        <Link to="/" className="login-brand">
          🎯 CareerGuide
        </Link>

        <div className="login-content">

          <span className="login-badge">
            START YOUR JOURNEY
          </span>

          <h1>
            Create your
            <span> career profile.</span>
          </h1>

          <p>
            Create your student account and start exploring
            education pathways, career options and personalized
            guidance.
          </p>

          <div className="login-benefits">
            <div>✓ Personalized career guidance</div>
            <div>✓ After 10th & After 12th pathways</div>
            <div>✓ Skills and interest assessment</div>
            <div>✓ Career roadmap</div>
          </div>

        </div>
      </div>


      <div className="login-right">

        <div className="login-box">

          <div className="text-center mb-4">

            <div className="login-icon">
              🎓
            </div>

            <h2>
              Create Account
            </h2>

            <p>
              Register to begin your career journey
            </p>

          </div>


          <form onSubmit={handleRegister}>

            <div className="mb-3">

              <label className="form-label">
                Full Name
              </label>

              <input
                type="text"
                className="form-control form-control-lg"
                placeholder="Enter your full name"
                required
              />

            </div>


            <div className="mb-3">

              <label className="form-label">
                Email Address
              </label>

              <input
                type="email"
                className="form-control form-control-lg"
                placeholder="you@example.com"
                required
              />

            </div>


            <div className="mb-3">

              <label className="form-label">
                Password
              </label>

              <input
                type="password"
                className="form-control form-control-lg"
                placeholder="Create a password"
                required
              />

            </div>


            <div className="mb-3">

              <label className="form-label">
                Confirm Password
              </label>

              <input
                type="password"
                className="form-control form-control-lg"
                placeholder="Confirm your password"
                required
              />

            </div>


            <button
              type="submit"
              className="btn login-button w-100 btn-lg"
            >
              Create Account →
            </button>

          </form>


          <div className="login-divider">
            <span>OR</span>
          </div>


          <div className="text-center">

            <p className="mb-0">
              Already have an account?

              <Link
                to="/student-login"
                className="btn btn-link register-link"
              >
                Login
              </Link>
            </p>

          </div>


          <div className="text-center mt-4">

            <Link
              to="/"
              className="back-home"
            >
              ← Back to Home
            </Link>

          </div>

        </div>

      </div>

    </div>
  );
}

export default StudentRegister;