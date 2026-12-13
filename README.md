# CareerTrack

CareerTrack is a full-stack MERN job application tracking platform designed for students and job seekers to centralize and manage opportunities from LinkedIn, Naukri, Indeed, Wellfound, Internshala, and company career websites.

## Problem Statement

Job seekers and students apply across multiple portals and spreadsheets, making it difficult to track application statuses, upcoming interview rounds, follow-ups, and offers in one place.

## Project Objectives

1. Provide a unified, user-scoped job application command center with fast search, filtering, and analytics.
2. Enforce secure `HttpOnly` JWT cookie authentication and strict database-level user isolation.
3. Support structured JSON and CSV job record imports with validation, normalization, and duplicate detection.
4. Maintain honest integration behavior without scraping authenticated job boards or fabricating OAuth connections.

## Core Features

- **Authentication & Security:** Registration, login, logout, and session restoration via `HttpOnly` JWT cookies (`bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `express-validator`).
- **Dashboard:** Compact three-part productivity layout with Quick Actions, Quick Stats, Recent Activity, Interview Opportunities, Saved Applications, Offers, local Weekly Goal tracker, and Calendar & local Tasks.
- **Applications Management:** Full CRUD, search by company/job title, filter by status/platform, sorting, pagination, detail view, and confirmation dialogs.
- **Application Pipeline:** 6-stage Kanban board (`BOOKMARKED`, `APPLIED`, `ASSESSMENT`, `INTERVIEW`, `OFFER`, `REJECTED`) with status dropdowns and drag-and-drop.
- **Interviews:** Schedule, edit, and delete interview rounds linked to user-owned applications, separated into Upcoming and Past views.
- **Import Applications:** Structured JSON/CSV import flow with quoted-field CSV parsing, preview validation, normalization, duplicate detection, and import summary.
- **Analytics & Sync Activity:** Real-time Recharts visualizations (by status, by platform, over time) and backend synchronization status/log viewer.

## Technology Stack

- **Frontend (`client/`):** React 18, Vite, React Router v6, Tailwind CSS, Axios (`withCredentials: true`), Lucide React, Recharts, Vitest, React Testing Library.
- **Backend (`server/`):** Node.js, Express.js, Mongoose, MongoDB, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `helmet`, `cors`, `express-rate-limit`, `express-validator`, Jest, Supertest, MongoDB Memory Server.

## MERN Architecture

```
React + Vite Client (localhost:5173)
   │  Axios (withCredentials: true, HttpOnly JWT cookie)
   ▼
Express REST API (/api/v1, localhost:5000)
   ├── Helmet, CORS, Rate Limiter, Cookie Parser
   ├── Auth & Role Middleware (JWT verify + active user check)
   ├── express-validator Input Validation
   ├── Controllers & Services (userId-scoped queries, AES-256-GCM token encryption)
   └── Mongoose ODM (User, Application, Integration, SyncLog, Interview)
          │
          ▼
       MongoDB
```

## Project Structure

```
CareerTracker/
├── client/                 # React + Vite + Tailwind frontend
│   ├── public/             # Static assets (favicon.svg)
│   ├── src/
│   │   ├── api/            # Centralized Axios instance & API modules
│   │   ├── components/     # Layout, common, dashboard, application & interview modals
│   │   ├── context/        # AuthContext (HttpOnly cookie session restoration)
│   │   ├── pages/          # Dashboard, Applications, Pipeline, Interviews, Import Applications, Analytics, Sync, Settings, Auth
│   │   ├── routes/         # ProtectedRoute wrapper
│   │   ├── styles/         # Tailwind & base CSS
│   │   ├── tests/          # Vitest + React Testing Library test suite & CSV fixture
│   │   └── utils/          # Constants, Indian date formatters
│   ├── .env.example
│   └── package.json
├── server/                 # Express + Mongoose backend API
│   ├── src/
│   │   ├── config/         # Environment & MongoDB connection
│   │   ├── controllers/    # HTTP handlers
│   │   ├── middleware/     # Auth, validation, rate limiting, error handling
│   │   ├── models/         # User, Application, Integration, SyncLog, Interview
│   │   ├── routes/         # /api/v1 route definitions
│   │   ├── services/       # Business logic & user-scoped queries
│   │   ├── utils/          # AppError, asyncHandler, AES-256-GCM encryption, normalizers
│   │   └── validators/     # express-validator schemas
│   ├── tests/              # Jest + Supertest test suite
│   ├── .env.example
│   └── package.json
├── docs/                   # Architecture, API, Database, Security, Code0, Demo & Submission docs
├── screenshots/            # Captured UI screenshots
└── .env.example            # Root backend environment template
```

## Database Models

All Mongoose schemas live in `server/src/models/` (full details in [docs/DATABASE.md](docs/DATABASE.md)):
- **User:** `name`, `email` (unique, lowercase), `password` (`bcryptjs` hash, `select: false`), `role` (`USER` | `ADMIN`), `isActive`.
- **Application:** `userId`, `company`, `jobTitle`, `jobUrl`, `platform`, `location`, `jobType`, `salary`, `status`, `priority`, `appliedAt`, `notes`, `externalApplicationId` (partial unique index), `source`, plus normalized fields for duplicate detection.
- **Integration:** `userId`, `provider`, `connectionStatus`, `authType`, `encryptedAccessToken` / `encryptedRefreshToken` (AES-256-GCM, `select: false`), `lastSyncedAt`, `nextSyncAt`, `syncEnabled`.
- **SyncLog:** `userId`, `integrationId`, `provider`, `status`, `recordsFetched`, `recordsCreated`, `recordsUpdated`, `errorMessage`, `startedAt`, `completedAt`.
- **Interview:** `userId`, `applicationId`, `round`, `scheduledAt`, `meetingLink`, `interviewer`, `notes`, `outcome`.

## API Overview

Base route: `/api/v1` — see [docs/API.md](docs/API.md) for full request/response contracts:
- `GET /api/v1/health`
- `/api/v1/auth` (`register`, `login`, `me`, `logout`)
- `/api/v1/applications` (`GET`, `POST`, `GET /stats`, `GET /:id`, `PATCH /:id`, `DELETE /:id`)
- `/api/v1/imports` (`POST /preview`, `POST /confirm`)
- `/api/v1/integrations` (`GET /`, `POST /:provider/connect`, `POST /:provider/callback`, `DELETE /:id`)
- `/api/v1/sync` (`GET /logs`, `GET /status`, `POST /:integrationId/retry`)
- `/api/v1/interviews` (`GET`, `POST`, `PATCH /:id`, `DELETE /:id`)

## Environment Setup

### 1. Backend Environment (`server/.env`)
Copy `server/.env.example` (or `.env.example`) to `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/careertrack?retryWrites=true&w=majority
JWT_SECRET=<cryptographically_random_secret_32plus_chars>
JWT_EXPIRES_IN=7d
INTEGRATION_ENCRYPTION_KEY=<64_hex_characters_representing_32_bytes>
CLIENT_URL=http://localhost:5173
```
Generate a 32-byte hex encryption key or JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. Frontend Environment (`client/.env`)
Copy `client/.env.example` to `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api/v1
```

## Installation & Startup Instructions

### Backend
```bash
cd CareerTracker/server
npm install
npm run dev
```

### Frontend
```bash
cd CareerTracker/client
npm install
npm run dev
```

## Testing Instructions

```bash
# Backend tests (Jest + Supertest + MongoDB Memory Server)
cd CareerTracker/server
npm test

# Frontend tests (Vitest + React Testing Library)
cd CareerTracker/client
npm test

# Frontend production build
cd CareerTracker/client
npm run build
```

## Screenshots

Genuine screenshots of the running application are stored in [screenshots/](screenshots/):
- [01-register.png](screenshots/01-register.png) — Registration & Auth view
- [02-dashboard.png](screenshots/02-dashboard.png) — Dashboard (3-part desktop layout)
- [03-add-application-modal.png](screenshots/03-add-application-modal.png) — Add Application modal
- [04-applications.png](screenshots/04-applications.png) — Applications list with search & filters
- [05-pipeline.png](screenshots/05-pipeline.png) — 6-stage Kanban Pipeline
- [06-interviews.png](screenshots/06-interviews.png) — Upcoming & Past Interviews
- [07-import-applications.png](screenshots/07-import-applications.png) — Import Applications page
- [08-import-preview-results.png](screenshots/08-import-preview-results.png) — Import preview & validation results
- [09-analytics.png](screenshots/09-analytics.png) — Recharts Analytics
- [10-sync-activity.png](screenshots/10-sync-activity.png) — Sync Activity status & logs
- [11-mobile-dashboard.png](screenshots/11-mobile-dashboard.png) — Mobile responsive Dashboard

## Known Limitations

- **Direct Third-Party Job-Board Synchronization:** Direct OAuth/API synchronization with LinkedIn, Naukri, Indeed, Wellfound, and Internshala is not implemented because these portals do not expose open public job-application sync APIs and CareerTrack never scrapes authenticated accounts or stores portal passwords. Applications from these portals are imported through the structured CSV/JSON **Import Applications** workflow.
- **Gmail Connector:** Requires `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, and `GMAIL_REDIRECT_URI` to be configured; live OAuth token exchange is not active in this MVP.
- **Local-only Preferences:** Weekly Application Goals and Quick Tasks on the dashboard are stored in browser `localStorage` as local preferences rather than synced to the database.
