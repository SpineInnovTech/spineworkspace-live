# Seeded UAT — demo tenant on the TEST lane (2026-10-06)

**Lane:** TEST only. **Branch:** `feat/seeded-uat-demo-tenant` (base main `a93ce068f`;
deployed code SHA `6ce02bd6e`). **D1:** `integratewise-spine-test` / `a57dcbee-1fe6-4e10-bad7-f2a1283ca2a1`.
Machine-readable copy: [`seeded-uat-demo-tenant.json`](./seeded-uat-demo-tenant.json).

**Not in scope / untouched:** UAT-0 freeze (not started); Customer Zero canonical
`workspace_id` (Gate 4 A/B/C on hold — none invented, CZ resolution unchanged); prod D1 and
prod workers; `iw-customer-zero` rows (fingerprint below, unchanged on every run).

## Verdict

- **Seeded fixture tenant:** PASS — `tenant-demo-uat-acme` provisioned by the *real* onboarding
  code (both the `provisionExternalWorkspace` function and, locally, the HTTP
  `POST /api/v1/onboarding/workspace` route → **201** created), plus labelled domain fixtures.
  Idempotent; `--reset` removes only demo rows; prod is refused.
- **Any-user path on the branch code (local workers → remote test D1):** steps 2–10 **PASS**;
  seeded data shows in Work profile, Work projection/compose (9 demo entities, active focus
  Northwind) and Context Assembly (anchor + evidence + ticket/contact relationships).
  Step 1 (`auth/me`) BLOCKED: needs a Descope session.
- **Live `gateway-test` (`069a4872-…`, this branch):** all steps **BLOCKED 401** — no Descope test
  user/session and no `DEMO_AUTH_SECRET` on the test lane. Fail-closed as expected.

## Demo tenant

| Item | Value |
| --- | --- |
| tenant_id | `tenant-demo-uat-acme` (derived by provisioning from principal `demo-uat-acme`) |
| workspace_id | `ws-tenant-demo-uat-acme` (created by provisioning, new in this PR) |
| owner | `demo-uat-acme` / `owner@demo-uat-acme.example` (role owner) |
| label | Acme Robotics — DEMO (Seeded UAT fixture) |
| markers | id prefix `demo-uat-acme-`; `{"is_demo":true,"source":"uat_seed"}`; `source`/`source_tool`=`uat_seed` |
| story | Northwind Logistics (DEMO): health 38, renewal in 21 days, usage −41%, champion left, SLA-breach ticket; goal "Protect Q4 renewals", KPI GRR 87.5% vs 92% target |

## Row counts (`tenant-demo-uat-acme`, after final seed)

| Table | Rows |
| --- | --- |
| `tenants` | 1 |
| `tenant_users` | 1 |
| `workspaces` | 1 |
| `tenant_spine_config` | 1 |
| `spine_entities` | 15 |
| `spine_entity_links` | 12 |
| `entity_spine` | 13 |
| `spine_relationships` | 2 |
| `source_links` | 3 |
| `tenant_view_registry` | 2 |
| `active_work_context` | 1 |
| `decide_data` | 2 |

Customer Zero fingerprint (unchanged before/after every seed and reset):

| Table | CZ rows |
| --- | --- |
| `tenant_users` | 3 |
| `spine_entities` | 872 |
| `entity_spine` | 0 |
| `tenant_view_registry` | 2 |
| `active_work_context` | 1 |
| `workspaces` | 0 |
| `tenant_spine_config` | 0 |

Seed runs: seed → seed (idempotent, `created=false`, same counts) → reset (all 0) → seed →
reset (all 0) → seed with `--provision=gateway` against the local branch gateway (**201**,
`created=true`, `workspace_id=ws-tenant-demo-uat-acme`). `--env prod` refused.

## Any-user step table — live `gateway-test` (no credential available)

| Step | Call | HTTP | Result | Reason |
| --- | --- | --- | --- | --- |
| 1. auth/me resolves tenant | `GET /api/v1/auth/me` | 401 | **BLOCKED** | no session token available on this lane (needs Descope test user or sanctioned test token) |
| 2. onboarding provisions / returns own tenant | `POST /api/v1/onboarding/workspace` | 401 | **BLOCKED** | no session token available on this lane (needs Descope test user or sanctioned test token) |
| 3. workbench actor carries provisioned workspace | `GET /api/v1/workbench/actor` | 401 | **BLOCKED** | no session token available on this lane (needs Descope test user or sanctioned test token) |
| 4. Work profile (tenant_spine_config + workspaces) | `GET /api/v1/workspace/profile` | 401 | **BLOCKED** | no session token available on this lane (needs Descope test user or sanctioned test token) |
| 5. Work projection profile resolves (Work list entry) | `GET /api/v1/projections/profile?view=accounts&projection=account-success` | 401 | **BLOCKED** | no session token available on this lane (needs Descope test user or sanctioned test token) |
| 6. Work list compose shows seeded entities | `GET /api/v1/projections/compose/account-success?view=accounts&projection=account-success` | 401 | **BLOCKED** | no session token available on this lane (needs Descope test user or sanctioned test token) |
| 7. Context Assembly (Work page call: entity+evidence) | `POST /api/v1/context:fetch` | 401 | **BLOCKED** | no session token available on this lane (needs Descope test user or sanctioned test token) |
| 8. Context Assembly relationships (ticket + contact) | `POST /api/v1/context:fetch` | 401 | **BLOCKED** | no session token available on this lane (needs Descope test user or sanctioned test token) |
| 9. Dashboard creamy entities (D1 spine_entities) | `GET /api/v1/pipeline/entities?limit=5` | 401 | **BLOCKED** | no session token available on this lane (needs Descope test user or sanctioned test token) |
| 10. Isolation: demo session cannot claim Customer Zero | `GET /api/v1/workbench/actor` | 401 | **BLOCKED** | no session token available on this lane (needs Descope test user or sanctioned test token) |

## Any-user step table — branch code, local workers against remote test D1

`wrangler dev` of this branch (gateway + context-fetch, throwaway local secrets, demo-harness
token signed locally, D1 binding `remote=true` → test D1). **Not the deployed worker.** Compose
read `spine_entities` via the D1 fallback (no PIPELINE/Hyperdrive bindings locally).

| Step | Call | HTTP | Result | Reason |
| --- | --- | --- | --- | --- |
| 1. auth/me resolves tenant | `GET /api/v1/auth/me` | 401 | **BLOCKED** | auth/me accepts Descope or legacy gateway JWT only; demo-harness token is not an auth/me credential (by design) |
| 2. onboarding provisions / returns own tenant | `POST /api/v1/onboarding/workspace` | 200 | **PASS** | tenant_id=tenant-demo-uat-acme created=false workspace_id=ws-tenant-demo-uat-acme |
| 3. workbench actor carries provisioned workspace | `GET /api/v1/workbench/actor` | 200 | **PASS** | workspace_id=ws-tenant-demo-uat-acme roles=["owner"] |
| 4. Work profile (tenant_spine_config + workspaces) | `GET /api/v1/workspace/profile` | 200 | **PASS** | workspace=ws-tenant-demo-uat-acme department=account-success role=owner |
| 5. Work projection profile resolves (Work list entry) | `GET /api/v1/projections/profile?view=accounts&projection=account-success` | 200 | **PASS** | status=configured workspaceId=ws-tenant-demo-uat-acme activeEntityId=demo-uat-acme-acct-northwind |
| 6. Work list compose shows seeded entities | `GET /api/v1/projections/compose/account-success?view=accounts&projection=account-success` | 200 | **PASS** | 9 demo entities in composed Work view |
| 7. Context Assembly (Work page call: entity+evidence) | `POST /api/v1/context:fetch` | 200 | **PASS** | anchor entity assembled from entity_spine with seeded evidence |
| 8. Context Assembly relationships (ticket + contact) | `POST /api/v1/context:fetch` | 200 | **PASS** | related demo entities: demo-uat-acme-contact-cfo, demo-uat-acme-ticket-sla-breach |
| 9. Dashboard creamy entities (D1 spine_entities) | `GET /api/v1/pipeline/entities?limit=5` | 200 | **PASS** | 5 demo entities |
| 10. Isolation: demo session cannot claim Customer Zero | `GET /api/v1/workbench/actor` | 403 | **PASS** | Tenant mismatch → 403 |

Intermediate run (before the schema-drift fixes) had 4 → 500 `no such column: department`,
7/8 → 500 `no such column: formation_json`, 9 → 500 `no such column: payload` (see JSON).

## Fixes in this PR

| # | Blocker | Fix |
| --- | --- | --- |
| B6 | Onboarding `tenant_users` insert omitted NOT NULL `name`; `INSERT OR IGNORE` silently dropped the owner → orphan tenant, no membership | Insert `name` (email local-part / user id); verify membership or fail 409 `workspace_provisioning_failed` |
| B7 | Provisioning never created a `workspaces` row | Create `ws-<tenantId>` ("Primary") at provision; backfill for existing non-CZ tenants; onboarding returns `workspace_id` (201 on create) |
| B8 | Non-CZ tenants had no workspace scope → context:fetch `PROJECTION_POLICY_INVALID`, empty actor workspace | `resolveWorkspaceScope()`: team ‖ org ‖ (non-CZ only) tenant's `workspaces` row, used for actor / context:fetch claim / projections. CZ path unchanged |
| B9 | Demo-harness forced every identity onto the Customer Zero profile | Non-CZ demo identities resolve generically (profile → external workspace) |
| B10 | Work profile 500 — test D1 `tenant_users` has no `department` | Fallback query; department from metadata / spine config |
| B11 | `/pipeline/entities`, search, dashboard 500 — test D1 `spine_entities` has no `payload` | Introspect once (`PRAGMA table_info`), use `payload` or `metadata` |
| D1 | context-fetch read path missing tables/columns on test D1 | Hand-applied additive SQL `services/context-fetch/ops/test-d1/0001…`, `0002…` (ops doc `docs/operations/d1-context-fetch-test-read-path-align.md`) |

Tests: `external-workspace.test.ts` (node:sqlite on live test-D1 DDL, 4), `demo-harness-external-tenant.test.ts` (2),
`workspace-spine-test-d1-shape.test.ts` (2) — pass. Full gateway suite: 416 pass / 2 fail — both
`gateway.test.ts` "outer adaptive projection boundary" failures are pre-existing on main. `tsc`: 23 pre-existing errors, none in changed files.

## Worker versions (TEST lane)

| Worker | Version | Redeployed here |
| --- | --- | --- |
| `gateway-test` | `069a4872-1e7c-4088-ae8b-dc12130021f6` | **yes** |
| `context-fetch-test` | `8b3cf339-c2ab-4176-90b1-0514d04a5d44` | no |
| `spineworkspace-spine-test` | `7536b0af-e6fc-4654-ac8c-8b037c44009e` | no |
| `integratewise-spine-test` | `5892b2a9-7a5c-4e38-8428-030e61948cf3` | no |
| `connector-sync-test` | `0ca72b81-52b9-4213-9a9b-9b9a01426d00` | no |
| `pipeline-test` | `d496684f-c217-4a88-973f-d94b0c7b83bc` | no |
| `mcp-connector-test` | `ee9a097a-6254-446b-829b-3da6d615d918` | no |

`gateway-test` previous version: `18a48093-735e-4b22-844f-a2153c235397`. Deployed via
`pnpm deploy:gateway:test` at 2026-10-06 07:24 IST (01:54 UTC).

## Remaining blockers (ranked)

1. **No test-lane session credential.** No Descope test user/session for the test project and no
   `DEMO_AUTH_SECRET` on `gateway-test`, so the live any-user walk cannot run. Needs the user: create
   a Descope test user (e.g. `owner@demo-uat-acme.example`) and hand a session JWT via `UAT_BEARER`,
   **or** provision `DEMO_AUTH_SECRET` on gateway-test (Secrets Store) for demo-harness tokens.
2. **Live Work compose source.** Deployed compose reads PIPELINE → Neon `spine_entities` before the D1
   fallback; seed writes D1 only. Whether demo rows appear live depends on pipeline/Neon — unverified.
3. **`entity_spine` is empty for CZ** (872 `spine_entities`, 0 `entity_spine`): Context Assembly for CZ
   has nothing to read until a spine_entities → entity_spine projection/backfill exists.
4. **Test D1 schema drift** without `d1_migrations`; hand ALTERs only. Rebuild from canonical
   migrations. Legacy NOT NULL cols in `entity360_projection_snapshots` would break a formed snapshot insert.
5. **`AuthorityResolver` auto-insert into `tenant_users` also omits `name`** (same silent-drop as B6).
6. **`auth/me`** accepts only Descope/legacy JWT (no demo-harness), and `tenant_users.email` is globally UNIQUE (one tenant per email).
7. **CZ hard-codes remain** (`ensureCustomerZeroMembership` writes on read, email-domain lookup,
   `team-iw-customer-zero`) — intentionally untouched pending Gate 4.
8. Known drift: `gateway-test` SPINE binding → `integratewise-spine-test` (same D1).

## Addendum — live walk with a Descope test user (2026-10-06 ~07:50 IST): BLOCKED at step 1

The user approved creating a Descope **test user** with the keychain `DESCOPE_MANAGEMENT_KEY`. The preflight project check stopped it, and **no Descope user was created**:

| Check | Result |
| --- | --- |
| Descope project trusted by `gateway-test` (`services/gateway/wrangler.toml` `[env.test] DESCOPE_PROJECT_ID`) | `P3HJyxnAdfub8F7R5kDaaYWyJWTW`. **The same id is set for `[env.dev]`, `[env.test]` and `[env.prod]`** (one shared project). |
| Keychain items | `SpineWorkspace-DESCOPE_PROJECT_ID` = `P3FsuxiG33B1n0G6601XP9bn75Yp` (the legacy SpineWorkspace project, referenced only in archived docs and `infrastructure/secrets/registry.yaml`). `scripts/load-keychain.sh` looks for `SpineWorkspace-*` names, which don't exist in the keychain. |
| Read-only probe `GET /v1/mgmt/user?loginid=<nonexistent>` with the keychain key | Against `P3HJ…`: **401 E111005 "Management key does not match project"**. Against `P3Fsux…`: 400 (key valid there). |

Result: the only available management key belongs to a different Descope project, so the live walk was not run. Live steps 1–10 stay **BLOCKED (401, no session)**. `gateway-test` is unchanged at `069a4872-1e7c-4088-ae8b-dc12130021f6`; nothing was redeployed and no D1 writes were made.

To unblock, one of these is needed:
1. A management key for `P3HJyxnAdfub8F7R5kDaaYWyJWTW`. It exists in the Cloudflare Secrets Store as `DESCOPE_MANAGEMENT_KEY` but can't be read back from there; generate one in the Descope console and add it to the keychain, e.g. as `SpineWorkspace-DESCOPE_MANAGEMENT_KEY`.
2. Or a Descope session JWT for a test user in that project, handed over via `UAT_BEARER`.

**Note:** `P3HJ…` is also the **prod** identity project. Descope test users created there live in the prod project, though they are flagged as test users and can be bulk-deleted. A separate Descope project for the test lane is worth considering.

## Addendum 2 — LIVE walk on gateway-test with Descope project P3KIm (2026-10-06 ~08:23 IST): owner 10/10 PASS

The test lane now trusts the new Descope project `P3KImUawqbaEhUX8Ihoep2ojGTNt` (PR #321). Sessions came from
Descope test users through `POST /v1/mgmt/tests/generate/otp` and then `/v1/auth/otp/verify/email` (box only; no token printed or stored).
`gateway-test` runs the combined branch `uat/p3kim-live-walk` (`930a75401`: #321 + #320), version
**`886d8b05-3877-49f0-b63b-6a6cb0cd043f`**. `context-fetch-test` is unchanged at `8b3cf339`.

### Two live-only defects found and fixed (TEST lane)
1. **Mismatched context-assertion secret (401 `GATEWAY_ASSERTION_INVALID`, steps 7–8).** The live `context-fetch-test`
   (Gate 2 provisioning, branch `evidence/uat0-gate2-worker-reclaim-provision`, not merged) binds Secrets Store
   `CONTEXT_FETCH_ASSERTION_SECRET_TEST`, but `main`'s gateway `[env.test]` still names `CONTEXT_FETCH_ASSERTION_SECRET`.
   So every gateway-test deploy from main signs with a different key. This branch now names `_TEST` in both
   `services/gateway/wrangler.toml` and `services/context-fetch/wrangler.toml` `[env.test]` (prod is unchanged).
2. **The demo owner principal didn't match Descope (503 `PROJECTION_AUTHORITY_UNAVAILABLE`, steps 5–6).** auth/me resolves the
   tenant by email, but `AuthorityResolver` keys membership on `tenant_users.id = sub`. With the seeded placeholder
   `demo-uat-acme` it fell into auto-provision, whose insert fails on test D1 (blocker 5). Fixed with
   `services/context-fetch/ops/test-d1/0003_bind_demo_owner_descope_principal.sql`, which rebinds the owner to Descope user
   `U3KIod3JhSNoudyQxZmyTESVJwRJ`, scoped to `tenant-demo-uat-acme` (38 rows written). Customer Zero counts before and after were identical
   (tenant_users 3, spine_entities 872, entity_spine 0, decide_data 2, active_work_context 1).
   Tenant and workspace ids are unchanged. **Re-seeding must keep this binding**: re-apply 0003 after `seed-demo-tenant.ts`.

### Live step table (gateway-test 886d8b05)
| Step | owner@demo-uat-acme.example (`U3KIod3J…`) | newuser+20261006024150@demo-uat-acme.example (`U3KIocxx…`) |
| --- | --- | --- |
| 1. auth/me | PASS 200, `tenant-demo-uat-acme` | 200, own tenant `tenant-u3kiocxxi047xojcdvpmxwjtmve9` (expected: not the demo tenant) |
| 2. onboarding | PASS 200, existing tenant, `created=false` | 201 on the first call (`created=true`), then 200 `created=false`. Clean self-serve tenant |
| 3. workbench actor | PASS 200, `ws-tenant-demo-uat-acme`, roles [owner] | 200, own workspace, roles [owner] |
| 4. Work profile | PASS 200, department account-success, role owner | 200, default "Executive Leadership", domain personal |
| 5. projection profile | PASS 200, configured; activeEntityId `demo-uat-acme-acct-northwind` | 200 `forbidden_view` (no account-success view registered: empty Work) |
| 6. Work list compose | PASS 200, **9 demo entities** | 403 `PROJECTION_FORBIDDEN_VIEW`, 0 demo ids |
| 7. Context Assembly (entity+evidence) | PASS 200, **Northwind Logistics (DEMO)** anchor + seeded evidence | 404 `PROJECTION_NOT_FOUND` |
| 8. Context relationships | PASS 200, contact-cfo + ticket-sla-breach | 404 `PROJECTION_NOT_FOUND` |
| 9. Dashboard entities | PASS 200, 5 demo entities | 200, 0 entities (`creamy=false`) |
| 10. CZ isolation (`x-tenant-id: iw-customer-zero`) | PASS 403 | PASS 403 |

The script asserts demo-tenant values, so the new user's steps 1–9 print `FAIL` in raw output. For a fresh user they are the
**expected empty-state result**: no demo or CZ data leaks, and the user gets their own tenant. Machine-readable results: `seeded-uat-demo-tenant.json` →
`live_descope_p3kim`. Earlier blocker 1 (no session) is resolved. Blocker 2 (live compose source) is resolved for
this tenant: the deployed compose returned the D1 demo rows.
