import { Link, useNavigate } from "react-router-dom";

function After12th() {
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
            AFTER 12TH • STEP 2
          </span>

          <h1>
            Explore your
            <span> career options.</span>
          </h1>

          <p>
            Choose an education and career area based on your
            interests, strengths, subjects and future goals.
          </p>

          <div className="login-benefits">
            <div>✓ Explore degree and professional courses</div>
            <div>✓ Match your interests with career areas</div>
            <div>✓ Discover required skills</div>
            <div>✓ Build your career roadmap</div>
          </div>

        </div>

      </div>

      <div className="login-right">

        <div className="login-box education-box">

          <div className="text-center mb-4">

            <div className="login-icon">
              🎓
            </div>

            <h2>After 12th</h2>

            <p>
              Choose an area you want to explore
            </p>

          </div>

          <div className="education-options">

            <button
              type="button"
              className="education-card"
              onClick={() => handlePathway("engineering")}
            >
              <div className="education-card-icon">
                💻
              </div>

              <div>
                <h4>Engineering & Technology</h4>

                <p>
                  Explore technical and engineering
                  education and career opportunities.
                </p>

                <small>
                  CSE • ECE • Mechanical • Civil • Other Branches →
                </small>
              </div>
            </button>

            <button
              type="button"
              className="education-card"
              onClick={() => handlePathway("science-computer")}
            >
              <div className="education-card-icon">
                🔬
              </div>

              <div>
                <h4>Science & Computer Applications</h4>

                <p>
                  Explore science, computer applications,
                  data and technology-related courses.
                </p>

                <small>
                  B.Sc • BCA • Computer Applications • Data →
                </small>
              </div>
            </button>

            <button
              type="button"
              className="education-card"
              onClick={() => handlePathway("commerce-management")}
            >
              <div className="education-card-icon">
                📊
              </div>

              <div>
                <h4>Commerce & Management</h4>

                <p>
                  Explore business, finance, accounting,
                  management and related careers.
                </p>

                <small>
                  B.Com • BBA • Finance • Management →
                </small>
              </div>
            </button>

            <button
              type="button"
              className="education-card"
              onClick={() => handlePathway("arts-humanities")}
            >
              <div className="education-card-icon">
                🎨
              </div>

              <div>
                <h4>Arts & Humanities</h4>

                <p>
                  Explore humanities, communication, social
                  sciences and creative career areas.
                </p>

                <small>
                  BA • Psychology • Languages • Social Sciences →
                </small>
              </div>
            </button>

            <button
              type="button"
              className="education-card"
              onClick={() => handlePathway("healthcare")}
            >
              <div className="education-card-icon">
                🩺
              </div>

              <div>
                <h4>Healthcare & Life Sciences</h4>

                <p>
                  Explore healthcare, life science and
                  allied health education pathways.
                </p>

                <small>
                  Healthcare • Life Sciences • Allied Health →
                </small>
              </div>
            </button>

            <button
              type="button"
              className="education-card"
              onClick={() => handlePathway("other")}
            >
              <div className="education-card-icon">
                🌟
              </div>

              <div>
                <h4>Other Professional Courses</h4>

                <p>
                  Explore other professional and
                  career-oriented education options.
                </p>

                <small>
                  Law • Design • Hospitality • Other Areas →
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

export default After12th;