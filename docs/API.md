# CareerTrack API Reference

Base URL: `/api/v1`

All protected endpoints require a valid JWT via the HTTP-only `token` cookie (set automatically on `/auth/register` and `/auth/login`) or an `Authorization: Bearer <token>` header.

## Health

- `GET /api/v1/health` — Returns service status, environment, and timestamp.

## Authentication (`/api/v1/auth`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | Public (rate-limited) | Register a new `USER` account and set auth cookie |
| POST | `/auth/login` | Public (rate-limited) | Authenticate credentials and set auth cookie |
| GET | `/auth/me` | Required | Return the authenticated user profile |
| POST | `/auth/logout` | Public | Clear the authentication cookie |

## Applications (`/api/v1/applications`)

All application endpoints are scoped to `req.user._id`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/applications` | Required | List applications with pagination, search (`company`, `jobTitle`), filters (`status`, `platform`, `priority`, `jobType`), and sorting (`createdAt`, `appliedAt`) |
| POST | `/applications` | Required | Create a new job application |
| GET | `/applications/stats` | Required | Aggregated counts by status, platform, priority, and jobType |
| GET | `/applications/:id` | Required | Get a single application by ID |
| PATCH | `/applications/:id` | Required | Update an application |
| DELETE | `/applications/:id` | Required | Delete an application and its associated interviews |

## Structured Imports (`/api/v1/imports`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/imports/preview` | Required | Validate, normalize, and check duplicates for up to 200 records without saving |
| POST | `/imports/confirm` | Required | Persist valid, non-duplicate records with `source: "IMPORT"` |

## Integrations (`/api/v1/integrations`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/integrations` | Required | List all 6 providers with honest availability/configuration status |
| POST | `/integrations/:provider/connect` | Required | Initiate OAuth if supported & configured; returns `501` (`NOT_SUPPORTED`) or `400` (`NOT_CONFIGURED`) otherwise |
| POST | `/integrations/:provider/callback` | Required | OAuth callback endpoint (returns `501`/`400` unless configured) |
| DELETE | `/integrations/:id` | Required | Disconnect and remove a user integration |

## Synchronization (`/api/v1/sync`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/sync/logs` | Required | Paginated sync logs for the authenticated user |
| GET | `/sync/status` | Required | Overall sync status and per-provider availability |
| POST | `/sync/:integrationId/retry` | Required | Retry sync for a connected integration (rejects disconnected/unsupported integrations) |

## Interviews (`/api/v1/interviews`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/interviews` | Required | List interviews (optional `?applicationId=` filter) |
| POST | `/interviews` | Required | Create an interview after verifying application ownership |
| PATCH | `/interviews/:id` | Required | Update an interview owned by the user |
| DELETE | `/interviews/:id` | Required | Delete an interview owned by the user |
