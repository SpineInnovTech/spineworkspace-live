# Replacing the Workbench examples' infrastructure with the Platform

Date: 2026-12-02
Inputs: `account-success.zip` and `business-workbench.zip` (Lovable/TanStack Start exports).
Status: analysis + replacement plan. No code from either archive was merged into this repository.

---

## 1. What the two archives actually are

| | account-success | business-workbench |
| --- | --- | --- |
| Stack | TanStack Start + Cloudflare, React, Tailwind | same |
| Routes | **26** | **43** (incl. `$dept.execute`, `$dept.twin`, `$dept.gate`, `bi`) |
| Components | **61** | **64** |
| Server functions | **22** (`createServerFn` + `context.supabase.from(...)`) | **0** |
| Files touching Supabase | 14 | 10 |
| Auth | `@lovable.dev/cloud-auth-js`, `auth.tsx`, `requireSupabaseAuth` | same, plus `auth-middleware` / `auth-attacher` |
| Data seam | `accountsStore.ts` → `workspaceSync.loadAccounts/saveAccount` | `integrations/projectionSdk/client.ts` → `IW_API_BASE_URL` |
| Extras | `integration-catalog`, `integration-consent`, `connection-key-crypto.server`, `queue.ts` | `lib/spine/mockData.ts`, `bookOfRecords.ts`, `memoryStore.ts`, `lib/mcp`, `mcp.ts`, `.well-known`, `drizzle/` |
| `.env` | `SUPABASE_{URL,PUBLISHABLE_KEY,PROJECT_ID}` (+ VITE_ variants) | same |

**The important finding: `business-workbench` already contains the right seam.** `projectionSdk/client.ts` speaks to a
Gateway/Projection façade, distinguishes `IwApiError` from `IwProjectionUnavailable`, and tells renderers to show an
empty/coming-soon state rather than fake data. That is the model; everything else in both archives should converge on it.
`account-success` is the opposite: business logic wired straight into `context.supabase.from(...)` in 22 server functions.

## 2. What is worth keeping

Keep, unchanged where possible:

- **Screens and components** — 61 and 64 components, 26 and 43 routes. This is the best existing Human Workbench UI.
- **Domain logic with no infrastructure in it**: `approval-rules.ts`, `dashboard.ts`, `l1.functions` shape, account health
  and risk models, `$dept.*` route structure with twin and execute surfaces.
- **The projection seam** in `business-workbench`, which becomes the shared client.

## 3. Infra inventory and replacement map

| Concern | Where it lives today | Replace with | Contract |
| --- | --- | --- | --- |
| **Identity** | `@lovable.dev/cloud-auth-js`, `auth.tsx`, `login.tsx`, `signup.tsx` | One Auth (Clerk) through the Gateway | `POST /auth/login`, `/auth/signup`, `/auth/oauth/*`, `GET /auth/me` |
| **Session** | Supabase JWT in a cookie via `auth-attacher` | `@spineworkspace/session` cookie codec (purpose-bound, credential-bound) + handoff | `POST /auth/handoff/issue` / `redeem`, `/workbench/actor` |
| **Authorisation** | Supabase RLS + `requireSupabaseAuth` | One Access via Gateway (membership, workspace, role) | `x-expected-workspace-id`, 401/403/409 semantics |
| **Data reads** | `context.supabase.from("tasks")`, `workspaceSync.loadAccounts`, `accountsStore` hydration | Projections through the SDK | view spec / projection routes; `IwProjectionUnavailable` for unbuilt ones |
| **Data writes** | 22 × `createServerFn` inserting rows | Governed capabilities | `spine.invoke(capabilityId, input)` → approval when required |
| **Integration catalogue + consent** | `integration-catalog.ts`, `integration-consent.ts`, `connection-key-crypto.server.ts` | Platform Integration Manager | `/api/v1/activation/sources`, connection lifecycle, consent records |
| **Stored provider credentials** | `connection-key-crypto.server.ts` (local encryption) | Platform tenant-scoped connection store | no key material in the UI app at all |
| **Queue / async** | `queue.ts` local queue | Platform workflow + pipeline | `/activation/runs`, workflow triggers |
| **MCP** | `@lovable.dev/mcp-js`, `lib/mcp`, `mcp.ts`, `.well-known` routes | Spine Network MCP + tenant pool | 29-tool public contract, `mcp.spineworkspace.com/mcp` |
| **Memory / continuity** | `memoryStore.ts`, `bookOfRecords.ts` | Platform memory and continuity | memory containers, continuity resumption |
| **Persistence** | Supabase Postgres + `drizzle/` schema | Neon canonical through Platform; no app-owned database | — |
| **Fixtures** | `lib/spine/mockData.ts` | projections with an explicit empty state | never rendered as real data in a production build |

## 4. What must be deleted, not adapted

1. `src/integrations/supabase/**` (client, client.server, auth-middleware, auth-attacher, types) — both archives.
2. `connection-key-crypto.server.ts` and any provider secret handling in the app.
3. `drizzle/` and any local schema/migration.
4. `@lovable.dev/cloud-auth-js`, `@lovable.dev/lovable-auth-js`, `@lovable.dev/mcp-js`, `@supabase/supabase-js`.
5. `SUPABASE_*` and `VITE_SUPABASE_*` env vars.
6. `lib/spine/mockData.ts` from any production path (tests may keep it behind a flag).
7. `mcp.ts` and `.well-known` MCP routes — the Platform hosts the MCP surface, not each Workbench.

## 5. Phasing

| Phase | Work | Gate |
| --- | --- | --- |
| 1 | Point `projectionSdk` at the Gateway, delete `integrations/supabase/**`, replace auth with One Auth + session | a signed-in session reads one projection; no Supabase env remains |
| 2 | Convert `account-success`'s 22 server functions to capability invocations | one write goes propose → approve → execute → readback |
| 3 | Replace integration catalogue/consent with the Platform's | a connector is authorised and appears in the Platform, not in app state |
| 4 | Move MCP and memory to the Platform | tools list and memory read come from the pool, not `lib/mcp` |
| 5 | Remove fixtures and `drizzle`; empty states for everything unbuilt | a production build renders nothing invented |

## 5a. Twin wiring (complete, not decorative)

`business-workbench` already routes `$dept.twin`; `account-success` embeds Twin in the right rail. Both must run on the
Platform's Twin, never a per-app AI.

| Twin step | Platform contract | State today |
| --- | --- | --- |
| Ask / Twin Home | capability `twin.session.create` (`client.twin.ask`) | capability registered, SDK wired |
| Proposal | capability `twin.propose` — `requiresApproval: true` | registered; approval path exists |
| Context inspection | `/api/v1/intelligence`, `/intelligence/knowledge`, `/intelligence/memory` | routes exist, wiring unverified |
| Execution | propose → approve → execute → readback → reconcile | proven only on the Hermes path |
| Continuity | memory containers, resume points, `/entry` resume | partial |

Rules the Workbench UI must follow: Twin never renders a claim without evidence references; a proposal is always
visibly pending until an approval returns; an unavailable Twin shows "assistant unavailable" rather than a canned reply;
no per-domain Twin instance exists — one role-aware Twin, scoped by the session.

## 5b. The Platform registers the Workbench

The Workbench is a client of the Platform, so the Platform must carry it as one:

| Registration | Where | Change |
| --- | --- | --- |
| Application unit | `config/deployments/deployment-ownership.json` → `workbench` | flip `releaseTarget: false → true` **only after** the archive supplies real views; the note currently says so explicitly |
| Frontend target | `scripts/release/frontend-targets.mjs` | add `workbench` with host `workbench.spineworkspace.com`, worker `spineworkspace-workbench`, bindings `GATEWAY`, `SESSION`, `PLATFORM_CONSOLE_URL` |
| Build binding | `config/deployments/cloudflare-workers-builds.json` | one test + one prod entry, pathIncludes `apps/workbench/**` |
| Handoff audience | `services/gateway/src/auth-handoff.ts` → `handoffAudiences` | **done** — `https://workbench.<env>` is now an allowed destination |
| Entitlement | Platform Console → activation | the Workbench is a licensed product; the switcher shows it only when entitled |
| Switcher entry | Platform shell | appears as a second destination next to Platform, per entitlement |
| Session purpose | `packages/session` | the Workbench gets its own cookie purpose; it never verifies another app's cookie |

Order matters: merge the archive → real views exist → flip `releaseTarget` → add the build binding → entitlement. Doing
the registration first produces a deployable Worker with nothing in it.

## 6. Acceptance gates (per app)

1. `grep -r supabase src/` returns nothing; the four Lovable/Supabase packages are out of `package.json`.
2. No database connection string, service key or provider secret exists in the app.
3. Every screen's data arrives through a projection; an unbuilt projection shows the documented empty state.
4. Every mutation is a capability invocation and carries a receipt.
5. Identity, tenant and role come from the Gateway response, never from app state.
6. Cross-app entry works via handoff, with no second sign-in.

## 7. The honest risk

`account-success`'s 22 server functions are the real work: each one is a business rule entangled with a table write, and
each must become a capability with its own policy, approval threshold and readback. `business-workbench` is closer — zero
server functions — but carries fixtures (`mockData.ts`) that will look like live data if they are not removed before
anything is demoed.

Neither archive is merged here. The next step is to choose which one becomes `apps/workbench` and run phase 1 against it.
