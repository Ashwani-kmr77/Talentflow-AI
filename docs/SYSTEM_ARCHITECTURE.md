# System architecture

```text
Browser (React + Vite)
        |
        | JWT session
        v
Node.js + Express API
        |
        +---- Authentication: User -> Company (tenantId)
        |
        +---- Tenant isolation middleware / tenant-scoped queries
        |          |
        |          +---- MongoDB: Company, User, Job, Candidate,
        |          |               Employee, Leave, LearningPath,
        |          |               Conversation, Workflow
        |
        +---- Python FastAPI AI service
                   |
                   +---- Gemini API
                   +---- Resume parsing / matching / RAG / learning
```

## Multi-company behavior

- A first-time company owner registers a new company workspace and becomes `admin`.
- Additional HR users register with a company invite code and become `hr` members of that workspace.
- Each user is associated with one company through `User.tenantId`.
- The API reads tenant identity from the authenticated user record. It never trusts a tenant ID supplied by the browser.
- All company records are filtered by that tenant ID. A user from Company A cannot read or update Company B's jobs, candidates, employees, leaves, learning paths or workflows by guessing record IDs.
