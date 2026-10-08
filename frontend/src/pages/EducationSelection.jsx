import { Link, useNavigate } from "react-router-dom";

function EducationSelection() {
  const navigate = useNavigate();

  const handleSelection = (level) => {
    if (level === "10th") {
      navigate("/after-10th");
    } else {
      navigate("/after-12th");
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
            STEP 1 • EDUCATION LEVEL
          </span>

          <h1>
            Choose your
            <span> education path.</span>
          </h1>

          <p>
            Tell us where you are in your education journey.
            We will show you the relevant education and career
            pathways.
          </p>

          <div className="login-benefits">
            <div>✓ Personalized career pathways</div>
            <div>✓ Education options based on your level</div>
            <div>✓ Career guidance and recommendations</div>
          </div>

        </div>

      </div>

      <div className="login-right">

        <div className="login-box education-box">

          <div className="text-center mb-4">

            <div className="login-icon">
              🎓
            </div>

            <h2>Where are you now?</h2>

            <p>
              Select your current education level
            </p>

          </div>

          <div className="education-options">

            <button
              type="button"
              className="education-card"
              onClick={() => handleSelection("10th")}
            >

              <div className="education-card-icon">
                📚
              </div>

              <div>
                <h4>After 10th</h4>

                <p>
                  I have completed or am completing
                  Class 10.
                </p>

                <small>
                  PUC • Diploma • ITI • Vocational →
                </small>
              </div>

            </button>

            <button
              type="button"
              className="education-card"
              onClick={() => handleSelection("12th")}
            >

              <div className="education-card-icon">
                🎓
              </div>

              <div>
                <h4>After 12th</h4>

                <p>
                  I have completed or am completing
                  Class 12.
                </p>

                <small>
                  Degree • Engineering • Careers →
                </small>
              </div>

            </button>

          </div>

          <div className="text-center mt-4">

            <Link
              to="/student-register"
              className="back-home"
            >
              ← Back to Registration
            </Link>

          </div>

        </div>

      </div>

    </div>
  );
}

export default EducationSelection;