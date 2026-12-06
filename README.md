# Job Application Tracker Portal

Applywise is a full-stack job search tracker. It helps a job seeker keep track of roles they found or applied to, record each role's hiring stage, and organize follow-ups and related notes. It does not search job boards or submit applications to employers.

## Features

- Create an account and sign in with email and password.
- Add, edit, search, and track applications through Saved, Applied, Assessment, Recruiter Screen, Technical, Hiring Manager, Offer, Accepted, Rejected, and Withdrawn.
- View applications as a Kanban pipeline or a searchable list.
- Keep job descriptions, source, URL, salary note, and location with each application.
- Add tasks, notes, company contacts, tags, and related documents.
- Upload PDF, DOC, or DOCX files up to 10 MB to S3-compatible local object storage.
- Schedule task reminders with Redis and BullMQ; download calendar reminders as ICS files.
- Import applications from CSV or JSON and quick-add from pasted job details.
- Extract skills from a saved job description and compare them with resume text pasted into the application details.
- Review weekly activity, stage funnel, response rate, offer rate, and average time to response.
- Use the optional FastAPI keyword service and the included PWA shell and Chrome bookmarklet.

Resume matching uses pasted text. Uploaded resume documents are stored as attachments; their contents are not parsed for the match score. Email delivery is not configured; reminders are available as ICS calendar files.

## Technology

- Web: Next.js, React, TypeScript, Tailwind CSS
- API: NestJS, REST, JWT, class-validator
- Database: PostgreSQL and Prisma
- Background jobs: Redis and BullMQ
- Keyword service: FastAPI
- Document storage: RustFS, an S3-compatible object store
- Local services: Docker Compose
- Tests: Jest, Supertest, Playwright

## Requirements-to-implementation checklist

| Brief step | Implementation |
| --- | --- |
| 1. Architecture and stack | Next.js, NestJS, Prisma/PostgreSQL, Redis/BullMQ, optional FastAPI, ICS, and Docker Compose |
| 2. Data model | Users, companies, contacts, applications/stages, tasks, documents, notes, and tags |
| 3. API and authentication | Register, login, logout, JWT cookies, password hashing, validation, rate limiting, and per-user ownership checks |
| 4. Applications and reminders | Application/task workflows, BullMQ reminder scheduling, and ICS calendar downloads |
| 5. Import and quick add | CSV/JSON import and quick add from pasted job details and a URL; the server does not scrape job sites |
| 6. Keyword extraction and tailoring | FastAPI extracts JD skills; pasted resume text is used for a simple keyword match score |
| 7. Pipeline UI | Responsive Kanban board, list view, search, and application details |
| 8. Application details | Tasks, notes, documents, company contacts, and tags |
| 9. Reports | Weekly activity, stage funnel, response rate, offer rate, and average response time |
| 10. Hardening | S3-compatible document storage, PWA assets, automated tests, file limits, and Docker Compose |
| Nice-to-have bookmarklet | Bookmarklet opens the portal's quick-add dialog with the job page URL and pasted description |

## Run locally with Docker Desktop

These instructions are for Windows PowerShell. Install Docker Desktop, start it, and wait until Docker reports that it is running.

1. Open PowerShell in the project folder.
2. Create your local environment file once:

   ~~~powershell
   Copy-Item .env.example .env
   ~~~

3. Open .env and replace JWT_SECRET with a long, private random value. The database and object-store values in the example file are for local development only. Never commit .env.
4. Build and start the services:

   ~~~powershell
   docker compose -f infra/docker-compose.yml up --build -d
   ~~~

5. Open http://localhost:3000 and create an account.

The API applies the Prisma schema when it starts. The Docker stack includes PostgreSQL, Redis, RustFS, the API, the web app, and the NLP service.

Useful commands from the project folder:

~~~powershell
# Check service status
docker compose -f infra/docker-compose.yml ps

# Follow service logs
docker compose -f infra/docker-compose.yml logs -f

# Start the stack again later (after Docker Desktop is running)
docker compose -f infra/docker-compose.yml up -d

# Stop containers while keeping your saved database and files
docker compose -f infra/docker-compose.yml down
~~~

Docker volumes preserve database, Redis, RustFS, and uploaded-file data across normal stops. Do not use the Compose volume-removal option unless you intentionally want to erase that local data.

Services are available at:

| Service | Local address |
| --- | --- |
| Portal | http://localhost:3000 |
| API | http://localhost:3001 |
| NLP service | http://localhost:8000 |
| RustFS console | http://localhost:9001 |
| RustFS S3 API | http://localhost:9000 |

## Run tests

Run the API tests from the project folder:

~~~powershell
npm --workspace apps/api run test:e2e
~~~

Run the browser workflow while the Docker services are running:

~~~powershell
npm --workspace apps/web run test:e2e
~~~

The API tests use an isolated test setup. The Playwright workflow checks account registration, application creation, stage changes, and task completion. If Playwright reports that its Chromium browser is missing, install it with:

~~~powershell
npx playwright install chromium
~~~

The production web build is also run during the Docker image build.

## Demo workflow

1. Create an account and add a fictional job application.
2. Move the job through stages as the hiring process changes.
3. Open its card to add a follow-up task, note, contact, tag, and sample document.
4. Paste a job description and sample resume text into the matching area to see extracted keywords and the simple match score.
5. Open Insights to review the resulting funnel and activity metrics.

Use fictional contact details and sample documents in public screenshots. The optional seed script can create local sample data; it is not run automatically by Docker Compose.

## Project structure

~~~text
apps/
  api/       NestJS API, Prisma schema, seed script, and API tests
  nlp/       Optional FastAPI keyword and match-score service
  web/       Next.js portal, PWA assets, bookmarklet, and browser test
infra/
  docker-compose.yml
.env.example
PROJECT_PLAN.md
README.md
~~~

## Security and deployment notes

- Passwords are hashed with bcrypt. Authentication uses an HTTP-only cookie.
- Private API records are scoped to their owning user.
- Document uploads accept PDF, DOC, and DOCX files up to 10 MB.
- Job URLs are treated as user-provided links; the server does not scrape postings.
- Set a private JWT secret and production-grade service credentials before any public deployment. The default Compose credentials are for local development.
- Email notifications and automatic resume-document parsing are not implemented.
- A dependency audit reported production dependency advisories during development. Review and resolve them before production deployment.

## CSV format

CSV import requires a roleTitle column. Optional columns are company, url, stage, location, and source. Supported stage values are SAVED, APPLIED, OA, SCREEN, TECH, HM, OFFER, ACCEPTED, REJECT, and WITHDRAWN.

## API outline

The API is served under /api:

- /api/auth: register, login, logout
- /api/applications: list, create, detail, update, stage change, delete, keyword extraction, tags
- /api/tasks: list, create, update, delete, ICS download
- /api/applications/:id/notes: list, add, delete
- /api/contacts: list, add, delete
- /api/docs: list, upload, download
- /api/import: CSV, JSON, and quick add
- /api/reports/summary: funnel and job-search KPIs
- NLP service: /keywords
