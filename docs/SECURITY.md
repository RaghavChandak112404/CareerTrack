# CareerTrack Security

## Authentication & Session Handling

- Passwords are hashed using `bcryptjs` before persistence and excluded from queries (`select: false`) and JSON serialization (`toJSON` transform).
- JWTs are issued on registration/login and delivered via `HttpOnly` cookies (`secure: true` and `sameSite: 'none'` in production; `sameSite: 'lax'` in development). Tokens are never returned in JSON response bodies.
- `authenticate` middleware verifies JWT signatures, rejects expired or malformed tokens, and checks that the user exists and `isActive === true`.

## Authorization & Data Isolation

- Every database query for applications, imports, integrations, sync logs, and interviews is explicitly scoped to `req.user._id`.
- `userId` in request bodies is ignored; ownership is always derived from the verified JWT.
- Registration always forces `role: 'USER'` regardless of request body input.
- `authorize(...roles)` middleware supports role-based access control for `ADMIN`-only routes.
- Creating an interview verifies that the referenced `applicationId` belongs to `req.user._id` first.

## Token Encryption

- Integration OAuth tokens (`encryptedAccessToken`, `encryptedRefreshToken`) are encrypted at rest using **AES-256-GCM** (`server/src/utils/encryption.js`) with a 96-bit random IV and authentication tag, keyed by `INTEGRATION_ENCRYPTION_KEY` from environment configuration.

## HTTP & Input Hardening

- `helmet()` sets security HTTP headers.
- `cors()` restricts cross-origin requests to `CLIENT_URL` with `credentials: true`.
- `express-rate-limit` protects `/api/v1/auth/register` and `/api/v1/auth/login` against brute-force attempts, with a broader limiter on `/api/v1`.
- `express-validator` validates and sanitizes all request inputs before reaching controllers.
- Global error handling normalizes Mongoose/JWT errors and omits stack traces in production (`NODE_ENV=production`).
