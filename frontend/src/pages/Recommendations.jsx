import { Link } from "react-router-dom";

function Recommendations() {
  return (
    <div className="recommendations-page">

      {/* Header */}
      <div className="recommendations-header">
        <div className="container">

          <div className="d-flex justify-content-between align-items-center">

            <Link to="/" className="recommendations-brand">
              🎯 CareerGuide
            </Link>

            <span className="recommendations-step">
              Career Analysis • Step 4
            </span>

          </div>

        </div>
      </div>


      {/* Main Content */}
      <div className="container recommendations-container">

        {/* Intro */}
        <div className="recommendations-intro">

          <span className="login-badge">
            CAREER RECOMMENDATIONS
          </span>

          <h1>
            Your career
            <span> possibilities.</span>
          </h1>

          <p>
            Based on your academic interests, skills and
            preferences, here are some career pathways you
            can explore.
          </p>

        </div>


        {/* Main Recommendation */}
        <div className="top-recommendation">

          <div className="recommendation-icon">
            💻
          </div>

          <div className="recommendation-content">

            <span className="recommendation-label">
              RECOMMENDED CAREER PATH
            </span>

            <h2>
              Software Development
            </h2>

            <p>
              A technology-focused career path involving
              programming, software development, problem
              solving and application development.
            </p>

            <div className="recommendation-tags">
              <span>Programming</span>
              <span>Problem Solving</span>
              <span>Technology</span>
            </div>

          </div>

          <div className="recommendation-match">
            <strong>High</strong>
            <span>Profile Match</span>
          </div>

        </div>


        {/* Other Career Options */}
        <div className="section-heading">

          <div>
            <h2>Other Career Options</h2>

            <p>
              Explore additional careers that match your
              interests and skills.
            </p>
          </div>

        </div>


        <div className="row g-4">

          {/* Career 1 */}
          <div className="col-md-4">

            <div className="career-card">

              <div className="career-card-icon">
                📊
              </div>

              <h3>
                Data Analyst
              </h3>

              <p>
                Analyze data, identify patterns and support
                business decisions using analytical tools.
              </p>

              <div className="career-skills">
                <span>Python</span>
                <span>SQL</span>
                <span>Analytics</span>
              </div>

              <Link
                to="/skill-gap"
                className="career-link"
              >
                View Skills →
              </Link>

            </div>

          </div>


          {/* Career 2 */}
          <div className="col-md-4">

            <div className="career-card">

              <div className="career-card-icon">
                🤖
              </div>

              <h3>
                AI / ML Engineer
              </h3>

              <p>
                Work with machine learning algorithms and
                intelligent systems to solve real-world problems.
              </p>

              <div className="career-skills">
                <span>Python</span>
                <span>ML</span>
                <span>Statistics</span>
              </div>

              <Link
                to="/skill-gap"
                className="career-link"
              >
                View Skills →
              </Link>

            </div>

          </div>


          {/* Career 3 */}
          <div className="col-md-4">

            <div className="career-card">

              <div className="career-card-icon">
                🌐
              </div>

              <h3>
                Web Developer
              </h3>

              <p>
                Design and develop modern websites and
                web applications for different users.
              </p>

              <div className="career-skills">
                <span>HTML</span>
                <span>React</span>
                <span>JavaScript</span>
              </div>

              <Link
                to="/skill-gap"
                className="career-link"
              >
                View Skills →
              </Link>

            </div>

          </div>

        </div>


        {/* Why These Careers */}
        <div className="recommendation-details">

          <div className="detail-card">

            <div className="detail-icon">
              🧠
            </div>

            <div>
              <h3>
                Why these careers?
              </h3>

              <p>
                These career areas are connected with skills
                such as logical thinking, problem solving,
                technology interest and analytical thinking.
              </p>
            </div>

          </div>


          <div className="detail-card">

            <div className="detail-icon">
              📈
            </div>

            <div>
              <h3>
                Skills to develop
              </h3>

              <p>
                Programming, database management, data
                analysis, communication and problem-solving
                skills can strengthen your career profile.
              </p>
            </div>

          </div>

        </div>


        {/* Next Steps */}
        <div className="next-steps">

          <h2>
            Continue your career journey
          </h2>

          <p>
            Explore the skills required and create a
            personalized roadmap for your chosen career.
          </p>

          <div className="next-step-buttons">

            <Link
              to="/skill-gap"
              className="btn login-button btn-lg"
            >
              View Skill Gap →
            </Link>

            <Link
              to="/career-roadmap"
              className="btn roadmap-button btn-lg"
            >
              Career Roadmap →
            </Link>

          </div>

        </div>


        {/* Back */}
        <div className="text-center mt-5">

          <Link
            to="/assessment"
            className="back-home"
          >
            ← Retake Assessment
          </Link>

        </div>

      </div>

    </div>
  );
}

export default Recommendations;