# API Documentation

Base URL: `/api`. Protected routes require `Authorization: Bearer <JWT>`.

## Authentication and company onboarding

- `POST /auth/register` `{name,email,password,companyName}` — creates a new company workspace; first user becomes that company's `admin`.
- `POST /auth/register` `{name,email,password,inviteCode}` — joins an existing company; new user becomes `hr` in that workspace.
- `POST /auth/login` `{email,password}` — returns `{token,user}` including the user's company summary.
- `GET /auth/me` — returns the signed-in account and its company.
- `GET /company/me` — returns the signed-in user's company; invite code is included for company admins only.
- `POST /company/invite-code/rotate` — company admin only; invalidates the previous invite code.

## Company-scoped HR data

All records below are automatically scoped to the signed-in user's company. The browser must not send a company ID to select a tenant.

- `GET /dashboard/summary` — company dashboard counts, pipeline, recent candidates.
- `GET/POST /jobs` — list/create job requisitions (create requires HR/admin).
- `GET /candidates`, `POST /candidates/upload` — list or parse a PDF resume (upload requires HR/admin).
- `PATCH /candidates/:id/status` `{status,reviewerNotes}` — update a candidate in the same company only.
- `GET/POST /employees` — company employee directory/create (create requires HR/admin).
- `GET/POST /leaves` — list/request leave; HR/admin can see company requests, employees see their own.
- `PATCH /leaves/:id/status` `{status}` — HR/admin approval action within the same company.
- `POST /learning/path`, `POST /learning/quiz` — learning tools; saved paths are tenant-scoped.
- `POST /chat` `{message}` — policy assistant; saved conversation and supplied company-policy retrieval context are tenant-scoped.
- `GET /policies` — generic sample policy cards plus policy documents for the signed-in company only.
- `POST /policies/documents` `{title,content}` — save approved company policy text (HR/admin only).
- `DELETE /policies/documents/:id` — delete a policy document belonging to the signed-in company only (HR/admin only).
- `GET /analytics/people` — HR/admin company department and skill aggregation.
- `GET/POST /workflows`, `PATCH /workflows/:id/status` — company workflow task management.
- `POST /workflows/interview-assist` — AI interview planning brief (HR/admin).

A request for an ID belonging to another company returns `404` rather than revealing that company's record exists.
