# Evidence — TEST membership migration decision matrix (2026-10-08)

Redaction-first. Answers the PR #374 re-review question: which D1 database owns each `tenant_users` rebuild. **Updated 2026-10-08 ~19:10 UTC after the live TEST schema audit — the audit found a third shape, and migration `024` is the rebuild that applies to it.**

## Live TEST schema audit (2026-10-08T13:32Z, read-only via Cloudflare API)

Database `spineworkspace-spine-test` (`a57dcbee-…`), table `tenant_users`, read verbatim from `sqlite_master`:

```sql
CREATE TABLE tenant_users (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,          -- globally unique email
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  status TEXT NOT NULL DEFAULT 'active',
  metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
, last_seen_at TEXT)
```

- **10 rows, 10 distinct emails, 8 tenants, all `active`.** No duplicate emails → relaxing `UNIQUE(email)` to `UNIQUE(tenant_id, email)` is lossless.
- Columns `principal_id`, `avatar_url`, `department`, `awareness_profile_id`, `plan` **do not exist**.
- **Consequence: `023` fails outright** (its `INSERT…SELECT` references `department`/`awareness_profile_id`/`plan`) **and `0011` fails outright** (references `avatar_url`). Neither committed migration applies to the live shape.
- One legacy Customer Zero row carries an empty email/name (`K3JxIbbz…`, admin) — preserved as-is by the rebuild.
- Pre-migration backup: full row dump of `tenant_users` (10 rows incl. `metadata` with password-hash material) and `tenants` (8 rows) captured 2026-10-08T13:32Z, stored **outside the repository** (`.cursor/projects/…/backups/d1-test-tenant-users-2026-10-08T1332Z.json`; contains PII + credential hashes, never commit).

## Rebuild shapes

| Migration | Source shape it expects | Rebuilt shape |
| --- | --- | --- |
| `sql-migrations/d1/023` | gateway-auth `016` (no `avatar_url`, has `department`/`awareness_profile_id`/`plan`) | no `avatar_url`; `name` nullable |
| `services/tenants/migrations/0011` | tenants `0001+0004` (has `avatar_url`) | keeps `avatar_url`; `role`/`status` NOT NULL |
| **`sql-migrations/d1/024`** | **live TEST shape (verified above)** | `principal_id` backfilled from `id`; `name` NOT NULL; `UNIQUE(tenant_id, principal_id)` + `UNIQUE(tenant_id, email)`; `last_seen_at`/`metadata` preserved |

## Collision matrix (verified against the SQL, not inferred)

| Order on one database | Result |
| --- | --- |
| `023` on live TEST shape | **fails immediately** (missing `department`) |
| `0011` on live TEST shape | **fails immediately** (missing `avatar_url`) |
| **`024`** | **the only applicable rebuild for the live shape** |

## Consumer dependency

`services/tenants/src/index.ts` (`GET /v1/tenants/:tenantId/users`) is shape-tolerant since PR #374 (`SELECT *`, stable `avatar_url` null fallback), covered by `services/tenants/src/tenant-users-list.test.ts`. Gateway code does not reference `avatar_url`. `SQL_TENANT_PRINCIPAL_MATCH` resolves legacy rows because `024` backfills `principal_id = id`.

## TEST procedure (revised after the audit)

1. ~~CircleCI green~~ — substituted by the local gate (credits exhausted), see `local-gate-repairs.md`.
2. ~~Backup~~ — done (see above).
3. ~~`PRAGMA table_info`~~ — done: live shape is the third shape; `024` applies.
4. Apply `024` to `spineworkspace-spine-test` only. Do **not** run `023` or tenants `0011` on this database. Record tenants migration `0011` as superseded in the tenants `d1_migrations` ledger so a later `wrangler d1 migrations apply` does not attempt it against a table that lacks `avatar_url`.
5. Verify post-conditions: 10 rows preserved, `principal_id` populated on every row (backfilled from `id`), `UNIQUE(tenant_id, principal_id)` + `UNIQUE(tenant_id, email)` present, global `UNIQUE(email)` gone, then prove one principal in two tenants through the sync path.
6. Deploy TEST Gateway (embeds tenants), Store, and app builds after step 5.
7. Production `spineworkspace-spine-cache` follows the same procedure — **its own `PRAGMA` audit is mandatory first**; if prod carries a different shape, `024` must be re-verified against it before any prod migration.

## Migration test

`services/gateway/src/tenant-users-live-shape-migration.test.ts` reconstructs the live DDL verbatim and proves: row preservation, `principal_id` backfill, `name`/`principal_id` NOT NULL, global-unique email relaxed to per-tenant, duplicate `(tenant_id, principal_id)` rejected, legacy CZ empty-email row preserved, and legacy rows resolving through `SQL_TENANT_PRINCIPAL_MATCH`.

## Not proven

- The prod `spineworkspace-spine-cache` shape (needs the same `PRAGMA` audit before any prod migration).
- `024` not yet applied to TEST (application is the next gated step).
- T1–T3 remain NO-GO; no Workers redeployed.