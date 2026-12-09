# Data model and database workflow

[Back to index](../README.md)

## Two different data worlds

1. **The Replit Postgres database** (via `DATABASE_URL`). Used only by the API Server for sign-in sessions, user profiles, and mobile push tokens. It is not a business-data store.
2. **The canonical Spine stores**, owned by the Spine Platform behind the Gateway: Neon Postgres for the account-centric Business Context Spine, and Cloudflare D1 for the edge entity store and operational state. The migrations live in `.migration-backup/sql-migrations`. Replit must not connect directly to the production Spine databases.

## Replit Postgres tables

Schema files are in `lib/db/src/schema`.

| Table | File | Columns (summary) |
| --- | --- | --- |
| `sessions` | `lib/db/src/schema/auth.ts` | `sid`, `sess` (JSON), `expire` |
| `users` | `lib/db/src/schema/auth.ts` | id, email, first and last name, profile image, timestamps |
| `mobile_push_tokens` | `lib/db/src/schema/pushTokens.ts` | `userId` (references users), `expoPushToken` (unique), `platform`, `deviceName`, `enabled`, `minRisk` (default `high`), `lastNotifiedAt`, timestamps |

## Changing the schema

1. Edit the Drizzle schema in `lib/db/src/schema`.
2. Push to the development database: `pnpm --filter @workspace/db run push`.
3. If Drizzle refuses because of a data-loss warning, review the change carefully before using `pnpm --filter @workspace/db run push-force`.
4. The post-merge script (`scripts/post-merge.sh`) runs the push automatically after task merges.

Production schema changes are applied when the app is published; see [Publishing](../operations/publishing.md).

## Canonical Spine model (reference)

Described in `.migration-backup/AGENTS.md`. The account (`spine.account`) is the root anchor; department tables (sales, cs, support, finance, legal, hr, eng, product, …) reference it. Tenant scoping is required on every query.
