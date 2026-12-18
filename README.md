# 🚀 TalentFlow AI – Intelligent HR & Recruitment Platform

**TalentFlow AI** is a full-stack, AI-powered HR management platform designed to simplify recruitment, employee management, learning, and organizational workflows. It combines modern web technologies with Generative AI to help companies make smarter hiring and workforce-development decisions.

The platform includes AI-assisted recruitment, employee and company workspaces, intelligent HR assistance, and multi-tenant organization management.

## ✨ Key Features

### 1. AI-Powered Recruitment
- AI-assisted resume analysis and candidate evaluation.
- Intelligent candidate-job matching.
- Recruitment workflow support.
- AI-generated insights to assist hiring decisions.

### 2. Learning Intelligence
- Personalized learning recommendations.
- Skill-gap identification.
- AI-assisted learning guidance.
- Employee skill-development insights.

### 3. AI HR Assistant
- Conversational HR assistance powered by Gemini.
- Retrieval-Augmented Generation (RAG) using a knowledge base.
- Context-aware responses to HR-related questions.
- Centralized employee support.

### 4. Company Workspace
- Dedicated company workspace.
- Organization-level management.
- Company-specific workspace operations.
- Tenant-related data management.

### 5. Multi-Tenant Architecture
- Organization-aware backend services.
- Tenant management and migration support.
- Separation of company-level data and workflows.
- Scalable foundation for multiple organizations.

## 🏗️ System Architecture

```text
                  ┌──────────────────────┐
                  │        Users         │
                  │   HR / Employees     │
                  └──────────┬───────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │   React Frontend     │
                  │     Vite + CSS       │
                  └──────────┬───────────┘
                             │ REST API
                             ▼
                  ┌──────────────────────┐
                  │  Node.js + Express   │
                  │     Backend API      │
                  └──────┬─────────┬─────┘
                         │         │
               ┌─────────▼───┐  ┌──▼─────────────┐
               │   MongoDB   │  │  FastAPI AI    │
               │  Database   │  │    Service     │
               └─────────────┘  └──────┬─────────┘
                                       │
                              ┌────────▼────────┐
                              │   Gemini API    │
                              │   LLM + RAG     │
                              └─────────────────┘

                  Docker Containerization
                  GitHub Actions CI/CD
```

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| AI Service | Python, FastAPI |
| Generative AI | Google Gemini API |
| AI Architecture | LLM, RAG |
| Database | MongoDB |
| Containerization | Docker, Docker Compose |
| Version Control | Git, GitHub |
| CI/CD | GitHub Actions |

## 📁 Project Structure

```text
TalentFlow-AI/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   └── CompanyWorkspace.jsx
│   │   ├── services/
│   │   └── styles.css
│   ├── Dockerfile
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   └── company.js
│   │   ├── services/
│   │   │   └── tenantMigration.js
│   │   └── server.js
│   ├── Dockerfile
│   └── package.json
│
├── ai-service/
│   ├── app/
│   ├── knowledge_base/
│   ├── Dockerfile
│   └── requirements.txt
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

*Note: The structure above highlights the main application modules; additional files and folders may exist.*

## ⚙️ Getting Started

### Prerequisites

Install the following:

- Node.js
- Python 3.12+
- Docker Desktop
- Git
- MongoDB database
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/Ashwani-kmr77/Talentflow-AI.git
cd TalentFlow-AI
```

### 2. Configure Environment Variables

Create your local environment file:

```bash
cp .env.example .env
```

On Windows, you can also create `.env` manually in the project root.

Configure the required credentials using the variable names defined in `.env.example`.

Typical configuration includes:

```env
MONGO_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_configured_gemini_model
JWT_SECRET=your_long_random_secret
AI_SERVICE_TOKEN=your_shared_ai_service_token
```

**Important:** Never commit `.env` or expose database credentials, API keys, or authentication secrets on GitHub.

### 3. Run with Docker Compose

From the project root:

```bash
docker compose up --build -d
```

Check running containers:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs -f
```

Stop the application:

```bash
docker compose down
```

### 4. Access the Application

| Service | Local URL |
|---|---|
| Frontend | http://localhost:5174 |
| Backend API | http://localhost:5001 |
| AI Service API Docs | http://localhost:8001/docs |

The frontend communicates with the backend, while the backend communicates with the AI service through the Docker network.

## 🔐 Environment & Security

- Store sensitive credentials in environment variables.
- Use strong JWT secrets.
- Protect communication between backend and AI service using a shared service token.
- Keep `.env` excluded from Git.
- Apply authentication and authorization to protected organization and company operations.

## 🐳 Docker & CI/CD

Docker Compose coordinates the application's three main services:

1. **Frontend:** React application.
2. **Backend:** Node.js and Express API.
3. **AI Service:** Python FastAPI application.

A GitHub Actions CI/CD workflow can be used to automate:

- Code validation.
- Build checks.
- Automated testing.
- Docker image builds.
- Deployment workflows.

## 🎯 Project Objectives

- Simplify recruitment and HR operations.
- Use Generative AI to improve HR assistance.
- Support intelligent employee learning and development.
- Provide organization-level workspace management.
- Build a scalable multi-tenant application architecture.

## 👨‍💻 Author

**Ashwani Kumar**

B.Tech – Computer Science and Engineering

GitHub: https://github.com/Ashwani-kmr77

---

⭐ If you find this project interesting, consider giving the repository a star!
