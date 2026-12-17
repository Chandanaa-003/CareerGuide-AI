# CareerGuide AI

**CareerGuide AI** is a full-stack, AI-powered career mentorship platform built for students and fresh graduates. It acts as a personal career counsellor, learning roadmap generator, and placement preparation assistant.

## Key Features
- **AI Career Mentor Chatbot:** Context-aware guidance across technology, engineering, business, government jobs, and higher education, with session history and suggested starter questions.
- **Personalized Career Assessment:** Evaluates education, interests, strengths, skills, and work preferences to generate compatibility scores and tailored career explanations.
- **Learning Roadmap Generator:** Creates beginner-to-advanced weekly/monthly plans with tools, certifications, portfolio projects, free resources, and interactive milestone tracking.
- **Placement Preparation Suite:** Includes a DSA/Core CS/Aptitude/HR checklist, AI Mock Interview Simulator with feedback, Resume Improvement Analyzer (ATS score + action items), and curated Technical & HR Q&A.
- **Verified Career Opportunities:** Curated directory of trusted internship/job portals, hackathons, open-source programs, and free certifications—with bookmarking to the Dashboard (no fabricated job listings).
- **Interactive Dashboard:** Skill progress charts (Recharts), placement readiness metrics, recommended career paths, active roadmap progress, saved opportunities, and recent chat history.

## Tech Stack
- **Frontend:** React, Vite, TypeScript, Tailwind CSS, Recharts, Framer Motion, Lucide Icons
- **Backend:** Python, FastAPI, SQLAlchemy, SQLite (or PostgreSQL via `DATABASE_URL`), JWT Authentication (`PyJWT` + `bcrypt`)
- **AI:** Google Gemini API (`google-genai`) via `GEMINI_API_KEY` environment variable (includes an intelligent fallback mode if no API key is configured yet)

## Project Structure
```text
careerAI/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── auth.py
│   │   ├── routers/
│   │   │   ├── auth.py
│   │   │   ├── chat.py
│   │   │   ├── assessment.py
│   │   │   ├── roadmap.py
│   │   │   ├── placement.py
│   │   │   ├── opportunities.py
│   │   │   └── dashboard.py
│   │   └── services/
│   │       ├── ai_service.py
│   │       └── seed_service.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/client.ts
│   │   ├── components/
│   │   ├── context/AuthContext.tsx
│   │   ├── pages/
│   │   └── types/index.ts
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## Setup Instructions

### 1. Backend Setup
```powershell
cd backend
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
copy .env.example .env
```
Edit `backend/.env` and set your `GEMINI_API_KEY` and `JWT_SECRET_KEY`.

Start the FastAPI server:
```powershell
.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```
API docs are available at `http://127.0.0.1:8000/docs`.

### 2. Frontend Setup
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### 3. Demo Account
On the login screen, click **"Try Demo Student Account"** or sign in with:
- **Email:** `demo@careerguide.ai`
- **Password:** `Demo@123`
