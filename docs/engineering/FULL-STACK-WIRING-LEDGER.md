# Full-stack wiring ledger

**Date:** 2026-10-03
**Branch:** `cursor/workbench-route-parity-a59a`
**Rule:** A row is `PROVEN` only when its applicable lifecycle has been executed and checked. Code inspection is not proof. Statuses are `PROVEN`, `BLOCKED`, or `REMOVED`.

This ledger is the running closure record. It is not a claim that the product is 100% wired.

## Architecture blocks

| Block | Code | Classification | Ledger status | Why |
| --- | --- | --- | --- | --- |
| One Auth / platform binding | Gateway Descope/JWT in `services/gateway/src/index.ts`; projection context in `services/gateway/src/projections.ts` | PARTIAL | BLOCKED | Authenticated tenant/role propagation is implemented on gateway routes. No signed-in browser session was available here, so user/tenant/role/scope resolution is not runtime-proven. |
| Integration Manager | Connector + capability registry; Platform UI lists gateway connections | PARTIAL | BLOCKED | Registry and host/managed resolution exist. Integration Manager lists gateway connections. Other Platform sections render empty. |
| Gateway ingress / auth / scope / trace | `services/gateway/src/index.ts` `handler.fetch` | PARTIAL | BLOCKED | Ingress and auth enrichment exist. There is no single TenantGate module. Trace is correlation-id forwarding, not a chain from click to reconciliation. |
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
| Workbench reads | Mixed | PARTIAL | BLOCKED | Home, My Work, Approvals, and Work routes call APIs. Tasks, queue, and notifications call canonical Work or signals and render empty/denied/unavailable. Communications, personal, platform sections other than Integration Manager, and admin sections render empty. Inbox calls `inbox.list` and renders empty or unavailable. The Twin panel no longer ships sample observations. |
| Workbench mutations | Local UI state or unwired buttons | BYPASSED / MISSING | BLOCKED | Task status controls do not write. Creating a task is not wired. |
| Twin | `services/iw-agent-runtime`, intelligence `/v1/twin/act` | PARTIAL | BLOCKED | `draft_only: false` calls canonical Govern prepare, approval, and Hermes. Unmapped actions and a missing binding refuse. A member role does not receive an approval token. The provider in that test is the transport double. |
| Capability fabric | `packages/capability` `resolveCapability` / `CapabilityFabric.prepareAction` | IMPLEMENTED | BLOCKED | Workbench approve now calls Govern prepare for mapped capabilities. Live provider outcome is still unproven. |
| Governance | `services/govern` `POST /v1/capability/prepare` | IMPLEMENTED | BLOCKED | Workbench approve and Twin act call prepare and `/v1/approvals` before Hermes. The in-process intelligence `/v1/check` route is not that decision. |
| Hermes | `services/hermes` `POST /execute` → `executeGoverned` | IMPLEMENTED | BLOCKED | Workbench approve calls Hermes when the binding exists. The provider in that test is the transport double, not a live provider. |
| Execution providers | Connector dispatch from Hermes | PARTIAL | BLOCKED | Workbench approve no longer calls Nango. Slack, calendar, and other unmapped capabilities refuse instead of falling through. No live provider outcome was captured. |
| Provider outcome / reconcile | Hermes reconcile plus Workbench `verifyAndReconcileWorkbenchExecution` | PARTIAL | BLOCKED | The workbench test observed Hermes `reconciled` against the transport double. A live provider read-back was not captured. |
| Projection rehydration | Invalidation keys plus Memory & Continuity | PARTIAL | BLOCKED | Memory & Continuity calls `GET /api/v1/spine/continuity-runs`. The gateway forwards the resolved tenant only. The pipeline returns that tenant's runs. The write and the page were not exercised against live Neon. |

## Production surfaces

`N/A` means that stage is not part of the capability. `BLOCKED` means the applicable chain is not proven.

| ID | Surface | UI Action | Projection | Context | API | Gateway | Loader/Flow | Core Spine | Capability | Governance | Hermes | Provider | Reconcile | Rehydrate | Test | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| WB-HOME | `/workspace/home` | Open home | Workbench projection | context fetch when session exists | `/api/spine/business-context`, `/api/twin` | Gateway spine reads | N/A | Canonical KPI/signal/work when authorized | N/A | N/A | N/A | N/A | N/A | N/A | Not run with a session | BLOCKED |
| WB-MYWORK | `/workspace/my-work` | Open the projected domain workspace | Gateway profile home view, else Personal | Context fetch when the profile has an active entity | `GET /api/v1/projections/profile` then compose | `loadMyWorkProjection` | N/A | Compose payload when authorized | Profile capabilities | Unauthenticated profile denial | N/A | N/A | N/A | N/A | Loader test resolves the home view, drops a client tenant, and falls back to Personal. The views slot renders the L1 domain view. Live session was not used | BLOCKED |
| WB-TASKS | `/workspace/tasks` | List tasks | Task-shaped canonical work | N/A | same mine=true read | same | N/A | same work records | N/A | 401/403 surfaced as denied | N/A | N/A | N/A | N/A | `tasks-from-work.test.ts` maps a row and drops approvals | BLOCKED |
| WB-QUEUE | `/workspace/queue` | List blocked/waiting/queue work | Canonical work filter | N/A | `GET /api/spine/business-context?mine=true` | `/api/v1/spine/work?mine=true` | N/A | `spine.work_records` | N/A | 401/403 surfaced | N/A | N/A | N/A | N/A | `isQueueWork` unit test; live rows unproven | BLOCKED |
| WB-APPROVALS | `/workspace/approvals` | Review promotion | Memory promotion list | N/A | `/api/memory-promotion/pending` | Pipeline memory path | Flow C staging | `org_memory` staging | N/A | Promotion decision route | N/A | N/A | N/A | N/A | Not executed here | BLOCKED |
| WB-NOTIFY | `/workspace/notifications` | Read signals | Canonical signals | N/A | `GET /api/spine/business-context` | `/api/v1/spine/signals` | N/A | `spine.signal_records` | N/A | 401/403 surfaced | N/A | N/A | N/A | N/A | Mark-read does not write; live rows unproven | BLOCKED |
| WB-INBOX | `/workspace/inbox` | Read inbox | Spine network inbox | N/A | `useInboxList` → `inbox.list` | MCP pool `/tool/inbox.list` | N/A | Unproven | N/A | Error shown as unavailable | N/A | N/A | N/A | N/A | Fixture array removed. Mapper unit test. Live `inbox.list` was not executed | BLOCKED |
| WB-COMMS | Communications email, chat, calendar, calls, meetings, activity, documents | Open surface | None | N/A | None | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | Fixture records removed; no connector read bound, so the surface is empty | BLOCKED |
| WB-PERSONAL | Notes, knowledge, activity, favorites, recent work | Open surface | None | N/A | None | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | Fixture records removed; personal-memory read is not bound | BLOCKED |
| WB-WORK | `/workspace/work/[...view]` | Open the registered L1 domain view | `loadProjectionRoute` | Gateway context fetch | `/api/v1/projections/profile` + compose | `routeProjectionRequest` | N/A | Hyperdrive reader when bound | N/A | Projection authz | N/A | N/A | N/A | N/A | Gateway unit tests exist. The views slot renders `getRuntimeDomainView`. An unauthenticated live call returned not permitted | BLOCKED |
| WB-ACCOUNT | `/workspace/accounts/:id` and `/workspace/work/account-360` | Open account | `compileAccountWorkbench` / domain view | Same compose | Gateway projection profile | `routeProjectionRequest` | N/A | Not read (denied) | N/A | Unauthenticated deny | N/A | N/A | N/A | N/A | Both routes' first HTML contain Access denied and not permitted | BLOCKED |
| PLAT-SECTION | `/platform/[section]` | Open platform section | Integration Manager uses gateway connectors | N/A | `usePlatformConnectors` | Gateway connector list | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | Fake HubSpot catalog removed. Other sections have no live source and render empty | BLOCKED |
| ADMIN-SECTION | `/admin/[section]` | Open admin section | None | N/A | Gateway health only | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | Fake tenant catalog removed. Rows stay empty until an admin API is bound | BLOCKED |
| CAP-CANON | Governed external action | Prepare → approve → execute | Invalidation keys only | Govern actor context | `POST /v1/capability/prepare`, Hermes `/execute` | Trusted service headers | Connector dispatch | Promotion envelope | `resolveCapability` | `evaluate` | `executeGoverned` | Connector adapter | `reconcile` | Keys only | In-process chain. Provider transport is a double. Normalizer consumer did not run | BLOCKED |
| CAP-WORKBENCH | Workbench capability approve | Approve action | Invalidation keys from Hermes promotion | Govern actor forwarded by Gateway | `POST /api/v1/workbench/capability-plans/:id/approve` | `assertGovernedExecutionReady` then Govern prepare and Hermes `/execute` | Connector dispatch | Promotion queued, not consumed | Govern plan | prepare + approval token | `executeGoverned` | Transport double | Hermes `reconciled` | Queue + cache delete | `workbench-governed-execution.test.ts` for `salesforce.account.update`. Unmapped capabilities return 409 and do not call Nango. Missing bindings return 503 | BLOCKED |
| TWIN-ACT | Twin act | Execute from Twin | Invalidation keys from Hermes promotion | Govern actor forwarded by Intelligence | `/v1/twin/act` with `draft_only: false` | `executeTwinGovernedAct` | Connector dispatch | Promotion queued, not consumed | Semantic capability or mapped action key | prepare + approval token | `executeGoverned` | Transport double | Hermes `reconciled` | Queue message | `twin-governed-act.test.ts`. Member role is denied. A tenant with no connection is refused and does not dispatch. Unmapped actions return 409 and do not call ACT | BLOCKED |

## Counts

| Priority | Proven | Blocked | Removed |
| --- | ---: | ---: | ---: |
| P0 surfaces and chains in this ledger | 0 | 16 | 0 |

No row is `PROVEN`. A successful unauthenticated denial is recorded under WB-ACCOUNT as evidence inside a `BLOCKED` read, because the successful Spine read and rehydration are still missing.

## Vertical slice started

`WB-TASKS`, `WB-QUEUE`, and `WB-NOTIFY` no longer render fixture customers. Tasks and the queue read owner-scoped canonical Work. Notifications read canonical signals. Empty, denied, and unavailable stay empty. Queue accept and notification mark-read do not write. `WB-INBOX` no longer contains the sample customer array. It maps `inbox.list` rows and shows unavailable when that read fails. Archive, mark-read, and send stay disabled. The Twin side panel no longer renders sample accounts. These reads are not `PROVEN` until an authorized session returns Spine rows and a refresh shows the same rows.

Workbench approve for `salesforce.account.update` now refuses to call Nango. With Govern and Hermes bound, the approve route runs prepare, an approval token, Hermes execute, Connector dispatch, provider read-back, reconciliation, and projection-key deletion. The provider in that test is the transport double. The pipeline consumes an execution-outcome message into `spine.continuity_runs`. Memory & Continuity reads `GET /api/v1/spine/continuity-runs`, and the gateway forwards only the resolved tenant. The page render and the SQL write were not executed against live Neon. The rows stay `BLOCKED` until a live provider outcome is read back on that page.

## Next closure order

1. A signed-in general user, not only Customer Zero, completes onboarding and opens My Work against live Spine rows. Signup provisions that person's own tenant. My Work on the app host asks for the Personal projection and renders its L1 domain view. The live session was not executed here.
2. Bind `CANONICAL_GOVERN` and `HERMES` on the intelligence worker so Twin act uses this chain outside the test. The in-process govern app remains the `/v1/check` advisory and is not execution authority.
3. Open Memory & Continuity against live Neon after a real provider execution.
4. One live provider execution with outcome, reconciliation, and that Workbench refresh. Unmapped workbench capabilities (Slack, Calendar) stay refused until they have a semantic capability.
