# Code0 VS Code Extension Activity Guide

Code0 is not installed in the automated environment, so the 3–5 required Code0 assessment activities must be performed directly in VS Code using the Code0 extension. Do **not** fabricate activity logs; preserve genuine Code0 session outputs/screenshots after completing each task below.

## Task 1: Review Frontend API Integration & Cookie Auth
- **Files:** `client/src/api/client.js`, `client/src/api/authApi.js`, `client/src/context/AuthContext.jsx`
- **Activity Description:** Ask Code0 to audit the Axios instance (`withCredentials: true`), error extraction (`getApiErrorMessage`), and `/auth/me` session restoration flow for security and error-handling edge cases.
- **Verification:** Confirm zero JWT tokens are stored in `localStorage`/`sessionStorage` and `npm test` (`src/tests/auth.test.jsx`) passes.
- **Evidence to Preserve:** Screenshot of Code0 review response + test output.

## Task 2: Review Application CRUD Validation & State Refresh
- **Files:** `client/src/components/applications/ApplicationFormModal.jsx`, `client/src/pages/ApplicationsPage.jsx`, `server/src/validators/applicationValidator.js`
- **Activity Description:** Use Code0 to verify frontend form constraints match backend `express-validator` rules (URL protocol check, field length limits, enum alignment) and confirm stats/list refresh after mutations.
- **Verification:** Run `cd client && npm test` (`src/tests/applications.test.jsx`) and test creating/editing an application in the browser.
- **Evidence to Preserve:** Screenshot or exported summary of the Code0 check.

## Task 3: Review CSV/JSON Import & Duplicate Detection
- **Files:** `client/src/pages/ImportApplicationsPage.jsx`, `client/src/tests/fixtures/sample-import.csv`, `server/src/services/importService.js`
- **Activity Description:** Ask Code0 to inspect `parseCsvRow` / `parseCsvText` (quoted commas, Indian salary strings like `"₹22 LPA"`) and verify alignment with backend `previewImport` / `confirmImport` duplicate detection keys.
- **Verification:** Upload `sample-import.csv` in the Import Applications page and run `src/tests/interviewsAndIntegrations.test.jsx`.
- **Evidence to Preserve:** Screenshot of Code0 review + Import preview table showing `Valid`, `Duplicate`, and `Invalid` counts.

## Task 4: Review Kanban Pipeline Persistence & Drag-and-Drop
- **Files:** `client/src/pages/PipelinePage.jsx`, `server/src/services/applicationService.js`
- **Activity Description:** Use Code0 to trace how status changes via dropdown and HTML5 drag-and-drop invoke `PATCH /api/v1/applications/:id` and update state cleanly with error handling.
- **Verification:** Move an application across stages in `/pipeline`, refresh the browser, and confirm persistence.
- **Evidence to Preserve:** Code0 session screenshot + Pipeline verification note.

## Task 5: Review Responsive Layout & Accessibility
- **Files:** `client/src/components/layout/Sidebar.jsx`, `client/src/pages/DashboardPage.jsx`, `client/src/components/common/Modal.jsx`
- **Activity Description:** Ask Code0 to inspect responsive breakpoints (`md:pl-16`, `lg:col-span-8`/`lg:col-span-4`, `xl:grid-cols-6`), `Escape`-key modal handling, `aria-label` attributes, and keyboard focusability.
- **Verification:** Inspect Dashboard and Pipeline at `1440x900`, `768x1024`, and `390x844` in Chrome DevTools.
- **Evidence to Preserve:** Code0 review output + responsive check confirmation.
