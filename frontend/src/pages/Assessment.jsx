import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { useState } from "react";

function Assessment() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const pathway = searchParams.get("pathway") || "general";

  const [formData, setFormData] = useState({
    mathematics: "",
    science: "",
    languages: "",
    interests: [],
    skills: [],
    workStyle: "",
    careerGoal: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleCheckbox = (category, value) => {
    setFormData((previous) => {

      const currentValues = previous[category];

      if (currentValues.includes(value)) {
        return {
          ...previous,
          [category]: currentValues.filter(
            (item) => item !== value
          )
        };
      }

      return {
        ...previous,
        [category]: [...currentValues, value]
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const assessmentData = {
      pathway,
      ...formData
    };

    localStorage.setItem(
      "careerAssessment",
      JSON.stringify(assessmentData)
    );

    navigate("/recommendations");
  };

  return (
    <div className="assessment-page">

      <div className="assessment-header">
        <div className="container">

          <div className="d-flex justify-content-between align-items-center">

            <Link to="/" className="assessment-brand">
              🎯 CareerGuide
            </Link>

            <span className="assessment-step">
              Assessment • Step 3
            </span>

          </div>

        </div>
      </div>


      <div className="container assessment-container">

        <div className="assessment-intro">

          <span className="login-badge">
            PERSONALIZED ASSESSMENT
          </span>

          <h1>
            Tell us about
            <span> yourself.</span>
          </h1>

          <p>
            Answer these questions based on your academic
            performance, interests, skills and career goals.
          </p>

        </div>


        <form onSubmit={handleSubmit}>

          {/* Academic Performance */}

          <div className="assessment-card">

            <div className="assessment-card-header">

              <div className="assessment-section-icon">
                📚
              </div>

              <div>
                <h3>Academic Performance</h3>

                <p>
                  Tell us about your academic strengths.
                </p>
              </div>

            </div>


            <div className="row g-4">

              <div className="col-md-4">

                <label className="form-label">
                  Mathematics
                </label>

                <select
                  name="mathematics"
                  value={formData.mathematics}
                  onChange={handleChange}
                  className="form-select form-select-lg"
                  required
                >

                  <option value="">
                    Select performance
                  </option>

                  <option value="Excellent">
                    Excellent
                  </option>

                  <option value="Good">
                    Good
                  </option>

                  <option value="Average">
                    Average
                  </option>

                  <option value="Needs Improvement">
                    Needs Improvement
                  </option>

                </select>

              </div>


              <div className="col-md-4">

                <label className="form-label">
                  Science
                </label>

                <select
                  name="science"
                  value={formData.science}
                  onChange={handleChange}
                  className="form-select form-select-lg"
                  required
                >

                  <option value="">
                    Select performance
                  </option>

                  <option value="Excellent">
                    Excellent
                  </option>

                  <option value="Good">
                    Good
                  </option>

                  <option value="Average">
                    Average
                  </option>

                  <option value="Needs Improvement">
                    Needs Improvement
                  </option>

                </select>

              </div>


              <div className="col-md-4">

                <label className="form-label">
                  Languages
                </label>

                <select
                  name="languages"
                  value={formData.languages}
                  onChange={handleChange}
                  className="form-select form-select-lg"
                  required
                >

                  <option value="">
                    Select performance
                  </option>

                  <option value="Excellent">
                    Excellent
                  </option>

                  <option value="Good">
                    Good
                  </option>

                  <option value="Average">
                    Average
                  </option>

                  <option value="Needs Improvement">
                    Needs Improvement
                  </option>

                </select>

              </div>

            </div>

          </div>


          {/* Interests */}

          <div className="assessment-card">

            <div className="assessment-card-header">

              <div className="assessment-section-icon">
                ❤️
              </div>

              <div>

                <h3>Your Interests</h3>

                <p>
                  Select the areas you enjoy.
                </p>

              </div>

            </div>


            <div className="interest-grid">

              {[
                ["Technology", "💻"],
                ["Science", "🔬"],
                ["Business", "📊"],
                ["Creativity & Design", "🎨"],
                ["Healthcare", "🩺"],
                ["Law & Social Sciences", "⚖️"]
              ].map(([interest, icon]) => (

                <label
                  className="interest-option"
                  key={interest}
                >

                  <input
                    type="checkbox"
                    checked={formData.interests.includes(interest)}
                    onChange={() =>
                      handleCheckbox("interests", interest)
                    }
                  />

                  <span>
                    {icon} {interest}
                  </span>

                </label>

              ))}

            </div>

          </div>


          {/* Skills */}

          <div className="assessment-card">

            <div className="assessment-card-header">

              <div className="assessment-section-icon">
                🧠
              </div>

              <div>

                <h3>Your Skills</h3>

                <p>
                  Select the skills you currently have.
                </p>

              </div>

            </div>


            <div className="interest-grid">

              {[
                "Problem Solving",
                "Logical Thinking",
                "Communication",
                "Programming",
                "Leadership",
                "Creativity"
              ].map((skill) => (

                <label
                  className="interest-option"
                  key={skill}
                >

                  <input
                    type="checkbox"
                    checked={formData.skills.includes(skill)}
                    onChange={() =>
                      handleCheckbox("skills", skill)
                    }
                  />

                  <span>
                    {skill}
                  </span>

                </label>

              ))}

            </div>

          </div>


          {/* Career Preferences */}

          <div className="assessment-card">

            <div className="assessment-card-header">

              <div className="assessment-section-icon">
                🎯
              </div>

              <div>

                <h3>Career Preferences</h3>

                <p>
                  Tell us about your preferred career environment.
                </p>

              </div>

            </div>


            <div className="row g-4">

              <div className="col-md-6">

                <label className="form-label">
                  Preferred Work Style
                </label>

                <select
                  name="workStyle"
                  value={formData.workStyle}
                  onChange={handleChange}
                  className="form-select form-select-lg"
                  required
                >

                  <option value="">
                    Select work style
                  </option>

                  <option value="Technology">
                    Working with Technology
                  </option>

                  <option value="People">
                    Working with People
                  </option>

                  <option value="Creative">
                    Creative Work
                  </option>

                  <option value="Research">
                    Research & Analysis
                  </option>

                  <option value="Business">
                    Business & Management
                  </option>

                </select>

              </div>


              <div className="col-md-6">

                <label className="form-label">
                  Career Goal
                </label>

                <select
                  name="careerGoal"
                  value={formData.careerGoal}
                  onChange={handleChange}
                  className="form-select form-select-lg"
                  required
                >

                  <option value="">
                    Select career goal
                  </option>

                  <option value="Technical">
                    High Technical Skills
                  </option>

                  <option value="Business">
                    Business & Entrepreneurship
                  </option>

                  <option value="Public Service">
                    Public Service
                  </option>

                  <option value="Creative">
                    Creative Career
                  </option>

                  <option value="Healthcare">
                    Healthcare
                  </option>

                </select>

              </div>

            </div>

          </div>


          <div className="assessment-submit">

            <button
              type="submit"
              className="btn login-button btn-lg px-5"
            >
              Get Career Recommendations →
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

export default Assessment;