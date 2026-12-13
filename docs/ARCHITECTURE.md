# CareerTrack Architecture

## Overview

The CareerTrack backend follows a layered, modular Express architecture designed for testability, strict ownership enforcement, and future extensibility.

```
HTTP Request
   │
   ▼
Express App (src/app.js)
   ├── Security Middleware (Helmet, CORS, Rate Limiter, Cookie Parser)
   ├── Route Definitions (src/routes/*)
   │      ├── Auth & Role Middleware (src/middleware/authMiddleware.js)
   │      ├── Input Validation (src/validators/* + validateMiddleware.js)
   │      └── Controller (src/controllers/*)
   │             └── Service Layer (src/services/*)
   │                    └── Mongoose Models (src/models/*)
   └── Global Error Handler (src/middleware/errorMiddleware.js)
```

## Separation of App and Server

- `server/src/app.js` configures Express middleware, routes, and error handlers without binding to a network port. Supertest imports `app.js` directly during automated testing.
- `server/src/server.js` validates required environment variables, connects to MongoDB via `connectDB()`, starts the HTTP listener, and handles `SIGINT`/`SIGTERM` for graceful shutdown.

## Extensible Connector Architecture

External integrations are modeled via a capability registry in `server/src/services/integrationService.js` (`getProviderCapability(provider)`). Each provider declares its `authType`, `supported` flag, `configured` status, and `defaultStatus` (`NOT_SUPPORTED`, `NOT_CONFIGURED`, or `DISCONNECTED`). Future authorized connectors can be added by implementing a provider adapter without rewriting the Integration or SyncLog models.
