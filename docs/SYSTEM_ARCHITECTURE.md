# TalentFlow AI — System Architecture

```mermaid
flowchart TB
  HR[HR / Employee] --> UI[React + Vite Dashboard]
  UI --> API[Node.js + Express REST API]
  API --> DB[(MongoDB Atlas)]
  API --> AI[Python FastAPI AI Service]
  AI --> GEM[Google Gemini API]
  AI --> KB[HR Policy Knowledge Base]
  API --> UP[Resume PDF upload and parsing]
```

React never receives the Gemini API key. The Node API authenticates users and owns database access. FastAPI performs AI tasks. The RAG assistant retrieves relevant local policy passages before asking Gemini to draft a grounded answer. CI is defined in `.github/workflows/ci.yml`; Docker Compose runs the three application services for local development.
