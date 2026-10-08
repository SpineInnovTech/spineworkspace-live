# Evidence — TEST membership migration decision matrix (2026-10-08)

Redaction-first. Answers the PR #374 re-review question: which D1 database owns each `tenant_users` rebuild.

## Verified bindings

| Service | wrangler env | D1 database | Migration track |
| --- | --- | --- | --- |
| Gateway (`services/gateway`) | default / `[env.prod]` | `spineworkspace-spine-cache` | `sql-migrations/d1/016…023` |
| Gateway | `[env.test]` | `spineworkspace-spine-test` | same |
| Tenants (`services/tenants`, embedded in Gateway since v3.6) | default / staging / production | `spineworkspace-spine-cache` | `services/tenants/migrations/0001…0011` |
| Tenants | `[env.test]` | `spineworkspace-spine-test` | same |

**Both services bind the same D1 database per environment.** There is one `tenant_users` table per environment, and two migration files that rebuild it.

## Rebuild shapes

| Migration | Source shape it expects | Rebuilt shape |
| --- | --- | --- |
| `sql-migrations/d1/023` | gateway-auth `016` (no `avatar_url`) | no `avatar_url`; `name` nullable |
| `services/tenants/migrations/0011` | tenants `0001+0004` (has `avatar_url`) | keeps `avatar_url`; `role`/`status` NOT NULL |

## Collision matrix (verified against the SQL, not inferred)

| Order on one database | Result |
| --- | --- |
| `023` then `0011` | `0011` **fails** — its `INSERT … SELECT` references `avatar_url`, which `023` dropped |
| `0011` then `023` | `023` succeeds but **silently drops `avatar_url` data** — its rebuild does not carry the column |

## Consumer dependency

`services/tenants/src/index.ts` (`GET /v1/tenants/:tenantId/users`) explicitly selected `avatar_url`. After this PR's hardening commit the read is shape-tolerant (`SELECT *`, response keeps `avatar_url` with a `null` fallback) and is covered by `services/tenants/src/tenant-users-list.test.ts` for both shapes. Gateway code does not reference `avatar_url`.

## Required TEST procedure (before any migration run)

1. CircleCI gate on the PR head must be green.
2. Back up `spineworkspace-spine-test` and record `SELECT COUNT(*), MIN(created_at), MAX(updated_at) FROM tenant_users`.
3. Determine the live shape: `PRAGMA table_info(tenant_users)` — presence of `avatar_url` decides the track.
4. Apply exactly **one** rebuild:
   - no `avatar_url` column → `sql-migrations/d1/023`
   - `avatar_url` column present → `services/tenants/migrations/0011`, and **do not** also run `023` (data loss)
5. Verify post-conditions: `UNIQUE(tenant_id, principal_id)` exists, `principal_id` is populated on every row, pre-existing memberships intact, then prove one principal in two tenants.
6. Deploy TEST Gateway (which embeds tenants), Store, and app builds only after step 5.
7. Production `spineworkspace-spine-cache` follows the same matrix, after TEST certification.

## Not proven

- The live TEST shape has not been read (`PRAGMA` requires D1 access, not exercised in this session).
- Migration 023/0011 remain unapplied in every environment.
- T1–T3 remain NO-GO; no Workers redeployed.