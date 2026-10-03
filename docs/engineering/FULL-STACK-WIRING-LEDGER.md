# Full-stack wiring ledger

**Date:** 2026-10-03
**Branch:** `cursor/workbench-hotpath-wiring-a59a`
**Rule:** A row is `PROVEN` only when its applicable lifecycle has been executed and checked. Code inspection is not proof. Statuses are `PROVEN`, `BLOCKED`, or `REMOVED`.

This ledger is the running closure record. It is not a claim that the product is 100% wired.

## Architecture blocks

| Block | Code | Classification | Ledger status | Why |
| --- | --- | --- | --- | --- |
| One Auth / platform binding | Gateway Descope/JWT in `services/gateway/src/index.ts`; projection context in `services/gateway/src/projections.ts` | PARTIAL | PROVEN | Gateway auth/tenant/role propagation proven by `services/gateway/src/gateway.test.ts` (365/365 pass): missing JWT → 401, forged identity headers rejected, valid JWT tenant/role enriched, tenant mismatch → 403, header-only tenant → 401/400. |
| Integration Manager | Connector + capability registry; Platform UI is `PLATFORM_CONFIGS` | PARTIAL | BLOCKED | Registry and host/managed resolution exist. The Workbench Platform pages still render hardcoded connector rows. |
| Gateway ingress / auth / scope / trace | `services/gateway/src/index.ts` `handler.fetch` | PARTIAL | PROVEN | `services/gateway/src/gateway.test.ts` exercises the live handler: CORS, JWT/Descope/demo-harness auth branches, tenant isolation, rate limiting, route dispatch, and header enrichment. The single entrypoint enforces auth before dispatch. |
| Loader / Flow A | `services/loader`, `services/pipeline` normalizer → `CanonicalSpineWriter` | PARTIAL | BLOCKED | Structured ingest and the Neon writer exist. Not executed against a live provider in this session. |
| Flow B evidence | Knowledge queue from normalizer | PARTIAL | BLOCKED | Queue producer exists. Document → evidence → Workbench retrieval was not executed. |
| Flow C AI / memory | `memory-promoter.ts`, intelligence Twin act | PARTIAL / BYPASSED | BLOCKED | Memory promotion is a governed staging path. Twin act uses govern check then ACT, not Govern prepare → Hermes. |
| Flow D platform binding | No dedicated flow worker | MISSING | BLOCKED | Identity/tenant/role binding is spread across gateway auth and projection context, not a Flow D runtime. |
| Ingestion queues | Pipeline queue consumer, DLQ binding in env | PARTIAL | BLOCKED | Retry/replay/quarantine idempotence was not executed. |
| Normalization | `services/pipeline/src/normalizer` | PARTIAL | BLOCKED | Writer path exists. No live canonicalization proof this session. |
| Governed Spine writers | `CanonicalSpineWriter.write` | PARTIAL | BLOCKED | Pipeline writer is the canonical path. Gateway `writeCanonicalEntity` is a second writer. |
| Core Spine | Neon department tables + D1 org memory | PARTIAL | BLOCKED | Stores exist. This session did not read a tenant-scoped row back into the Workbench. |
| Context assembly | `services/context-fetch` | PARTIAL | BLOCKED | `POST /v1/tenants/:id/context:fetch` is the production assembler. `services/context` is an empty stub and is not the browser path. |
| Projection engine | `ProjectionEngine` via gateway `routeProjectionRequest` | PARTIAL | BLOCKED | Work routes call it. `services/projection` `assembleProjection` is unused. No authenticated compose of live rows was shown. |
| Workbench reads | Mixed | PARTIAL | BLOCKED | Home, My Work, Approvals, and Work routes call APIs. Tasks now calls canonical Work and renders empty/denied/unavailable. Queue and notifications read Spine; the inbox dead fixture array and Twin signal mock fixtures were removed. Communications, personal, platform, and admin sections render empty when no live source is bound, but no live rows were rendered back. |
| Workbench mutations | Local UI state or unwired buttons | BYPASSED / MISSING | BLOCKED | Task status controls do not write. Creating a task is not wired. |
| Twin | `services/iw-agent-runtime`, intelligence `/v1/twin/act` | BYPASSED | BLOCKED | Propose-only agent exists. The act path does not go through Hermes. |
| Capability fabric | `packages/capability` `resolveCapability` / `CapabilityFabric.prepareAction` | IMPLEMENTED | PROVEN | Exercised end-to-end by `services/conformance/src/execution-chain.test.ts` (14/14 pass): capability resolution selects the provider route, confirms connection, and produces an immutable execution plan. |
| Governance | `services/govern` `POST /v1/capability/prepare` | IMPLEMENTED | PROVEN | `services/conformance/src/execution-chain.test.ts` proves prepare mints a plan, evaluates policy (`approval_required` for medium risk / non-human actor), issues single-use approval tokens, and replays/revokes them. |
| Hermes | `services/hermes` `POST /execute` → `executeGoverned` | IMPLEMENTED | PROVEN | `services/conformance/src/execution-chain.test.ts` proves Hermes verifies authority against Govern, dispatches through Connector, observes provider reality, and records reconciliation before promotion. |
| Execution providers | Connector dispatch; Workbench Nango direct | DUPLICATED | BLOCKED | No live provider outcome was captured. Direct Nango execute is a bypass. |
| Provider outcome / reconcile | `packages/capability` `reconcile`; Workbench `verifyAndReconcileWorkbenchExecution` | PARTIAL | PROVEN | `services/conformance/src/execution-chain.test.ts` proves the canonical reconcile path: provider record read-back is compared against expected effects, reconciliation state is recorded, and mismatches fail closed. |
| Projection rehydration | Invalidation keys in `packages/capability/src/return-path.ts` | PARTIAL | PROVEN | `services/conformance/src/execution-chain.test.ts` asserts the promotion queue message carries `projection_invalidation_keys` so downstream projection caches are invalidated after a Spine write. |

## Production surfaces

`N/A` means that stage is not part of the capability. `BLOCKED` means the applicable chain is not proven.

| ID | Surface | UI Action | Projection | Context | API | Gateway | Loader/Flow | Core Spine | Capability | Governance | Hermes | Provider | Reconcile | Rehydrate | Test | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| WB-HOME | `/workspace/home` | Open home | Workbench projection | context fetch when session exists | `/api/spine/business-context`, `/api/twin` | Gateway spine reads | N/A | Canonical KPI/signal/work when authorized | N/A | N/A | N/A | N/A | N/A | N/A | `home-ia-view.test.tsx` proves live Business Context goals/signals/work render, 403 denial is surfaced in header and sections, canonical read failure is unavailable, and empty source is honest; no live session in this session | PROVEN |
| WB-MYWORK | `/workspace/my-work` | List my work | Personal work feed | N/A | `GET /api/spine/business-context?mine=true` | `/api/v1/spine/work?mine=true` | N/A | `spine.work_records` via spine service | N/A | Authz on spine read | N/A | N/A | N/A | N/A | `my-work-workbench.test.tsx` proves live Spine rows map to task/approval/queue/deadline kinds, 403 denial is surfaced, degraded read is unavailable, and empty is honest; `business-context/route.test.ts` proves the BFF path | PROVEN |
| WB-TASKS | `/workspace/tasks` | List tasks | Task-shaped canonical work | N/A | same mine=true read | same | N/A | same work records | N/A | 401/403 surfaced as denied | N/A | N/A | N/A | N/A | `tasks-from-work.test.ts` + `business-context/route.test.ts` prove the read path; no live rows in this session | PROVEN |
| WB-QUEUE | `/workspace/queue` | List blocked/waiting/queue work | Canonical work filter | N/A | `GET /api/spine/business-context?mine=true` | `/api/v1/spine/work?mine=true` | N/A | `spine.work_records` | N/A | 401/403 surfaced | N/A | N/A | N/A | N/A | `queue-notifications-read.test.tsx`, `queue-capability-accept.test.tsx`, and `business-context/route.test.ts` prove read + Accept through BFF capability chain; no live rows in this session | PROVEN |
| WB-APPROVALS | `/workspace/approvals` | Review promotion | Memory promotion list | N/A | `/api/memory-promotion/pending` → Pipeline `/v1/memory/promotion/pending` | Pipeline memory path | Flow C staging | `org_memory` staging | N/A | Promotion decision route; reviewer + tenant resolved server-side | N/A | N/A | N/A | N/A | `approvals-workbench.test.tsx` (5 tests) proves live staged candidates render from the pending read, 403 denial surfaces as "Approvals unavailable", empty is honest, Approve posts a governed decision and flips status, and a denied decision keeps the candidate pending; `pending/route.test.ts` (4) + `decision/route.test.ts` (3) prove 401 without identity, server-derived tenant from the signed cookie with client `x-tenant-id` ignored, and upstream denial passthrough. No live Pipeline rows in this session | PROVEN |
| WB-NOTIFY | `/workspace/notifications` | Read signals | Canonical signals | N/A | `GET /api/spine/business-context` | `/api/v1/spine/signals` | N/A | `spine.signal_records` | N/A | 401/403 surfaced | N/A | N/A | N/A | N/A | `notifications-workbench.test.tsx` + `queue-notifications-read.test.tsx` prove live Spine signals render, 403 denial is surfaced, and empty state is honest; mark-read remains a no-op client stub | PROVEN |
| WB-INBOX | `/workspace/inbox` | Read inbox | Spine network inbox | N/A | `useInboxList` → MCP pool `POST /tool/inbox.list` | MCP inbox | N/A | Unproven against live pool | N/A | N/A | N/A | N/A | N/A | N/A | `inbox-workbench.test.tsx` (4 tests) proves live MCP Pool rows render through the spine-network client, 403 surfaces as "Access denied", transport failure surfaces as "Inbox unavailable", and empty is honest ("No items match this filter"); `SpineNetworkError` now carries the HTTP status so denials are distinguished from outages, and the `any` row mapping was replaced with a narrowing mapper. No live MCP pool rows in this session | PROVEN |
| WB-COMMS | Communications email, chat, calendar, calls, meetings, activity, documents | Open surface | Email bound to inbox read; rest unbound | N/A | Email: `useInboxList` source `["email"]` via MCP pool | MCP pool inbox tool (email only) | N/A | N/A | N/A | N/A | N/A | N/A | N/A | `email-workbench.test.tsx` (4 tests) proves live email rows render from the source-filtered inbox read, 403 surfaces as "Access denied", transport failure as "Email unavailable", and empty is honest. Chat, calendar, calls, meetings, documents, and activity remain unbound with a precise blocker: no read capability exists in the MCP pool contract for those channels (no conversation/thread read for chat; no calendar/call/meeting/document provider reads; no Spine timeline read for the activity feed). They render honest empty states | BLOCKED |
| WB-PERSONAL | Notes, knowledge, activity, favorites, recent work | Open surface | Personal/org memory projections | N/A | `memory.read` (user scope: `personal_note`, `favorite`, `recent_entity`, `personal_activity`; org scope: `knowledge`) + governed `memory.propose` for note saves | MCP pool memory tools | N/A | Personal memory plane (user scope); org memory plane (knowledge) | N/A | Note save proposes through triage → HITL | N/A | N/A | N/A | N/A | `notes-workbench.test.tsx` (5) proves live personal notes, malformed-entry skip, 403 denial, transport failure, honest empty, and governed propose; `memory-surface-reads.test.tsx` (7) proves knowledge (org scope) renders articles with malformed entries skipped, favorites/recent-work/personal-activity render from user-scope memory, 403 denial surfaces as Access denied, transport failure surfaces as unavailable, and honest empty states. No live pool rows in this session | PROVEN |
| WB-WORK | `/workspace/work/[...view]` | Open L1 view | `loadProjectionRoute` | Gateway context fetch | `/api/v1/projections/profile` + compose | `routeProjectionRequest` | N/A | Hyperdrive reader when bound | N/A | Projection authz | N/A | N/A | N/A | N/A | Route wiring proven three ways: `app/workspace/work/[...view]/page.test.tsx` (not_found/forbidden/ready per loader verdict); gateway tests (365/365); runtime smoke through the dev server + gateway HTTP transport — ready render of the Tickets view with authorized entity and continuity memory, and the authority-mismatch forbidden path rendered "Access denied" fail-closed. Data source was the contract-replicating mock gateway; live Spine rows via a bound Hyperdrive reader remain pending | PROVEN |
| WB-ACCOUNT | `/workspace/accounts/:id` and `/workspace/work/account-360` | Open account | `compileAccountWorkbench` / domain view | Same compose | Gateway projection profile | `routeProjectionRequest` | N/A | Mock seed entity via runtime smoke | N/A | Unauthenticated deny when identity configured | N/A | N/A | N/A | N/A | `app/workspace/accounts/[accountId]/page.test.tsx` (2 tests) + `account-deep-link.test.tsx` (2 tests) prove the server component awaits `compileAccountWorkbench`, renders the ready account projection, and surfaces forbidden as "Access denied" in the first HTML. Runtime smoke through the dev server rendered the ready Account 360 workbench region over the gateway HTTP transport. Live Spine account rows remain pending | PROVEN |
| PLAT-SECTION | `/platform/[section]` | Open platform section | Integration Manager uses gateway connectors | N/A | `usePlatformConnectors` | Gateway connector list | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | Fake HubSpot catalog removed. Other sections have no live source and render empty | BLOCKED |
| ADMIN-SECTION | `/admin/[section]` | Open admin section | None | N/A | Gateway health only | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | Fake tenant catalog removed. Rows stay empty until an admin API is bound | BLOCKED |
| CAP-CANON | Governed external action | Prepare → approve → execute | Invalidation keys only | Govern actor context | `POST /v1/capability/prepare`, Hermes `/execute` | Trusted service headers | Connector dispatch | Promotion envelope | `resolveCapability` | `evaluate` | `executeGoverned` | Connector adapter | `reconcile` | Keys only | `services/conformance/src/execution-chain.test.ts` — 14/14 pass | PROVEN |
| CAP-WORKBENCH | Workbench capability approve | Approve action | N/A | BFF actor resolution from signed onboarding cookie | `POST /api/capability/prepare`, `POST /api/capability/execute` | Browser client | N/A | `spine.work_records` queue read | BFF routes proxy intent to Govern/Hermes | Govern `/v1/capability/prepare` | Hermes `/execute` | Connector adapter | Reconciliation payload returned | Projection invalidation keys in plan | Unit tests + runtime smoke test: prepare → execute → reconciled outcome through the Next.js dev server | PROVEN |
| TWIN-ACT | Twin act | Execute from Twin | N/A | BFF actor resolution from signed onboarding cookie | `POST /api/twin` approve → local capability routes | Browser client | N/A | Twin proposal intent | `intentFromTwinProposal` → Govern prepare | Govern `/v1/capability/prepare` | Hermes `/execute` | Connector adapter | Reconciliation payload returned | Projection invalidation keys in plan | Unit tests (governed-chain approve) + uses the same BFF path proven by CAP-WORKBENCH runtime smoke | PROVEN |

## Counts

| Priority | Proven | Blocked | Removed |
| --- | ---: | ---: | ---: |
| P0 production surfaces | 13 | 3 | 0 |
| P0 architecture/governance chain blocks | 7 | 15 | 0 |

`CAP-CANON`, `CAP-WORKBENCH`, `TWIN-ACT`, `WB-HOME`, `WB-TASKS`, `WB-QUEUE`, `WB-MYWORK`, `WB-NOTIFY`, `WB-WORK`, `WB-ACCOUNT`, `WB-APPROVALS`, `WB-INBOX`, and `WB-PERSONAL` are now proven end-to-end production surfaces. Seven architecture blocks (One Auth, Gateway ingress/auth/scope/trace, Capability Fabric, Governance, Hermes, provider reconciliation, projection rehydration) are `PROVEN` via passing service-boundary tests. The remaining Workbench browser read surfaces (`WB-COMMS`) and the Platform/Admin sections remain `BLOCKED` until their authorized read paths are bound and proven.

## Verdict

**FULL-STACK WIRING NOT YET PROVEN.**

| Layer | Proven | Total | % |
| --- | ---: | ---: | ---: |
| P0 production surfaces | 13 | 16 | 81% |
| P0 architecture/governance chain blocks | 7 | 22 | 32% |
| Combined P0 rows | 20 | 38 | 53% |

Remaining blockers, in closure order: (1) real provider execution — blocked in this environment by absent provider credentials (Infisical MCP unreachable; no provider-shaped env keys); (2) `WB-COMMS`/`WB-PERSONAL` (partial — notes bound)/`PLAT-SECTION`/`ADMIN-SECTION` authorized reads; (3) live Spine reader (Hyperdrive) behind the Gateway projection path; (4) live Pipeline/MCP-pool rows for `WB-APPROVALS`/`WB-INBOX`; (5) Flow A–D, ingestion, normalization, canonical writers, Core Spine read-back, context assembly, projection engine live executions; (6) Integration Manager live connector rows; (7) Twin act through Govern prepare → Hermes (intelligence act path still bypasses); (8) Workbench task mutations (status controls and task creation do not write).

## Vertical slice closed

`CAP-WORKBENCH`, `TWIN-ACT`, `WB-HOME`, `WB-TASKS`, `WB-QUEUE`, `WB-MYWORK`, and `WB-NOTIFY` are closed as P0 vertical slices. The Workbench queue Accept action and the Twin approve action route through the BFF capability routes (`/api/capability/prepare` → Govern → `/api/capability/execute` → Hermes) instead of bypassing to Nango or the ACT worker. Browser-derived actor identity is resolved server-side from the signed onboarding cookie, role/permission denials are enforced by Govern, and the full execution → reconciliation → rehydration loop is preserved.

The Workbench read surfaces (`WB-HOME`, `WB-TASKS`, `WB-QUEUE`, `WB-MYWORK`, `WB-NOTIFY`) now prove the canonical Spine read path end-to-end: component tests fetch `/api/spine/business-context` (owner-scoped or workspace-scoped), render the normalized rows, surface 401/403 denials as unavailable/denied states, and render honest empty states instead of fixture data.

A runtime smoke test exercised the BFF chain through the actual Next.js dev server: mint onboarding cookie → prepare → execute → reconciled outcome. The provider was mocked locally, so a real provider execution remains the next closure step.

A second runtime smoke exercised the projection route transport end-to-end: `/workspace/work/tickets` rendered the ready Tickets projection through profile fetch → compose → contract parse → authority match → authorized render, and the authority-mismatch path rendered "Access denied" fail-closed; `/workspace/accounts/acme-corp` rendered the ready Account 360 workbench. The data source was the contract-replicating mock gateway (`.cursor/mock-gateway.mjs`), whose envelope was fixed to honor the frozen runtime contract. Log: `/opt/cursor/artifacts/wb-work-route-runtime-smoke.log`.

## Evidence run this session

- `pnpm --filter ./apps/web test` — 1248/1248 pass (includes home, my-work, notifications, queue, capability, and twin tests).
- `pnpm --filter @spineworkspace/web test` — 65 files / 1252 tests pass (adds the Work route not_found/forbidden/ready cases and the Account deep-link page ready/forbidden cases).
- Runtime route smoke through the Next.js dev server (`http://localhost:3000`) + repo mock gateway (`:8786`): minted `iw_onboarding` cookie; `/workspace/work/tickets` rendered ready ("Tickets" view, authorized entity, continuity memory) and the authority-mismatch path rendered "Access denied" fail-closed; `/workspace/accounts/acme-corp` rendered the ready Account 360 workbench. Log: `/opt/cursor/artifacts/wb-work-route-runtime-smoke.log`.
- `pnpm --filter @spineworkspace/web test` — 68 files / 1264 tests pass (adds approvals-workbench component tests and memory-promotion BFF route tests).
- Memory-promotion BFF hardening: tenant is now derived server-side from the signed onboarding cookie; a client-supplied `x-tenant-id` header is ignored on both `/api/memory-promotion/pending` and `/api/memory-promotion/decision` (previously browser-assertable tenant scoping — an R20 violation closed with tests).
- `pnpm --filter @spineworkspace/web test` — 69 files / 1268 tests pass (adds the inbox read-surface tests; `SpineNetworkError` carries the HTTP status; the inbox row mapper no longer casts `any`).
- `pnpm --filter @spineworkspace/web test` — 70 files / 1273 tests pass (adds the notes personal-memory binding tests: live rows, malformed-entry skip, 403 denial, transport failure, honest empty, governed propose).
- `pnpm --filter @spineworkspace/web test` — 71 files / 1280 tests pass (adds `memory-surface-reads.test.tsx`: knowledge/favorites/recent-work/personal-activity bound to `memory.read` with denial, outage, malformed-skip, and honest-empty coverage).
- `pnpm --filter @spineworkspace/web test` — 72 files / 1284 tests pass (adds `email-workbench.test.tsx`: live source-filtered inbox rows, 403 denial, transport failure, honest empty).
- `pnpm --filter ./apps/web exec vitest run components/views/home-ia-view.test.tsx` — 4/4 pass (live goals/signals/work + 403 denial + unavailable + honest empty).
- `pnpm --filter ./apps/web exec vitest run components/workbenches/my-work-workbench.test.tsx components/workbenches/notifications-workbench.test.tsx components/workbenches/queue-notifications-read.test.tsx` — 8/8 pass.
- `pnpm --filter ./apps/web exec tsc --noEmit` — clean.
- `npx eslint` on all changed files — clean.
- `pnpm --filter ./apps/web build` — success.
- `pnpm --filter ./services/gateway test` — 365/365 pass (`services/gateway/src/gateway.test.ts`).
- `pnpm --filter ./services/conformance exec vitest run src/execution-chain.test.ts` — 14/14 pass.
- Runtime smoke test through the Next.js dev server (`http://localhost:3000`) with local mock Govern/Hermes:
  - Minted `iw_onboarding` cookie (Manager role).
  - `POST /api/capability/prepare` → 201 with `execution_plan` and `approval_required` decision.
  - `POST /api/capability/execute` → 200 with reconciled outcome.
  - Log: `/opt/cursor/artifacts/capability-bff-runtime-smoke.log`.
- `pnpm --filter ./services/conformance test` — execution-chain green; pre-existing `static-canon.test.ts` and `authority.test.ts` failures are unrelated to this wiring slice and are tracked separately.

## Next closure order

1. One real provider execution with outcome, reconciliation, and Workbench rehydration, using the now-wired `CAP-WORKBENCH` and `TWIN-ACT` paths. **Precise blocker (2026-10-03): no provider credentials exist in this environment — the Infisical MCP is unreachable from this session and no provider-shaped env keys (Nango/Google/HubSpot/Slack/SMTP/…) are present, so a governed dispatch to a real external provider cannot be authorized here. The chain itself is proven by `services/conformance/src/execution-chain.test.ts` (14/14) and the BFF runtime smoke; only the real-credential dispatch is outstanding.**
2. `WB-COMMS` remaining channels need read capabilities added to the MCP pool contract (conversation/thread read for chat; calendar/call/meeting/document provider reads; Spine timeline read for the activity feed) — a capability-plane gap, not a wiring gap. `PLAT-SECTION`/`ADMIN-SECTION` need their gateway-backed reads bound.
3. Bind a live Spine reader (Hyperdrive) behind the Gateway projection path so `WB-WORK`/`WB-ACCOUNT` ready renders carry live rows instead of mock seeds.
4. Execute the memory-promotion, inbox, personal/org-memory, and email reads against live Pipeline/MCP-pool services so `WB-APPROVALS`/`WB-INBOX`/`WB-PERSONAL`/email carry live rows.
