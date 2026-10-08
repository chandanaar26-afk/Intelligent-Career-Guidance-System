import { Link } from "react-router-dom";
import { useState } from "react";

function CareerRoadmap() {
  const [completedStages, setCompletedStages] = useState([]);

  const roadmap = [
    {
      number: 1,
      icon: "📚",
      title: "Build the Foundation",
      duration: "1–2 Months",
      description:
        "Start with programming fundamentals and strengthen your problem-solving ability.",
      skills: ["Programming Basics", "Python / Java", "Problem Solving", "Logical Thinking"],
      project: "Build a simple Student Management System"
    },
    {
      number: 2,
      icon: "🧠",
      title: "Learn Core Technical Skills",
      duration: "2–3 Months",
      description:
        "Develop the core technical knowledge required for software development.",
      skills: ["Data Structures", "Algorithms", "SQL", "Database Management"],
      project: "Build a Library Management System"
    },
    {
      number: 3,
      icon: "💻",
      title: "Develop Real Projects",
      duration: "2–3 Months",
      description:
        "Apply your knowledge by developing practical web and software projects.",
      skills: ["HTML & CSS", "JavaScript", "React", "Backend Development"],
      project: "Build a Full-Stack Web Application"
    },
    {
      number: 4,
      icon: "🚀",
      title: "Build Your Professional Profile",
      duration: "1–2 Months",
      description:
        "Prepare yourself for internships and entry-level software development opportunities.",
      skills: ["Git & GitHub", "Resume", "Portfolio", "Communication"],
      project: "Create a GitHub portfolio with 2–3 projects"
    },
    {
      number: 5,
      icon: "🎯",
      title: "Career Preparation",
      duration: "Ongoing",
      description:
        "Prepare for interviews and start applying for internships and suitable career opportunities.",
      skills: ["DSA Practice", "Technical Interviews", "Aptitude", "Mock Interviews"],
      project: "Complete interview preparation and apply for opportunities"
    }
  ];

  const toggleStage = (number) => {
    setCompletedStages((previous) =>
      previous.includes(number)
        ? previous.filter((item) => item !== number)
        : [...previous, number]
    );
  };

  const progress = Math.round(
    (completedStages.length / roadmap.length) * 100
  );

  return (
    <div className="roadmap-page">

      <div className="roadmap-header">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center">
            <Link to="/" className="roadmap-brand">
              🎯 CareerGuide
            </Link>

            <span className="roadmap-step">
              Career Roadmap • Step 6
            </span>
          </div>
        </div>
      </div>

      <div className="container roadmap-container">

        <div className="roadmap-intro">
          <span className="login-badge">
            PERSONALIZED CAREER ROADMAP
          </span>

          <h1>
            Your path to a
            <span> successful career.</span>
          </h1>

          <p>
            Follow this structured roadmap to build your technical skills,
            complete projects and prepare for your career.
          </p>
        </div>

        <div className="roadmap-career-card">
          <div className="roadmap-career-icon">
            💻
          </div>

          <div>
            <span>YOUR TARGET CAREER</span>
            <h2>Software Developer</h2>
            <p>
              Technology • Programming • Problem Solving
            </p>
          </div>
        </div>

        <div className="roadmap-progress-card">

          <div className="roadmap-progress-top">
            <div>
              <h3>Your Roadmap Progress</h3>
              <p>
                Complete each stage as you progress toward your career goal.
              </p>
            </div>

            <strong>{progress}%</strong>
          </div>

          <div className="roadmap-progress">
            <div
              className="roadmap-progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          <div className="roadmap-progress-text">
            {completedStages.length} of {roadmap.length} stages completed
          </div>

        </div>

        <div className="roadmap-list">

          {roadmap.map((stage) => {

            const completed = completedStages.includes(stage.number);

            return (
              <div
                key={stage.number}
                className={`roadmap-stage ${
                  completed ? "completed" : ""
                }`}
              >

                <div className="roadmap-stage-number">
                  {completed ? "✓" : stage.number}
                </div>

                <div className="roadmap-stage-content">

                  <div className="roadmap-stage-top">

                    <div className="roadmap-stage-title">

                      <div className="roadmap-stage-icon">
                        {stage.icon}
                      </div>

                      <div>
                        <span>
                          STAGE {stage.number}
                        </span>

                        <h2>{stage.title}</h2>
                      </div>

                    </div>

                    <span className="roadmap-duration">
                      ⏱ {stage.duration}
                    </span>

                  </div>

                  <p className="roadmap-description">
                    {stage.description}
                  </p>

                  <div className="roadmap-skills">

                    <h4>Skills to Learn</h4>

                    <div>
                      {stage.skills.map((skill) => (
                        <span key={skill}>
                          {skill}
                        </span>
                      ))}
                    </div>

                  </div>

                  <div className="roadmap-project">

                    <strong>🛠 Recommended Project</strong>

                    <p>{stage.project}</p>

                  </div>

                  <button
                    type="button"
                    className={`roadmap-complete-button ${
                      completed ? "completed-button" : ""
                    }`}
                    onClick={() => toggleStage(stage.number)}
                  >
                    {completed
                      ? "✓ Stage Completed"
                      : "Mark Stage as Complete"}
                  </button>

                </div>

              </div>
            );
          })}

        </div>

        <div className="roadmap-bottom">

          <div>
            <h2>Keep building your future 🚀</h2>

            <p>
              Consistent learning, practical projects and continuous
              improvement will help you move toward your career goal.
            </p>
          </div>

          <div className="roadmap-buttons">

            <Link
              to="/skill-gap"
              className="btn btn-outline-light btn-lg"
            >
              ← Skill Gap
            </Link>

            <Link
              to="/"
              className="btn login-button btn-lg"
            >
              Back to Home
            </Link>

          </div>

        </div>

      </div>
    </div>
  );
}

export default CareerRoadmap;