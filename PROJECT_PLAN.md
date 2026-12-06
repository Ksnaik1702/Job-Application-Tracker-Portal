# Implementation plan

## Step 1 — Requirements, architecture, and stack

### Core user journeys
1. Create an account and sign in.
2. Add a job application with company, role, URL, location, source, salary note, job description, and stage.
3. Move an application through Saved → Applied → OA → Screen → Tech → Hiring Manager → Offer, then Accepted, Rejected, or Withdrawn.
4. Keep tasks/reminders, contacts, documents, and notes attached to the relevant application.
5. Search and filter the pipeline; import a CSV; quickly add from a pasted URL and job description.
6. Review weekly activity, stage funnel, response rate, and offer rate.
7. Extract job description keywords and compare them with resume text.

### Architecture
- `apps/web`: Next.js App Router, TypeScript, Tailwind; responsive dashboard and application details.
- `apps/api`: NestJS REST API, Prisma ORM, PostgreSQL; JWT authentication, DTO validation, ownership checks.
- `apps/nlp`: optional FastAPI keyword extraction and match scoring service.
- `infra`: Docker Compose, seed data and local service configuration.
- Redis + BullMQ: delayed task reminders; ICS calendar download is the initial notification channel.

### API modules
`/auth`, `/applications`, `/tasks`, `/contacts`, `/docs`, `/notes`, `/reports`, `/import`.

### Data ownership and safety
Every private record is scoped to its owning user. Application child records are only accessible through an application owned by that user. Passwords are hashed; uploaded files have size/type restrictions; pasted URLs are treated as user-provided text (no server-side scraping).

### Step-to-requirement trace
| Brief requirement | Planned location |
|---|---|
| Users, companies, contacts, applications, tasks, docs, notes | `apps/api/prisma/schema.prisma` |
| JWT, validation, REST modules | `apps/api/src` |
| Reminders and ICS | `apps/api/src/tasks`, `apps/api/src/worker` |
| CSV/JSON import and quick add | `apps/api/src/import` |
| JD keyword extraction and resume match | `apps/nlp` and application API |
| Pipeline / Kanban / quick search | `apps/web/app`, `apps/web/components` |
| Details, contacts, notes, documents | `apps/web` and API modules |
| Funnel, response rate, velocity | reports API and web reports page |
| Object storage, PWA, tests, containers | `infra`, web assets, API tests |

## Delivery sequence
Implement one vertical slice at a time: database models, authenticated API, pipeline UI, then supporting workflows and hardening. Keep this checklist synchronized with implementation. Optional NLP is included because it is explicitly called out in the brief, though it can run independently from the core portal.


## Current implementation status

Steps 1–10 have implementation artifacts: schema, API, UI, NLP service, imports/reports, storage, PWA, Docker, and automated API/browser test suites. API and web production builds passed; Prisma and Compose validation passed; API (2/2) and browser (1/1) tests passed. All Compose services started and live smoke checks passed for core application, task, report, ICS, NLP, and S3 document flows. Dependency audit reports 15 production advisories, with fixes requiring major framework updates.





