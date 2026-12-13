# CareerTrack

CareerTrack is a full-stack MERN job application tracking platform designed for students and job seekers to centralize and manage job opportunities from LinkedIn, Naukri, Indeed, Wellfound, Internshala, and company career websites.

## Technology Stack

- **Frontend (`client/`):** React 18, Vite, React Router v6, Tailwind CSS, Axios (`withCredentials: true`), Lucide React, Recharts, Vitest, React Testing Library.
- **Backend (`server/`):** Node.js, Express.js, Mongoose, MongoDB Atlas, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `helmet`, `cors`, `express-rate-limit`, `express-validator`, Jest, Supertest, MongoDB Memory Server.

## Main Features

- **Authentication & Security:** User registration, login, logout, and session restoration via `HttpOnly` JWT cookies (`bcryptjs` password hashing, `helmet`, CORS, rate limiting, and `express-validator`).
- **Dashboard:** Compact three-part layout featuring Quick Actions, Quick Stats, Recent Activity, Interview Opportunities, Saved Applications, Offers, local Weekly Goal tracking, and Calendar & local Tasks.
- **Applications Management:** Full CRUD, search by company and job title, filters (status, platform), sorting, pagination, detail view modal, and delete confirmation dialogs.
- **Application Pipeline:** 6-stage Kanban board (`BOOKMARKED`, `APPLIED`, `ASSESSMENT`, `INTERVIEW`, `OFFER`, `REJECTED`) with dropdown stage updates and drag-and-drop persistence.
- **Interviews:** Schedule, edit, and delete interview rounds linked to user-owned applications, split into Upcoming and Past views.
- **Import Applications:** Structured JSON and CSV import flow with quoted-field CSV parsing, preview validation, normalization, duplicate detection, and confirmation summary.
- **Analytics & Sync Activity:** Real-time Recharts visualizations (Applications by Status, by Platform, and Over Time) and synchronization status/log history.

## Screenshots

- [01-register.png](screenshots/01-register.png) — Registration & Auth view
- [02-dashboard.png](screenshots/02-dashboard.png) — Dashboard (3-part desktop layout)
- [03-add-application-modal.png](screenshots/03-add-application-modal.png) — Add Application modal
- [04-applications.png](screenshots/04-applications.png) — Applications table with search & filters
- [05-pipeline.png](screenshots/05-pipeline.png) — 6-stage Kanban Pipeline
- [06-interviews.png](screenshots/06-interviews.png) — Upcoming & Past Interviews
- [07-import-applications.png](screenshots/07-import-applications.png) — Import Applications page
- [08-import-preview-results.png](screenshots/08-import-preview-results.png) — Import preview & validation results
- [09-analytics.png](screenshots/09-analytics.png) — Recharts Analytics
- [10-sync-activity.png](screenshots/10-sync-activity.png) — Sync Activity status & logs
- [11-mobile-dashboard.png](screenshots/11-mobile-dashboard.png) — Mobile responsive Dashboard

## Project Structure

```
CareerTracker/
├── client/                 # React + Vite + Tailwind CSS frontend
│   ├── public/             # Static assets (favicon.svg)
│   ├── src/
│   │   ├── api/            # Centralized Axios instance & feature API modules
│   │   ├── components/     # Layout, common, dashboard, application & interview modals
│   │   ├── context/        # AuthContext (HttpOnly cookie session restoration)
│   │   ├── pages/          # Dashboard, Applications, Pipeline, Interviews, Import Applications, Analytics, Sync, Settings, Auth
│   │   ├── routes/         # ProtectedRoute wrapper
│   │   ├── styles/         # Tailwind & base CSS
│   │   ├── tests/          # Vitest + React Testing Library test suite & CSV fixture
│   │   └── utils/          # Constants & Indian date formatters
│   ├── .env.example
│   └── package.json
├── server/                 # Node.js + Express + Mongoose backend API
│   ├── src/
│   │   ├── config/         # Environment validation & MongoDB connection
│   │   ├── controllers/    # HTTP request handlers
│   │   ├── middleware/     # JWT auth, validation, rate limiting, error handling
│   │   ├── models/         # User, Application, Integration, SyncLog, Interview
│   │   ├── routes/         # /api/v1 route definitions
│   │   ├── services/       # User-scoped business logic & AES-256-GCM encryption
│   │   ├── utils/          # AppError, asyncHandler, encryption, normalizers
│   │   └── validators/     # express-validator request rules
│   ├── tests/              # Jest + Supertest test suite
│   ├── .env.example
│   └── package.json
├── docs/                   # Architecture, API, Database, Security & Submission docs
├── screenshots/            # Application UI screenshots
└── .env.example            # Root backend environment template
```

## Installation & Setup

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/RaghavChandak112404/CareerTrack.git
cd CareerTrack

# Backend dependencies
cd server
npm install

# Frontend dependencies
cd ../client
npm install
```

### 2. Environment Variable Configuration

#### Backend (`server/.env`)
Copy `server/.env.example` (or root `.env.example`) to `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/careertrack?retryWrites=true&w=majority
JWT_SECRET=<cryptographically_random_secret_32plus_chars>
JWT_EXPIRES_IN=7d
INTEGRATION_ENCRYPTION_KEY=<64_hex_characters_representing_32_bytes>
CLIENT_URL=http://localhost:5173
```
Generate cryptographically secure values for `JWT_SECRET` and `INTEGRATION_ENCRYPTION_KEY`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

#### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 3. MongoDB Atlas Configuration
1. Create a MongoDB Atlas cluster and database user with read/write access.
2. Allow your development IP address (or `0.0.0.0/0` for testing) under **Network Access** in Atlas.
3. Paste the `mongodb+srv://...` connection string into `MONGODB_URI` inside `server/.env` (appending `/careertrack?retryWrites=true&w=majority`).
4. Ensure `server/.env` is never committed (it is excluded by `.gitignore`).

### 4. Running the Application Locally

**Backend (`http://localhost:5000`):**
```bash
cd server
npm run dev
```

**Frontend (`http://localhost:5173`):**
```bash
cd client
npm run dev
```

## Testing & Build Commands

```bash
# Backend automated tests (Jest + Supertest + MongoDB Memory Server)
cd server
npm test

# Frontend automated tests (Vitest + React Testing Library)
cd client
npm test

# Frontend production build
cd client
npm run build
```

## API Documentation & Architecture References

Base API path: `/api/v1` (`GET /api/v1/health`, `/auth`, `/applications`, `/imports`, `/integrations`, `/sync`, `/interviews`).
- [API Reference](docs/API.md)
- [Architecture Overview](docs/ARCHITECTURE.md)
- [Database Schema](docs/DATABASE.md)
- [Security Design](docs/SECURITY.md)

## Known Limitations

- **Direct Job-Board Synchronization:** Automatic OAuth/API synchronization with LinkedIn, Naukri, Indeed, Wellfound, and Internshala is not implemented because these platforms do not provide open public application-sync APIs and CareerTrack does not scrape authenticated portals. Use the **Import Applications** CSV/JSON workflow to import records from those platforms.
- **Gmail Connector:** Requires `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, and `GMAIL_REDIRECT_URI` to be configured; live OAuth token exchange is not active in this release.
- **Local Dashboard Preferences:** Weekly Application Goal and Quick Tasks on the dashboard are stored in browser `localStorage` as client-side preferences.
