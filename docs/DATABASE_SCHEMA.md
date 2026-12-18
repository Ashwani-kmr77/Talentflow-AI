# Database Collections

- `users`: account credentials (bcrypt hash), role, department and active flag.
- `jobs`: job description, required skills, min experience and requisition status.
- `candidates`: extracted resume profile, linked job, explainable match score and human review status.
- `employees`: employee directory profile, department and skills.
- `leaves`: leave dates, reason, requester and approval status.
- `learningpaths`: user, target role, current skills and generated plan JSON.
- `conversations`: user conversation history (bounded to recent messages).
- `workflows`: operational task, owner, due date and status.

The demo schema is intentionally compact. For production, add tenant/company IDs to every relevant collection, indexes, audit events, document retention fields, consent/notice records, and explicit ownership/access constraints.
