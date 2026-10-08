import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import StudentLogin from "./pages/StudentLogin";
import StudentRegister from "./pages/StudentRegister";
import EducationSelection from "./pages/EducationSelection";
import After10th from "./pages/After10th";
import After12th from "./pages/After12th";
import Assessment from "./pages/Assessment";
import Recommendations from "./pages/Recommendations";
import SkillGap from "./pages/SkillGap";
import CareerRoadmap from "./pages/CareerRoadmap";

function Home() {
  return (
    <div className="career-app">

      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark fixed-top custom-navbar">
        <div className="container">

          <Link className="navbar-brand fw-bold" to="/">
            <span className="brand-icon">🎯</span>
            CareerGuide
          </Link>

          <div className="d-flex gap-2">

            <Link
              to="/student-login"
              className="btn btn-light btn-sm px-3"
            >
              Student Login
            </Link>

            <button className="btn btn-outline-light btn-sm px-3">
              Admin Login
            </button>

          </div>

        </div>
      </nav>


      {/* Hero */}
      <section className="hero-section">

        <div className="container">

          <div className="row align-items-center min-vh-100">

            <div className="col-lg-7">

              <div className="hero-badge mb-3">
                ✨ Intelligent Career Guidance
              </div>

              <h1 className="hero-title">
                Discover Your
                <span> Right Career Path</span>
              </h1>

              <p className="hero-description">
                Make smarter education and career decisions with
                personalized guidance based on your academic
                performance, interests, skills and goals.
              </p>

              <div className="d-flex flex-wrap gap-3 mt-4">

                <Link
                  to="/student-login"
                  className="btn btn-primary btn-lg px-4 hero-button"
                >
                  Get Started →
                </Link>

                <a
                  href="#pathways"
                  className="btn btn-outline-light btn-lg px-4"
                >
                  Explore Pathways
                </a>

              </div>

              <div className="hero-stats mt-5">

                <div>
                  <h4>10th+</h4>
                  <small>Education Guidance</small>
                </div>

                <div>
                  <h4>12th+</h4>
                  <small>Career Pathways</small>
                </div>

                <div>
                  <h4>AI</h4>
                  <small>Smart Recommendations</small>
                </div>

              </div>

            </div>


            <div className="col-lg-5 mt-5 mt-lg-0">

              <div className="career-card">

                <div className="card-icon">
                  🚀
                </div>

                <h3>Build Your Future</h3>

                <p>
                  Explore education pathways and discover careers
                  that match your interests and strengths.
                </p>


                <div className="career-mini-card">

                  <span>🎓</span>

                  <div>
                    <strong>After 10th</strong>
                    <small>Choose your next pathway</small>
                  </div>

                </div>


                <div className="career-mini-card">

                  <span>💼</span>

                  <div>
                    <strong>After 12th</strong>
                    <small>Explore higher education & careers</small>
                  </div>

                </div>


                <div className="career-mini-card">

                  <span>🤖</span>

                  <div>
                    <strong>AI Recommendations</strong>
                    <small>Personalized career guidance</small>
                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* Pathways */}
      <section id="pathways" className="pathways-section">

        <div className="container">

          <div className="text-center mb-5">

            <span className="section-label">
              EXPLORE YOUR OPTIONS
            </span>

            <h2 className="section-title">
              Where Are You In Your Journey?
            </h2>

            <p className="section-description">
              Choose your current education level and explore
              suitable academic and career pathways.
            </p>

          </div>


          <div className="row g-4">

            <div className="col-md-6">

              <div className="pathway-card">

                <div className="pathway-icon blue">
                  🎓
                </div>

                <span className="pathway-number">
                  PATHWAY 01
                </span>

                <h3>After 10th</h3>

                <p>
                  Explore PUC, Diploma, ITI and vocational
                  pathways based on your interests and strengths.
                </p>

                <ul>
                  <li>Science / Commerce / Arts</li>
                  <li>Diploma Programs</li>
                  <li>ITI & Skill Programs</li>
                </ul>

                <Link
                  to="/student-login"
                  className="pathway-link"
                >
                  Explore After 10th →
                </Link>

              </div>

            </div>


            <div className="col-md-6">

              <div className="pathway-card purple">

                <div className="pathway-icon purple-icon">
                  💼
                </div>

                <span className="pathway-number">
                  PATHWAY 02
                </span>

                <h3>After 12th</h3>

                <p>
                  Discover degree courses and career pathways
                  according to your stream, interests and goals.
                </p>

                <ul>
                  <li>Engineering & Technology</li>
                  <li>Science & Computer Applications</li>
                  <li>Commerce, Management & Humanities</li>
                </ul>

                <Link
                  to="/student-login"
                  className="pathway-link purple-link"
                >
                  Explore After 12th →
                </Link>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* Features */}
      <section className="features-section">

        <div className="container">

          <div className="text-center mb-5">

            <span className="section-label">
              HOW IT WORKS
            </span>

            <h2 className="section-title">
              Your Career Journey Starts Here
            </h2>

          </div>


          <div className="row g-4">

            <div className="col-md-4">

              <div className="feature-card">

                <div className="feature-icon">
                  📝
                </div>

                <h4>Assessment</h4>

                <p>
                  Understand your interests, skills, academic
                  strengths and preferences.
                </p>

              </div>

            </div>


            <div className="col-md-4">

              <div className="feature-card">

                <div className="feature-icon">
                  🤖
                </div>

                <h4>Smart Analysis</h4>

                <p>
                  Analyze your profile to identify relevant
                  education and career pathways.
                </p>

              </div>

            </div>


            <div className="col-md-4">

              <div className="feature-card">

                <div className="feature-icon">
                  🗺️
                </div>

                <h4>Career Roadmap</h4>

                <p>
                  Get a structured roadmap showing courses,
                  skills and possible career directions.
                </p>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* Footer */}
      <footer className="footer">

        <div className="container text-center">

          <h5>
            🎯 CareerGuide
          </h5>

          <p>
            Intelligent Career Guidance System
          </p>

          <small>
            © 2026 Intelligent Career Guidance System
          </small>

        </div>

      </footer>

    </div>
  );
}


function App() {

  return (

    <BrowserRouter>

      <Routes>

        {/* Home */}
        <Route
          path="/"
          element={<Home />}
        />


        {/* Student Login */}
        <Route
          path="/student-login"
          element={<StudentLogin />}
        />


        {/* Student Registration */}
        <Route
          path="/student-register"
          element={<StudentRegister />}
        />


        {/* Education Selection */}
        <Route
          path="/education-selection"
          element={<EducationSelection />}
        />


        {/* After 10th */}
        <Route
          path="/after-10th"
          element={<After10th />}
        />


        {/* After 12th */}
        <Route
          path="/after-12th"
          element={<After12th />}
        />
        <Route
  path="/assessment"
  element={<Assessment />}
/>

<Route path="/recommendations" element={<Recommendations />} />
<Route
  path="/skill-gap"
  element={<SkillGap />}
/>
<Route path="/career-roadmap" element={<CareerRoadmap />} />


      </Routes>

    </BrowserRouter>

  );
}


export default App;