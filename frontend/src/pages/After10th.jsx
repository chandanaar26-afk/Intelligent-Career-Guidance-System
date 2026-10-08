import { Link, useNavigate } from "react-router-dom";

function After10th() {
  const navigate = useNavigate();

  const handlePathway = (pathway) => {
    navigate(`/assessment?pathway=${pathway}`);
  };

  return (
    <div className="login-page">

      <div className="login-left">

        <Link to="/" className="login-brand">
          🎯 CareerGuide
        </Link>

        <div className="login-content">

          <span className="login-badge">
            AFTER 10TH • STEP 2
          </span>

          <h1>
            Choose your
            <span> pathway.</span>
          </h1>

          <p>
            Explore the different education options available
            after Class 10 and choose the pathway that matches
            your interests and future goals.
          </p>

          <div className="login-benefits">
            <div>✓ PUC and higher secondary education</div>
            <div>✓ Technical Diploma programs</div>
            <div>✓ ITI and vocational pathways</div>
            <div>✓ Personalized career guidance</div>
          </div>

        </div>

      </div>

      <div className="login-right">

        <div className="login-box education-box">

          <div className="text-center mb-4">

            <div className="login-icon">
              📚
            </div>

            <h2>After 10th</h2>

            <p>
              Choose your education pathway
            </p>

          </div>

          <div className="education-options">

            <button
              type="button"
              className="education-card"
              onClick={() => handlePathway("puc")}
            >
              <div className="education-card-icon">
                📖
              </div>

              <div>
                <h4>PUC / 11th–12th</h4>

                <p>
                  Continue higher secondary education
                  before pursuing a degree or professional course.
                </p>

                <small>
                  Science • Commerce • Arts →
                </small>
              </div>
            </button>

            <button
              type="button"
              className="education-card"
              onClick={() => handlePathway("diploma")}
            >
              <div className="education-card-icon">
                💻
              </div>

              <div>
                <h4>Diploma</h4>

                <p>
                  Choose a technical diploma and build
                  practical knowledge in a specific field.
                </p>

                <small>
                  Computer • Mechanical • Civil • Electrical →
                </small>
              </div>
            </button>

            <button
              type="button"
              className="education-card"
              onClick={() => handlePathway("iti")}
            >
              <div className="education-card-icon">
                🔧
              </div>

              <div>
                <h4>ITI</h4>

                <p>
                  Develop practical technical skills through
                  industry-oriented training.
                </p>

                <small>
                  Electrician • Fitter • COPA • Other Trades →
                </small>
              </div>
            </button>

            <button
              type="button"
              className="education-card"
              onClick={() => handlePathway("vocational")}
            >
              <div className="education-card-icon">
                🛠️
              </div>

              <div>
                <h4>Vocational / Skill Programs</h4>

                <p>
                  Explore skill-based education and
                  career-oriented training programs.
                </p>

                <small>
                  Technology • Design • Services • Skills →
                </small>
              </div>
            </button>

          </div>

          <div className="text-center mt-4">

            <Link
              to="/education-selection"
              className="back-home"
            >
              ← Back to Education Level
            </Link>

          </div>

        </div>

      </div>

    </div>
  );
}

export default After10th;