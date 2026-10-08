# UAT-0 Gate 5: principals and the identity → workspace → Work access path (2026-10-05 IST)

**Captured:** 2026-10-05 22:00 IST
**Repo SHA (main tip):** `f3ae8f16cc9ae8a2d2ed1be8cb308fd5e4da2bd0`
**Machine:** Nirmals-MacBook-Air (`a4d844ca-e500-4a24-a4ff-d4925129fdc4`)
**CF account:** `a1bbbb12a32cdbb68dd170b09fe8b5f3`
**Deployed runtime read:** `gateway-test` version `abecdb56-737d-44c6-8a48-2025e4cce216` (deployed 2026-10-05 21:30 IST)

**Method:** Read-only.
- Test-lane D1 `a57dcbee-…` (`integratewise-spine-test`) and the prod cache D1 `ed1f534a-…` (`integratewise-spine-cache`, cross-reference only) were queried with `SELECT` only.
- Schema fit was checked with `EXPLAIN` (compiles a statement without running it). A follow-up `SELECT` confirmed no rows were created: 4 tenants, 6 tenant_users, 0 `explain-only` rows.
- `gateway-test` was read through the settings endpoint (binding names only, no secret values) and a literal scan of its deployed bundle.
- Repo code on main was read for `services/gateway` and `apps/web`.
- Prior Descope evidence (2026-10-03) was reused. **Descope was not called today**, because that needs the management key.

**Not done:** no writes to D1, Descope, or Workers. No freeze created. No workspace_id invented. No workspaces seeded. No gateway hard-codes changed. No session tokens were minted or used. Metadata secrets (for example the `password_hash` on the cert-operator row) are deliberately left out of this doc.

## Gate posture

| Gate | Status |
| --- | --- |
| Gate 1 | UNPINNED (no freeze) |
| Gate 2 | VERIFIED (prior) |
| Gate 3 | PARTIAL (dual SPINE / hermes name drift) |
| Gate 4 | **BLOCKED**: workspace_id CONFLICT (PR #314), still held |
| **Gate 5** | **PARTIAL**: founder/owner principal VERIFIED. account_success MISSING. Approver MISSING. Live session BLOCKED. The generic any-tenant path has **3 hard breaks** (B1 to B3 below) |
| UAT-0 freeze | **NOT CREATED** |

## 1. Customer Zero principals (test lane D1 `tenant_users`, tenant `iw-customer-zero`)

Schema: `tenant_users(id PK, tenant_id, email NOT NULL UNIQUE, name, role, status, metadata, created_at, updated_at, last_seen_at)`. Note that `email` is **globally UNIQUE**: one email can belong to only one tenant.

| UAT role | Principal id | Email | D1 role / status | Identity class | Runtime role (gateway-test) | Runtime workspace_id | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **founder / owner** | `U3JTnantN8p3F9RWrVP55mp53Alh` | `founder@spineworkspace.com` | owner / active. Created 2026-09-27 10:35 IST by gateway JIT. `last_seen_at` NULL | Descope user (matches the Descope freeze subject, live-confirmed 2026-10-03; Descope status was `invited`) | `owner`, because the email is in the hard-coded `CUSTOMER_ZERO_FOUNDER_EMAILS` list | `team-iw-customer-zero` (hard-coded, no row; see Gate 4) | **VERIFIED** (id, tenant, role). Descope account activation: **PARTIAL** (was `invited`). Live session: **BLOCKED** |
| **account_success / admin operator** | none | — | No row with role `account_success`, `csm`, or `manager`. No other human admin | — | — | — | **MISSING** |
| (stale cert operator) | `user-cz-cert-operator` | `cz-***@integratewise.ai` | admin / active. metadata `purpose=cz-account-loop-cert`, `expires=2026-09-17` (**expired**), and it holds a legacy password hash. Last seen 2026-09-16 09:35 IST | Legacy gateway-JWT user, **not** on the CZ email domain | **Unreachable**: gateway-test has Descope configured, so the legacy JWT branch never runs and this principal cannot authenticate | n/a | **BLOCKED / stale**. Not a valid UAT operator. Recommend the owner deactivate it (not done here: identity is read-only) |
| (host key, not a human) | `K3JxIbbzqBaFZVBjDLG05AIuSEto` | `""` (empty) | **admin** / active. Created 2026-09-27 12:25 IST, updated 2026-09-28 17:23 IST | Descope access key (host class: no email, `K…` id) | `host` in memory (human routes return 403 `human_session_required`) | `org-iw-customer-zero` | **PARTIAL**: the D1 role (`admin`) and runtime role (`host`) drift. Not usable as an operator principal |
| **approver** (if distinct) | none | — | No `approver` or `manager` role row | — | The CZ profile can only produce `owner` or `admin`. `apps/web` `rolePermissions` gives `proposal:approve` to owner and admin as well | — | **MISSING**. There is no separation of duties: the founder approves their own proposals |
| (founder email, no row) | — | `nirmal@spineworkspace.com` | **no test-lane row** | In code `CUSTOMER_ZERO_FOUNDER_EMAILS` | Would be JIT-inserted as `owner` on first CZ-domain sign-in | `team-iw-customer-zero` | **MISSING** (not invented) |

Cross-reference, prod cache D1 (`ed1f534a-…`), 6 CZ rows:
- `usr-nirmal` (owner)
- `user-connect-cz` (owner)
- `U3JTnantN8p3F9RWrVP55mp53Alh` (owner)
- `demo-user-001` (admin)
- `U3K07CWupNcB64ONo9mS1zkIvFtj`, `proof-readpath-264@spineworkspace.com` (admin, a proof user that JIT auto-admitted)
- `K3K2VMGIUzbuCUYojHubKwPlcChi`, empty email (admin, a host key)

This confirms in a second lane that **any authenticated `@spineworkspace.com` identity is silently made a CZ admin**, and that host keys land in `tenant_users` as `admin`.

Non-CZ tenants in test D1, for comparison: 3 legacy UUID tenants (`integratewise`, `integratewise-founder`, `test-tenant`). Each has 1 owner, all with `@integratewise.ai` emails, and each has a `workspaces` row (`Default`, UUID id). All three were created 2026-08-17 by the **legacy password signup** (`services/gateway/src/auth.ts` inserts `tenants` + `tenant_users` + `workspaces`).

## 2. Freeze / UAT principal field classification

| Field | Status | Value / note | Evidence |
| --- | --- | --- | --- |
| `principal.founder.actor_id` | **VERIFIED** | `U3JTnantN8p3F9RWrVP55mp53Alh` | test D1 `tenant_users`, prod cache D1, Descope live confirm 2026-10-03 (`subject_matched=true`) |
| `principal.founder.tenant_id` | **VERIFIED** | `iw-customer-zero` | test D1 |
| `principal.founder.role` | **VERIFIED** | `owner` | The D1 role and the code founder list agree. **But the runtime ignores the D1 role for CZ** and derives it from the email list |
| `principal.founder.descope_status` | **PARTIAL** | `invited` as of 2026-10-03 | `p0-6-one-access-descope-live-confirm.json`. Not re-read today (needs management key) |
| `principal.founder.workspace_id` | **BLOCKED** (Gate 4 CONFLICT) | runtime emits `team-iw-customer-zero` | deployed bundle literal. No `workspaces` row |
| `principal.founder.live_actor_probe` | **BLOCKED** | `GET /api/v1/workbench/actor` was not run | needs a real Descope session for the founder. None was minted or invented |
| `principal.account_success.*` | **MISSING** | — | no matching role or row |
| `principal.admin_operator.*` | **MISSING** | `user-cz-cert-operator` is expired and unreachable. `K3Jx…` is a host key | test D1 and gateway-test bindings |
| `principal.approver.*` | **MISSING** | — | no approver or manager row. CZ profile has no approver role |
| `principal.host_key.role` | **PARTIAL** | D1 `admin`, runtime `host` | `ensureCustomerZeroMembership` writes `resolveCustomerZeroProfile("").role` = `admin` |
| Descope tenant membership for CZ users | **PARTIAL** | Not consulted for CZ-domain humans | `mapDescopePrincipal` short-circuits on email domain before reading `tenants` |

## 3. How identity → tenant → workspace → Workbench actor is *supposed* to work for any tenant

Target product behavior:
1. A **new user** signs up, onboards, gets a tenant + workspace, and lands in durable Work.
2. An **existing customer** logs in and goes straight to Work.

What the code on main and the deployed gateway-test do today:

### 3a. New user (non-CZ domain)

| Step | Component | Behavior | Verdict |
| --- | --- | --- | --- |
| 1 | `/signup` → Descope flow → `/auth/callback` | The credential is posted to web `POST /api/auth/session`, which validates the Descope JWT server-side and sets the httpOnly `iw_session` cookie | OK (code) |
| 2 | `resolvePostAuthReturnTo` (`apps/web/lib/auth/post-auth-destination.ts`) | Calls gateway `GET /api/v1/auth/me`. Tenant → `/workspace/my-work`. No tenant → `/onboarding/welcome` | **BROKEN (B2)**: gateway `/api/v1/auth/me` (`auth.ts handleMe`) only verifies **legacy gateway JWTs** and rejects Descope tokens with 401. The web treats `!ok` as "go to workspace". The success shape is `{user, tenant:{id}}`, but the web reads `tenant_id` / `profile.tenant_id`. So this routing decision never works |
| 3 | `apps/web/proxy.ts` guard | `/workspace*` needs a session cookie **and** a signed `onboarding` cookie with `completed=true`. Otherwise it redirects to `/onboarding` → `/onboarding/welcome` | OK for a new user (lands in onboarding regardless of step 2) |
| 4 | `DiscoverOnboarding` → web `POST /api/onboarding/start-workspace` → gateway `POST /api/v1/onboarding/workspace` | Gateway auth. Descope non-CZ: `fetchProfileByEmail` (email → `tenant_users`, any tenant, `LIMIT 1`), then `findExternalWorkspace(user.id)`, then the Descope `tenants` claim. With no tenant, `provisionExternalWorkspace` runs | — |
| 5 | `provisionExternalWorkspace` (`services/gateway/src/external-workspace.ts`) | `INSERT OR IGNORE tenants(tenant-<sub-slug>, plan free)`, then `INSERT OR IGNORE tenant_spine_config(..., schema_version, subscription_tier, ...)`, then `INSERT OR IGNORE tenant_users(owner)`. **No `workspaces` row** | **BROKEN (B1)**: `EXPLAIN` against test D1 fails with `table tenant_spine_config has no column named schema_version`. The tenant row is written first (not batched), then the throw makes the request fail **before the owner membership is written**. Result: an orphan tenant, and the user is stuck in onboarding on every retry. The deployed bundle contains the same SQL (literal count 1) |
| 6 | web `POST /api/onboarding/state {completed:true}` → cookie | Only reached if step 5 returns a `tenant_id` | blocked by B1 |
| 7 | `GET /api/v1/workbench/actor` | `workspace_id = team_id \|\| org_id \|\| tenant_id`. For non-CZ, team and org are null, so **`workspace_id = tenant_id`** | Consistent, but there is no `workspaces` row and no Work durability anchor |
| 8 | Work surface (`/workspace/my-work`) | Workspace profile reads `tenant_spine_config.connected_connectors, subscription_tier` | **BROKEN (B3)**: `EXPLAIN` fails with `no such column: connected_connectors` in test D1. `getWorkspaceProfile` errors for every tenant |

### 3b. Existing customer (has a `tenant_users` row)

| Step | Behavior | Verdict |
| --- | --- | --- |
| Login → session cookie | Same as 3a step 1 | OK (code) |
| Post-auth routing | B2: goes to `/workspace/my-work` by accident (the `!ok` fallback) | accidental |
| Proxy guard | The signed `onboarding` cookie is **browser-local**. On a new browser or device, or after the cookie expires, the user is redirected to `/onboarding/welcome` and has to click Continue. `start-workspace` then returns `created:false` with the existing tenant and the cookie is set again | **PARTIAL**: not "straight to Work". Onboarding completion is not server-derived from membership |
| Gateway profile | Descope non-CZ: `fetchProfileByEmail`. It is email-keyed, not keyed on the Descope `sub`, and picks an arbitrary tenant if the email existed in more than one (prevented today only because `email` is globally UNIQUE) | **PARTIAL** |
| Actor | `workspace_id = tenant_id` for non-CZ. For legacy tenants this is **not** `workspaces.id` (for example tenant `16f9…` has workspace `bdd5…`), so the actor's workspace never matches the workspaces table | **PARTIAL / drift** |

### 3c. What should be authoritative (generic model, for decision)

1. **Identity:** Descope `sub` is the actor id. Email is an attribute, not a key.
2. **Membership:** a server-side lookup on (`sub` → `tenant_users`/membership rows). The Descope `tenants` claim may bootstrap it, but **email domain must not grant tenant or role**.
3. **Workspace:** a real `workspaces` row per tenant, created at provisioning. The actor `workspace_id` should be **read from that row**, not composed from `team_id || org_id || tenant_id`.
4. **Onboarding-complete:** derived server-side (membership + tenant row + optional `onboarding_completed_at`), so an existing customer goes straight to Work from any browser.
5. **Role:** read from membership (`tenant_users.role`, or Descope roles on the tenant), never from a hard-coded email list.

## 4. Customer Zero special-casing: how CZ currently breaks the generic model

| # | Where | Behavior | Why it's a smell |
| --- | --- | --- | --- |
| S1 | `services/gateway/src/customer-zero.ts` `ensureCustomerZeroMembership` called from `index.ts` on **every authenticated request** (CF Access, demo, and Descope branches) | Runs `INSERT OR IGNORE tenants(...)` and `UPDATE tenant_users SET id=? , role=? WHERE tenant_id='iw-customer-zero' AND email=?`, inserting if no row matched | **Writes on read.** Membership is *granted* by email domain, and the member id is **re-keyed to whichever identity authority last authenticated**. CF Access sets `user-cf-<localpart>`, Descope sets the `sub`, so the same person's row id flips between them. Role is overwritten from the email list on every request |
| S2 | Same function with a host key (empty email) | `UPDATE … WHERE email=''`. Because `email` is UNIQUE, **every distinct CZ host access key re-keys the same single row**. That row is written as `role='admin'` | The host identity class ends up persisted as admin. Multiple host keys collide on one row |
| S3 | `customer-zero.ts` `resolveCustomerZeroProfile` | `org_id='org-iw-customer-zero'`, `team_id='team-iw-customer-zero'`, `role = founder list ? owner : admin` | Hard-coded workspace (Gate 4 CONFLICT source) and role. `tenant_users.role` and Descope roles are ignored for CZ humans |
| S4 | `descope-auth.ts` `mapDescopePrincipal` / `classifyTenantFromDescope` | `@spineworkspace.com` gets `tenantId='iw-customer-zero'` **before** the Descope `tenants` claim is read | Contradicts the file's own "no email-based tenant fabrication" rule. CZ is the only tenant derived from email |
| S5 | `index.ts` CF Access branch | `domain === "spineworkspace.com"` is a hard-coded literal (ignores `CUSTOMER_ZERO_DOMAIN`). `user.id = user-cf-<localpart>` | A second id scheme for the same human. gateway-test has no `CF_ACCESS_TEAM_DOMAIN` binding, so this path is likely inert in test |
| S6 | `apps/web/lib/auth/session-identity.ts` | The web duplicates the CZ domain → tenant rule (`CUSTOMER_ZERO_DOMAIN` literal) | Browser-side tenant inference, duplicated across services |
| S7 | `external-workspace.ts` | `findExternalWorkspace` / `provisionExternalWorkspace` explicitly **skip** `iw-customer-zero` rows | CZ cannot go through the generic provisioning or lookup path at all |
| S8 | `index.ts` Descope branch | `isCzPrincipal` → CZ profile; **else** generic | Two code paths. Only the generic one reads D1 membership |

Net effect: CZ "works" only because the gateway fabricates its tenant, role, and workspace from the email domain and literals, and writes membership on every request. None of that proves the generic path that real customers use. The generic path is itself broken by schema drift (B1, B3) and the `/auth/me` mismatch (B2).

## 5. Blockers for any-user login → Work

| ID | Blocker | Evidence | Affects |
| --- | --- | --- | --- |
| **B1** | `provisionExternalWorkspace` inserts `tenant_spine_config.schema_version/subscription_tier`, which don't exist in test D1. Onboarding fails after creating an orphan tenant, with no owner membership | `EXPLAIN` error (live D1); deployed bundle literal | every new non-CZ user |
| **B2** | Gateway `/api/v1/auth/me` is legacy-JWT only (Descope gets 401) and its response shape doesn't match `resolvePostAuthReturnTo` | `auth.ts handleMe`, `post-auth-destination.ts` | post-login routing for everyone |
| **B3** | `getWorkspaceProfile` selects `connected_connectors, subscription_tier`, which are missing in test D1 | `EXPLAIN` error (live D1) | Work surface profile for every tenant |
| B4 | Onboarding-complete is a browser cookie, not server state | `apps/web/proxy.ts` | existing customers on a new device |
| B5 | No `workspaces` row is created by the Descope-era provisioning. The actor `workspace_id` is composed, not read | `external-workspace.ts`, `index.ts` actor route | durable Work anchor, context-fetch row policy |
| B6 | `tenant_users.email` is globally UNIQUE, and the profile lookup is email-keyed | test D1 schema, `fetchProfileByEmail` | multi-tenant users, invited operators |
| B7 | CZ: workspace_id CONFLICT (Gate 4), no account_success or approver principal, founder Descope status `invited`, no live session probe | §1 and §2 | CZ golden path |
| B8 | `entity_spine` = 0 rows in test D1 | `SELECT COUNT(*)` | Gate 6 Work/goal from Spine |

## 6. Recommended next

1. **Owner decisions (no code here):**
   - (a) Pick the canonical workspace model (Gate 4 options). The recommended generic rule is "a real `workspaces` row per tenant, and the actor reads it".
   - (b) Name the CZ account_success and approver principals: real Descope users with explicit roles, not email-derived.
   - (c) Deactivate the expired `user-cz-cert-operator`.
2. **Fix PRs (separate, reviewed):**
   - B1/B3: align test D1 `tenant_spine_config` with `services/tenants/migrations/0002` (or align the code to the live schema).
   - B2: make `/api/v1/auth/me` accept Descope (or have the web use its own `/api/auth/me`).
   - B4: derive onboarding-complete server-side.
   - B5: create a `workspaces` row at provisioning.
   - Replace `ensureCustomerZeroMembership` write-on-read with a one-time provisioned membership, and read role and workspace from D1 for CZ as well.
3. **Gate 6 (Work / goal from Spine):** expected **MISSING**. Test D1 `entity_spine` = 0 rows, and context-fetch filters on `attributes_json.workspaceId`, which is undecided (Gate 4). Gate 6 can only document the Work and goal read path and confirm emptiness until hydration runs under a decided workspace id.
4. Re-run Gate 5 with a live `GET /api/v1/workbench/actor` for the founder once a real Descope session exists, and once the founder Descope status is confirmed `enabled`.
