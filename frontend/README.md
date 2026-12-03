# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
# Intelligent Career Guidance System (ICGS) — CareerGuide

An intelligent, machine-learning-powered career guidance platform that helps students, graduates, and working professionals explore suitable career pathways through personalized recommendations, skill gap analysis, and structured career preparation roadmaps.

## Project Overview

Choosing the right educational stream and career path can be challenging due to the large number of available opportunities and the lack of personalized guidance.

The **Intelligent Career Guidance System (ICGS)** addresses this challenge through a web-based platform that analyzes users' academic backgrounds, aptitude, interests, and work preferences to provide explainable career recommendations and personalized preparation guidance.

## Key Features

- **User Authentication:** Secure registration and login.
- **Career Assessment:** Structured assessment of aptitude, interests, academic background, and work preferences.
- **Intelligent Career Recommendations:** Machine-learning-based career pathway suggestions.
- **Skill Gap Analysis:** Identifies skills relevant to a selected career and areas requiring improvement.
- **Career Preparation Roadmap:** Personalized, five-stage career preparation guidance.
- **Progress Tracking:** Helps users monitor their career preparation activities.
- **Admin Dashboard:** Provides administrative access to system and model-related information.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React 19, Vite, Bootstrap 5 |
| Backend | Python, Flask |
| Database | MySQL |
| Machine Learning | Python, Scikit-learn |
| Authentication | JWT |
| Data Processing | Pandas, NumPy |

## System Architecture

The application follows a full-stack architecture:

1. **Frontend:** Provides the user interface and assessment workflow.
2. **Backend:** Handles application logic, authentication, and API requests.
3. **Machine Learning Engine:** Processes assessment information and generates career pathway predictions.
4. **Database:** Stores application data and user information.
5. **Recommendation and Guidance Modules:** Support skill gap analysis and career preparation roadmaps.

## Project Structure

```text
Intelligent-Career-Guidance-System/
│
├── backend/
│   ├── app.py
│   ├── ml_engine.py
│   ├── recommendation_engine.py
│   ├── assessment_bank.py
│   ├── db.py
│   ├── requirements.txt
│   └── models/
│
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
│
├── docs_assets/
│   └── diagrams/
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- MySQL Server
- Git

### 1. Clone the repository

```bash
git clone https://github.com/chandanaar26-afk/Intelligent-Career-Guidance-System.git
cd Intelligent-Career-Guidance-System
```

### 2. Backend setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the required database connection and application environment variables using your local configuration. Do not commit passwords, API keys, or secret values.

Start the Flask application using the project's configured entry point.

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local development URL displayed by Vite in your browser.

### 4. Database setup

- Start MySQL Server.
- Create and configure the database required by the application.
- Apply the database schema and migrations provided by the project.
- Configure the backend database connection locally.

## Machine Learning

The system uses a machine learning pipeline to analyze assessment responses and predict suitable career pathways.

The recommendation workflow considers factors such as:

- Academic background
- Cognitive aptitude
- Domain interests
- Work preferences
- Career aspirations

The resulting recommendations are intended to support informed career exploration rather than replace professional career counselling.

## Future Enhancements

- Expanded real-world assessment datasets.
- Additional career pathways and learning resources.
- Improved recommendation explainability.
- Cloud deployment and scalability improvements.
- Enhanced career guidance and chatbot capabilities.

## Project Information

**Project:** Intelligent Career Guidance System (ICGS) — CareerGuide  
**Department:** Master of Computer Applications (MCA)  
**Institution:** Acharya Institute of Technology, Bengaluru  
**Academic Year:** 2026–2027

## Repository

[GitHub Repository](https://github.com/chandanaar26-afk/Intelligent-Career-Guidance-System)

---

*Developed as an MCA major project.*