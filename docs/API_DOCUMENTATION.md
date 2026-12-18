# API Documentation

Use `Authorization: Bearer <JWT>` for protected routes. The backend API base is `/api`.

- `POST /auth/register` `{name,email,password}` — creates an employee account.
- `POST /auth/login` `{email,password}` — returns `{token,user}`.
- `GET /auth/me` — returns current account.
- `GET /dashboard/summary` — dashboard counts, pipeline, recent candidates.
- `GET/POST /jobs` — list/create job requisitions (create requires HR/admin).
- `GET /candidates`, `POST /candidates/upload` — list or parse a PDF resume (HR/admin).
- `PATCH /candidates/:id/status` `{status,reviewerNotes}` — update human review status.
- `GET/POST /employees` — employee directory/create (create requires HR/admin).
- `GET/POST /leaves` — list/request leave; HR/admin can see all requests.
- `PATCH /leaves/:id/status` `{status}` — HR/admin approval action.
- `POST /learning/path`, `POST /learning/quiz` — Gemini learning tools.
- `POST /chat` `{message}` — RAG policy assistant.
- `GET /analytics/people` — HR/admin department and skill aggregation.
- `GET/POST /workflows`, `PATCH /workflows/:id/status` — workflow task management.
- `POST /workflows/interview-assist` — AI interview planning brief (HR/admin).
