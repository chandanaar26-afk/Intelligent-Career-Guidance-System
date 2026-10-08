import { Link } from "react-router-dom";

function SkillGap() {
  return (
    <div className="skill-gap-page">

      {/* Header */}
      <div className="skill-gap-header">
        <div className="container">

          <div className="d-flex justify-content-between align-items-center">

            <Link to="/" className="skill-gap-brand">
              🎯 CareerGuide
            </Link>

            <span className="skill-gap-step">
              Skill Analysis • Step 5
            </span>

          </div>

        </div>
      </div>


      {/* Main */}
      <div className="container skill-gap-container">

        {/* Intro */}
        <div className="skill-gap-intro">

          <span className="login-badge">
            SKILL GAP ANALYSIS
          </span>

          <h1>
            Build the skills for your
            <span> future career.</span>
          </h1>

          <p>
            Compare the skills required for your selected career
            with the skills you currently have and identify areas
            where you can improve.
          </p>

        </div>


        {/* Career Summary */}
        <div className="selected-career-card">

          <div className="selected-career-icon">
            💻
          </div>

          <div>
            <span>SELECTED CAREER</span>

            <h2>
              Software Developer
            </h2>

            <p>
              Technology • Programming • Problem Solving
            </p>
          </div>

        </div>


        {/* Skill Progress */}
        <div className="skill-section">

          <div className="skill-section-heading">

            <div>
              <h2>
                Your Skill Analysis
              </h2>

              <p>
                Your current skill level compared with
                the expected level for this career.
              </p>
            </div>

          </div>


          {/* Skill 1 */}
          <div className="skill-item">

            <div className="skill-item-top">

              <div>
                <strong>Programming</strong>
                <span>Strong</span>
              </div>

              <div>
                <strong>80%</strong>
              </div>

            </div>

            <div className="skill-progress">
              <div
                className="skill-progress-fill"
                style={{ width: "80%" }}
              ></div>
            </div>

            <p>
              You already have a good foundation in programming.
            </p>

          </div>


          {/* Skill 2 */}
          <div className="skill-item">

            <div className="skill-item-top">

              <div>
                <strong>Problem Solving</strong>
                <span>Good</span>
              </div>

              <div>
                <strong>70%</strong>
              </div>

            </div>

            <div className="skill-progress">
              <div
                className="skill-progress-fill"
                style={{ width: "70%" }}
              ></div>
            </div>

            <p>
              Practice coding problems and algorithmic thinking
              to improve this skill.
            </p>

          </div>


          {/* Skill 3 */}
          <div className="skill-item">

            <div className="skill-item-top">

              <div>
                <strong>Database Management</strong>
                <span>Developing</span>
              </div>

              <div>
                <strong>55%</strong>
              </div>

            </div>

            <div className="skill-progress">
              <div
                className="skill-progress-fill"
                style={{ width: "55%" }}
              ></div>
            </div>

            <p>
              Strengthen your SQL and database design knowledge.
            </p>

          </div>


          {/* Skill 4 */}
          <div className="skill-item">

            <div className="skill-item-top">

              <div>
                <strong>Web Development</strong>
                <span>Developing</span>
              </div>

              <div>
                <strong>50%</strong>
              </div>

            </div>

            <div className="skill-progress">
              <div
                className="skill-progress-fill"
                style={{ width: "50%" }}
              ></div>
            </div>

            <p>
              Improve your knowledge of frontend and backend
              web development.
            </p>

          </div>


          {/* Skill 5 */}
          <div className="skill-item">

            <div className="skill-item-top">

              <div>
                <strong>Communication</strong>
                <span>Needs Improvement</span>
              </div>

              <div>
                <strong>40%</strong>
              </div>

            </div>

            <div className="skill-progress">
              <div
                className="skill-progress-fill"
                style={{ width: "40%" }}
              ></div>
            </div>

            <p>
              Improve technical communication, presentation
              and teamwork skills.
            </p>

          </div>

        </div>


        {/* Skills to Learn */}
        <div className="learning-section">

          <div className="learning-heading">

            <div className="learning-icon">
              🚀
            </div>

            <div>
              <h2>
                Recommended Skills to Learn
              </h2>

              <p>
                Focus on these skills to strengthen your
                career profile.
              </p>
            </div>

          </div>


          <div className="learning-grid">

            <div className="learning-card">
              <div>🐍</div>
              <h3>Python</h3>
              <p>
                Learn Python programming and problem solving.
              </p>
            </div>

            <div className="learning-card">
              <div>🗄️</div>
              <h3>SQL</h3>
              <p>
                Learn databases, queries and data management.
              </p>
            </div>

            <div className="learning-card">
              <div>⚛️</div>
              <h3>React</h3>
              <p>
                Build modern interactive web applications.
              </p>
            </div>

            <div className="learning-card">
              <div>🔧</div>
              <h3>Git & GitHub</h3>
              <p>
                Learn version control and collaborative development.
              </p>
            </div>

          </div>

        </div>


        {/* Roadmap CTA */}
        <div className="skill-gap-cta">

          <div>

            <h2>
              Ready to build your roadmap?
            </h2>

            <p>
              Follow a structured learning path from
              beginner skills to career-ready skills.
            </p>

          </div>

          <Link
            to="/career-roadmap"
            className="btn login-button btn-lg"
          >
            View Career Roadmap →
          </Link>

        </div>


        {/* Back */}
        <div className="text-center mt-5">

          <Link
            to="/recommendations"
            className="back-home"
          >
            ← Back to Recommendations
          </Link>

        </div>

      </div>

    </div>
  );
}

export default SkillGap;