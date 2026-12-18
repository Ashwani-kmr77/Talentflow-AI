# TalentFlow AI — Intelligent HR Management Platform

A full-stack HR operations demo built with React + Vite, Node.js + Express, MongoDB, Python + FastAPI, and Google's Gemini API.

## Included modules

- **Recruitment / ATS:** create jobs, upload PDF resumes, extract structured candidate profiles, compare job-required skills, and view explainable match scores. A human HR reviewer remains responsible for every shortlist or rejection.
- **Learning intelligence:** generate role-based learning paths and quizzes.
- **People intelligence:** employee directory and department-level workforce analytics.
- **Employee experience:** leave requests and a policy assistant grounded in the local HR knowledge-base documents.
- **Workflow automation:** create workflow tasks and generate interview-planning suggestions.

This is a working portfolio MVP, not a production-certified HRIS. Before real employee or candidate data is used, add legal/privacy review, retention controls, audit logging, stronger access policies, backups, monitoring, and security testing. Do not use protected traits or AI output as the sole basis for employment decisions.

## Requirements

- Docker Desktop (recommended), or Node.js 20+ and Python 3.11+
- MongoDB Atlas connection string
- Gemini API key from Google AI Studio (optional for non-AI CRUD; required for live Gemini features)

## 1. Configure credentials

Copy `.env.example` to `.env` in this project root and set


The default model is configurable with `GEMINI_MODEL`. The sample default is `gemini-3.5-flash-lite`; check the model and quota available to your own AI Studio project. Never commit `.env` or place the Gemini key in the React frontend.

## 2. Run with Docker (recommended)

```powershell
Copy-Item .env.example .env
# Open .env and paste MONGO_URI and GEMINI_API_KEY
docker compose up --build
```

Git Bash users can use `cp .env.example .env` instead of `Copy-Item`.

Open:

- Frontend: http://localhost:5173
- Backend health: http://localhost:5000/api/health
- AI service health: http://localhost:8000/health

Docker Compose starts the frontend, Node API, and Python AI service. MongoDB is expected to be hosted by the MongoDB URI you provide; no local MongoDB container is required.

## 3. Demo login and data

On first startup, the backend creates a demo HR administrator and sample jobs, candidates, employees, and workflow tasks if the database is empty.

- Email: `admin@talentflow.demo`
- Password: `ChangeMe123!`

Change this password immediately and replace the development JWT secret before exposing the app outside your computer. Demo records are fictional.

## 4. Run without Docker

Open three terminals from the project root.

**Terminal 1 — backend**

```powershell
cd backend
npm install
npm run dev
```

**Terminal 2 — AI service**

```bash
cd ai-service
python -m venv .venv
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
# Windows CMD: .venv\\Scripts\\activate.bat
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 3 — frontend**

```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0
```

The services read the root `.env` file when running locally. The frontend uses `http://localhost:5000/api` by default.

## 5. Useful API routes

All routes except `/api/health` and auth register/login require `Authorization: Bearer <token>`.

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Register employee account |
| GET | `/api/auth/me` | Current user |
| GET | `/api/dashboard/summary` | Dashboard metrics |
| GET/POST | `/api/jobs` | List/create jobs |
| GET | `/api/candidates` | List candidates |
| POST | `/api/candidates/upload` | Upload and parse PDF resume |
| PATCH | `/api/candidates/:id/status` | Update candidate review status |
| GET/POST | `/api/employees` | List/create employees |
| GET/POST | `/api/leaves` | List/request leave |
| POST | `/api/learning/path` | Generate learning path |
| POST | `/api/learning/quiz` | Generate quiz |
| POST | `/api/chat` | HR policy RAG assistant |
| GET | `/api/analytics/people` | People analytics |
| GET/POST | `/api/workflows` | List/create workflow |
| POST | `/api/workflows/interview-assist` | AI interview-planning helper |

FastAPI's interactive docs are at http://localhost:8000/docs.

## 6. Architecture notes

- React talks only to the Node API.
- Node owns authentication, authorization, MongoDB persistence, validation, and HR business rules.
- Node calls FastAPI for Gemini-powered capabilities. The Gemini key is server-side only.
- The policy assistant uses a small lexical retrieval layer over `ai-service/knowledge_base/` before generating an answer. Add your company-approved `.md` or `.txt` policy files there. This is retrieval-augmented generation (RAG), not a general internet search engine.
- Resume matching is a transparent skill-overlap score with a short Gemini explanation. It intentionally ignores age, gender, religion, caste, photo, and other protected or irrelevant personal attributes.
- `.github/workflows/ci.yml` runs backend syntax checks, frontend build, and Python tests on pushes and pull requests.

## 7. Before deployment

Set strong `JWT_SECRET`, `CORS_ORIGIN`, and an internal service authentication mechanism; use HTTPS; store uploads in private object storage; scan files; apply rate limits; add audit logs; configure MongoDB least-privilege credentials; and review applicable employment, privacy, and AI regulations. The Docker Compose file is for local development, not hardened production deployment.
