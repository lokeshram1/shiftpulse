# Shiftwell · Workforce Operations Demo

A responsive shift task management and operations analytics demo for multi-location retail and food-service teams. Built with Next.js 14, React, TypeScript, Tailwind-ready CSS, Recharts, and REST route handlers.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` and use the demonstration manager account:

```text
manager@shiftwell.demo
ShiftWell2026!
```

## Current features

- Overview dashboard with task KPIs, completion trends, and morning/evening comparison.
- Task board with employee, shift, store, due time, priority, category, and inline status editing.
- Team roster, analytics, calculated operational insights, and workspace settings views.
- Task history view records each status transition with previous/new status, timestamp, employee, and comment.
- Daily task templates can be created, paused, resumed, or deleted by shift and store; active templates generate one task per day when task data is requested.
- `GET /api/tasks` returns task records, derived summary metrics, and status history. `PATCH /api/tasks` validates updates and appends a history entry when a task status changes.
- `/api/templates` supports listing, creating, activating/pausing, and deleting daily templates.
- Deterministic synthetic task records across 12 fictional employees, three locations, both shifts, and 14 dates. No employee PII or external AI key is used.
- Recharts visualizations and responsive layouts.

## Architecture and data model

The Next.js app serves the UI and REST endpoints. `lib/tasks.ts` defines task records and shared aggregate calculations; `app/api/tasks/route.ts` is the API boundary. Task records include an ID, name, category, employee, shift, store, task date, due time, priority, status, comment, and estimated minutes. Analytics are calculated from those records.

The current sample implementation stores generated records, status history, and templates in process memory. Task edits, template changes, and history are visible to the running app instance, but reset when the server restarts and are not suitable for multi-instance production deployment. Daily generation is idempotent per template and task date within the running process. Authentication is a demo-only client-side gate and must be replaced with server-side sessions and role authorization before deployment. The dataset and dashboard illustrate the workflow; they are not a production PostgreSQL/FastAPI/ML implementation.

## API

- `GET /api/tasks` — returns `{ tasks, summary, history }`.
- `PATCH /api/tasks` — accepts `{ id, status, comment? }`, with status `Completed`, `In Progress`, or `Not Completed`; returns the updated task, refreshed summary, and status history. A history event is appended only when the status changes.
- `GET /api/templates` — returns `{ templates }` and ensures active templates have generated today's tasks.
- `POST /api/templates` — creates an active daily template from `{ name, description, category, shift, store, due, priority }` and generates today's task if needed.
- `PATCH /api/templates` — accepts `{ id, active }` to pause or resume a template.
- `DELETE /api/templates` — accepts `{ id }` to remove a template; generated tasks remain in the task list.

## Deploy

The frontend can be deployed as a standard Next.js application on Vercel. Install dependencies and run `npm run build`. For a production service, connect a PostgreSQL database, migrate tasks/status history to normalized tables, and enforce authentication and manager/employee authorization on the server before deploying.
