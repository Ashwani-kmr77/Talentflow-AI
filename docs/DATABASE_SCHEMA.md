# Database schema — multi-company version

## Tenant boundary

`Company` is the tenant/workspace boundary. Every signed-in `User` has a `tenantId` referencing one Company. The server obtains this from the authenticated user record; APIs never trust a tenant ID sent by the browser.

## Collections

- `companies`: `name`, `slug`, `inviteCode`, `status`, `createdBy`.
- `users`: `name`, `email`, `passwordHash`, `role` (`admin`, `hr`, `employee`), `tenantId`, `department`, `active`.
- `jobs`: tenant-scoped job descriptions and required skills.
- `candidates`: tenant-scoped parsed resumes, skills, job link, review status and match explanation.
- `employees`: tenant-scoped employee directory.
- `leaves`: tenant-scoped leave requests linked to the requesting user.
- `learningpaths`: tenant-scoped personalized learning plans.
- `conversations`: tenant- and user-scoped assistant conversations.
- `policydocuments`: company-approved policy text scoped to one tenant and used as that tenant’s RAG retrieval source.
- `workflows`: tenant-scoped workflow tasks.

## Roles

- `admin`: owner/admin of one company workspace; can view workspace invite code and rotate it.
- `hr`: member of one company workspace; can use HR management features but cannot rotate the invite code.
- `employee`: employee portal access within their company.

The first person to create a company workspace is assigned `admin`. Additional HR users register using the company's invite code and are assigned `hr` automatically. Users cannot choose their own role in the registration request.

## Isolation rule

Every backend data query must include `tenantId: req.tenantId`. Updates by record ID must combine `_id` and `tenantId` in the same filter. Aggregations must begin with a `$match` for `tenantId`. Create operations must set `tenantId` from authentication middleware and ignore any tenant value in request JSON.

## Existing database migration

At startup, missing tenant IDs are assigned to the original `Northstar Labs` demo company. This preserves pre-existing local demo records while ensuring all new workspaces remain separate.
