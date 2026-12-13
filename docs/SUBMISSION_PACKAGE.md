# CareerTrack Assessment Submission Summary

## Project Overview
- **Project Name:** CareerTrack
- **Description:** A full-stack MERN job application tracking platform designed for students and job seekers to centralize applications across LinkedIn, Naukri, Indeed, Wellfound, Internshala, and company career websites, with Kanban pipeline tracking, interview management, structured CSV/JSON import with duplicate detection, and Recharts analytics.
- **GitHub Repository:** https://github.com/RaghavChandak112404/CareerTrack
- **Screenshots Directory:** `screenshots/`

## Key Features
- `HttpOnly` JWT cookie authentication (`register`, `login`, `me`, `logout`) with `bcryptjs`, `helmet`, CORS, and rate limiting.
- Clean white, teal, and orange dashboard with 3-part desktop composition and responsive tablet/mobile layouts.
- User-scoped Application CRUD with search, filtering, sorting, pagination, and MongoDB aggregation statistics.
- 6-stage Kanban Pipeline (`BOOKMARKED`, `APPLIED`, `ASSESSMENT`, `INTERVIEW`, `OFFER`, `REJECTED`) with dropdown and drag-and-drop updates.
- Interview scheduling linked to owned applications (Upcoming & Past views, outcomes, meeting links).
- Structured CSV/JSON import with validation, normalization, quoted-field parsing, and duplicate detection.
- Recharts Analytics (`byStatus`, `byPlatform`, over time) and Sync Activity log viewer.

## Technology Stack
- **Frontend:** React 18, Vite, React Router v6, Tailwind CSS, Axios, Lucide React, Recharts, Vitest, React Testing Library
- **Backend:** Node.js, Express.js, Mongoose, MongoDB Atlas, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `helmet`, `cors`, `express-rate-limit`, `express-validator`, Jest, Supertest, MongoDB Memory Server

## Testing Summary
- **Backend (`cd server && npm test`):** 4 test suites passed, 24 tests passed (`0 failed`).
- **Frontend (`cd client && npm test`):** 4 test files passed, 12 tests passed (`0 failed`).
- **Frontend Production Build (`cd client && npm run build`):** Passed.

## Known Limitations
- Direct third-party OAuth/API synchronization with LinkedIn, Naukri, Indeed, Wellfound, and Internshala is not implemented (no open public job-application sync APIs; scraping is intentionally avoided). Job portal records are imported via the structured CSV/JSON import flow.
- Gmail OAuth token exchange is not enabled without configured OAuth client credentials.
- Dashboard Weekly Goal and Quick Tasks are stored locally in browser `localStorage` as client-side preferences.

## Setup Instructions
See [README.md](../README.md) for `.env` configuration, MongoDB Atlas setup, `npm install`, and `npm run dev` startup commands for both `server/` and `client/`.
