# CareerTrack Database Schema

CareerTrack uses MongoDB with Mongoose ODM (`server/src/models/`).

## Models & Relationships

- **User** (`users`): Core account entity.
  - Fields: `name`, `email` (unique, lowercase), `password` (bcrypt hash, `select: false`), `role` (`USER` | `ADMIN`, default `USER`), `isActive` (default `true`), `timestamps`.
- **Application** (`applications`): Belongs to `User` via `userId`.
  - Fields: `userId`, `company`, `jobTitle`, `normalizedCompany`, `normalizedJobTitle`, `normalizedJobUrl`, `jobUrl`, `platform`, `location`, `jobType`, `salary`, `status`, `priority`, `appliedAt`, `notes`, `externalApplicationId`, `source`, `timestamps`.
  - Indexes:
    - Unique partial index: `{ userId: 1, platform: 1, externalApplicationId: 1 }` with `partialFilterExpression: { externalApplicationId: { $type: 'string' } }` so records without `externalApplicationId` never collide.
    - Query indexes: `{ userId: 1, status: 1, createdAt: -1 }`, `{ userId: 1, platform: 1, priority: 1, jobType: 1 }`, `{ userId: 1, appliedAt: -1 }`, `{ userId: 1, normalizedCompany: 1, normalizedJobTitle: 1 }`.
- **Integration** (`integrations`): Belongs to `User` via `userId`.
  - Fields: `userId`, `provider`, `connectionStatus`, `authType`, `encryptedAccessToken` (`select: false`), `encryptedRefreshToken` (`select: false`), `lastSyncedAt`, `nextSyncAt`, `syncEnabled`, `timestamps`.
  - Indexes: Unique `{ userId: 1, provider: 1 }`.
- **SyncLog** (`synclogs`): Belongs to `User` (`userId`) and `Integration` (`integrationId`).
  - Fields: `userId`, `integrationId`, `provider`, `status`, `recordsFetched`, `recordsCreated`, `recordsUpdated`, `errorMessage`, `startedAt`, `completedAt`, `timestamps`.
  - Indexes: `{ userId: 1, createdAt: -1 }`, `{ userId: 1, integrationId: 1, createdAt: -1 }`.
- **Interview** (`interviews`): Belongs to `User` (`userId`) and `Application` (`applicationId`).
  - Fields: `userId`, `applicationId`, `round`, `scheduledAt`, `meetingLink`, `interviewer`, `notes`, `outcome`, `timestamps`.
  - Indexes: `{ userId: 1, applicationId: 1, scheduledAt: 1 }`.
