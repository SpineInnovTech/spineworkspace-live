# Full-stack wiring ledger

**Date:** 2026-10-03
**Branch:** `main`
**Rule:** A row is `PROVEN` only when its applicable lifecycle has been executed and checked. Code inspection is not proof. Statuses are `PROVEN`, `BLOCKED`, or `REMOVED`.

This ledger is the running closure record. It is not a claim that the product is 100% wired.

## Architecture blocks

| Block | Code | Classification | Ledger status | Why |
| --- | --- | --- | --- | --- |
| One Auth / platform binding | Gateway Descope/JWT in `services/gateway/src/index.ts`; projection context in `services/gateway/src/projections.ts` | PARTIAL | BLOCKED | Authenticated tenant/role propagation is implemented on gateway routes. No signed-in browser session was available here, so user/tenant/role/scope resolution is not runtime-proven. |
| Integration Manager | Connector + capability registry; Platform UI is `PLATFORM_CONFIGS` | PARTIAL | BLOCKED | Registry and host/managed resolution exist. The Workbench Platform pages still render hardcoded connector rows. |
| Gateway ingress / auth / scope / trace | `services/gateway/src/index.ts` `handler.fetch` | PARTIAL | BLOCKED | Ingress and auth enrichment exist. Projection compose fails closed when projection bindings are missing. Gateway vitest covers tenant/role denials; browser Playwright proves spine read 403 → denied UI on Tasks/My Work/Queue/Notifications and Work L1 Support tickets (`/api/spine/entities` → `pipeline/entities`, mock `Bearer denied-token`, 2026-10-03 evidence). Workbench capability approve: governed harness + `gateway.fetch` JWT (3/3) + TCP HTTP hop (1/1) + cross-tenant JWT plan denial (404 `plan_not_found`) + cross-user member approve denial (403 `approval_not_authorized`) exercise Govern→Hermes without Nango; BFF forwards session Bearer (vitest); Skills propose denial Playwright 2/2. **Tasks + Notifications write ingress:** `gateway-pipeline-spine-work.integration.test.ts` 4/4; TCP HTTP hop work + signal 3/3 each — JWT → `PIPELINE` → mocked Work/Signal SQL (2026-10-04). Live signed-in ingress trace still unproven. |
| Loader / Flow A | `services/loader`, `services/pipeline` normalizer → `CanonicalSpineWriter` | PARTIAL | BLOCKED | Pipeline acceptance suite runs normalizer→writer→continuity in-process (8/8). Workbench governed promotion: gateway `handleExecutionOutcome` bridge (2/2) + Pipeline queue consumer on Workbench-shaped Hermes envelope (`workbench-hermes-promotion-queue.integration.test.ts` 1/1, 2026-10-03). Live Neon canonical write on that path still unproven. External loader/provider ingest not executed this session. |
| Flow B evidence | Knowledge queue from normalizer | PARTIAL | BLOCKED | Queue producer exists. Document → evidence → Workbench retrieval was not executed. |
| Flow C AI / memory | `memory-promoter.ts`, intelligence Twin act | PARTIAL | BLOCKED | Memory promotion is governed staging. Twin act can reach Govern prepare → Hermes for `salesforce.account.update` when `CAPABILITY_GOVERN`+`HERMES`+`SERVICE_SECRET` are bound; other action keys still use in-process check → ACT. |
| Flow D platform binding | No dedicated flow worker | MISSING | BLOCKED | Identity/tenant/role binding is spread across gateway auth and projection context, not a Flow D runtime. |
| Ingestion queues | Pipeline queue consumer, DLQ binding in env | PARTIAL | BLOCKED | `execution_outcome` queue ack + continuity write path proven in-process for Workbench-shaped promotion (2026-10-03). Retry/replay/DLQ idempotence not executed. |
| Normalization | `services/pipeline/src/normalizer` | PARTIAL | PROVEN | `pnpm --filter ./services/pipeline exec vitest run src/e2e/canonicalization-to-continuity.test.ts` — 8/8 pass (2026-10-03): mapping → canonical write → KPI/signal/work → continuity bundle → promotion queue. |
| Governed Spine writers | `CanonicalSpineWriter.write` | PARTIAL | PROVEN | Same pipeline e2e suite exercises `CanonicalSpineWriter` and downstream governed writers in-process. Workbench promotion → `ContinuityRunCanonicalWriter.write` exercised via mocked Neon in `workbench-governed-promotion-normalizer.integration.test.ts` (2026-10-03). Gateway `writeCanonicalEntity` bypass remains a separate path. |
| Core Spine | Neon department tables + D1 org memory | PARTIAL | BLOCKED | Stores exist. This session did not read a tenant-scoped row back into the Workbench. |
| Context assembly | `services/context-fetch` | PARTIAL | PROVEN | `POST /v1/tenants/:id/context:fetch` is the production assembler. `pnpm --filter ./services/context-fetch test` — 63/63 pass (2026-10-03): `resolveActiveTenant` aligned to canonical `tenants.tenant_id`/`tenant_slug`, `loadRelated` uses indexed D1 placeholders only, and the node:sqlite integration harness expands `?N` bindings. The shipped-migration-set D1 authorization-boundary suite executes in-process. Live prod `context:fetch` not re-run here. `services/context` is an empty stub and is not the browser path. |
| Projection engine | `ProjectionEngine` via gateway `routeProjectionRequest` | PARTIAL | PROVEN | In-process: `pnpm --filter ./services/gateway exec vitest run src/projections.test.ts src/gateway.test.ts` — 192/192 pass (2026-10-03), including estate compose paths, authenticated context resolution, and outer Gateway fail-closed when projection bindings are absent. Live Hyperdrive row compose for an authorized browser session remains unproven. |
| Workbench reads | Mixed | PARTIAL | BLOCKED | Home, My Work, Approvals, and Work routes call APIs. Tasks, queue, and notifications bind canonical reads (empty/denied/unavailable when unauthorized). Customer Zero local: mock gateway `:8786` serves `/api/v1/spine/*`; vitest + Playwright prove Tasks UI shows canonical work from `/api/spine/business-context` (evidence 2026-10-03). Live Neon Hyperdrive rows and signed prod session unproven. |
| Workbench mutations | Local UI state or unwired buttons | PARTIAL | BLOCKED | Tasks: BFF → Gateway → Pipeline `POST /api/v1/pipeline/v1/spine/work` (normalize → `/v1/spine/work`). Notifications: BFF → Pipeline `POST /v1/spine/signal/canonical`. Queue accept: status → in_progress via work upsert (2026-10-04). In-process: Pipeline handler tests + `gateway-pipeline-spine-work.integration.test.ts` 3/3 (JWT tenant + 403 mismatch). Playwright reload on mock only (`check:customer-zero-local-proofs` restarts mock seed). No live Neon browser readback, governance, or invalidation. |
| Twin | `services/iw-agent-runtime`, intelligence `/v1/twin/act` | PARTIAL | BLOCKED | HTTP `/v1/twin/act` proven for Salesforce via Govern→Hermes when bindings present (2026-10-03). Non-SF actions still `govern_check_act`. Workbench twin panel no longer renders fixture observations. |
| Capability fabric | `packages/capability` `resolveCapability` / `CapabilityFabric.prepareAction` | IMPLEMENTED | BLOCKED | Resolver and prepare are tested in package/conformance. Workbench Salesforce approve uses `dispatchViaGovernedChain` (Govern prepare + Hermes) when bindings present; other capabilities still Nango direct. |
| Governance | `services/govern` `POST /v1/capability/prepare` | IMPLEMENTED | BLOCKED | Server-side prepare exists. Workbench Salesforce approve HTTP route calls prepare via `dispatchViaGovernedChain` when bindings present (integration test 2026-10-03). Other capabilities still Nango; Twin partial. |
| Hermes | `services/hermes` `POST /execute` → `executeGoverned` | IMPLEMENTED | BLOCKED | Conformance + Workbench SF approve integration reach Hermes in-process; Hermes `submitPromotionToPipeline` hits consolidated Pipeline worker HTTP in test (`promotion-pipeline-worker.integration.test.ts` 1/1). Workbench harness binds real `pipeline/src/index` fetch (not a duplicate shim). Deployed binding + provider outcome in prod unproven. |
| Execution providers | Connector dispatch; Workbench Nango direct | DUPLICATED | BLOCKED | In-process `ProviderTransport` dispatch proven on governed SF approve (gateway integration tests). No live Salesforce outcome captured. Direct Nango execute remains a bypass for non-governed capabilities. |
| Provider outcome / reconcile | `packages/capability` `reconcile`; Workbench `verifyAndReconcileWorkbenchExecution` | PARTIAL | BLOCKED | Governed SF approve: Hermes closure + KV invalidation + provider transport dispatch asserted in-process (`governed-playwright-gateway.integration.test.ts`). Workbench harness binds Hermes `PIPELINE` → `promoteExecutionOutcome`; approve tests assert `execution_outcome` queued on `PIPELINE_QUEUE` after `waitUntil` drain (2026-10-03). Live provider reconcile loop unproven. |
| Projection rehydration | Invalidation keys in `packages/capability/src/return-path.ts` | PARTIAL | BLOCKED | Hermes SF approve: gateway KV invalidation + Pipeline promotion invalidation (`promotionCache.deleted`) in governed harness (2026-10-03). Browser: mock gateway approve → compose memory excerpt + `router.refresh()` on Skills slot — Playwright `11-workbench-capability-approve.ui.ts` 1/1. Live cache invalidation + Neon/Hyperdrive row refresh unproven. |

## Production surfaces

`N/A` means that stage is not part of the capability. `BLOCKED` means the applicable chain is not proven.

| ID | Surface | UI Action | Projection | Context | API | Gateway | Loader/Flow | Core Spine | Capability | Governance | Hermes | Provider | Reconcile | Rehydrate | Test | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| WB-HOME | `/workspace/home` | Open home | Workbench projection | context fetch when session exists | `/api/spine/business-context`, `/api/twin` | Gateway spine reads | N/A | Canonical KPI/signal/work when authorized | N/A | N/A | N/A | N/A | N/A | N/A | Playwright: twin greeting + work queue rows via mock gateway | BLOCKED (mock only) |
| WB-MYWORK | `/workspace/my-work` | List my work | Personal work feed | N/A | `GET /api/spine/business-context?mine=true` | `/api/v1/spine/work?mine=true` | N/A | `spine.work_records` via spine service | N/A | Authz on spine read | N/A | N/A | N/A | N/A | Playwright mine=true row + 403 denied UI; live Neon unproven | BLOCKED (mock only) |
| WB-TASKS | `/workspace/tasks` | List + create + status PATCH | Task-shaped canonical work | N/A | read + POST + PATCH BFF | mock Pipeline POST work upsert | N/A | mock `work_records` | N/A | 401/403 read + write | N/A | N/A | N/A | mock reload | vitest BFF canonical 4/4; Playwright 09 create + status reload | BLOCKED (mock pipeline contract only; live Neon + governed write unproven) |
| WB-QUEUE | `/workspace/queue` | List + accept (in progress) | Canonical work filter | N/A | read + PATCH BFF | mock Pipeline POST work upsert | N/A | mock `work_records` | N/A | 401/403 surfaced | N/A | N/A | N/A | mock reload | Playwright queue row + accept PATCH + 403 denied; live Neon unproven | BLOCKED (mock only; accept is status promote not Govern→Hermes) |
| WB-APPROVALS | `/workspace/approvals` | Review promotion | Memory promotion list | N/A | `/api/memory-promotion/pending` | Pipeline memory path | Flow C staging | `org_memory` staging | N/A | Promotion decision route | N/A | N/A | N/A | N/A | Not executed here | BLOCKED |
| WB-NOTIFY | `/workspace/notifications` | Acknowledge signal (mark read) | Canonical signals | N/A | read + PATCH BFF | mock Pipeline POST signal canonical | N/A | mock `signal_records` | N/A | 401/403 read + write | N/A | N/A | N/A | mock reload unread | vitest signal BFF 1/1; Playwright 09 acknowledge reload | BLOCKED (mock only; live Neon unproven) |
| WB-INBOX | `/workspace/inbox` | Read inbox | Spine network inbox | N/A | `useInboxList` | MCP inbox | N/A | Unproven | N/A | N/A | N/A | N/A | N/A | N/A | Production fixture array removed; list renders MCP hook data or empty | BLOCKED |
| WB-COMMS | Communications email, chat, calendar, calls, meetings, activity, documents | Open surface | None | N/A | None | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | Fixture records removed; no connector read bound, so the surface is empty | BLOCKED |
| WB-PERSONAL | Notes, knowledge, activity, favorites, recent work | Open surface | None | N/A | None | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | Fixture records removed; personal-memory read is not bound | BLOCKED |
| WB-WORK | `/workspace/work/[...view]` | Open L1 view | `loadProjectionRoute` | Gateway context fetch | `/api/v1/projections/profile` + compose | `routeProjectionRequest` | Flow A read | Mock `pipeline/entities` (ticket, lead) via `/api/spine/entities` (session Bearer forward) | Hyperdrive reader when bound | N/A | Projection authz + entity read 401/403 | N/A | N/A | N/A | N/A | SSR + Playwright: tickets (`SUP-1042`) + leads (`Jordan Kim`) rows + 403 denied UI (`10-work-l1-hydrate.ui.ts` 6/6); entities route integration 2/2; CS Accounts Hub + Cockpit; `mapSpineEntityRow` maps envelope `name`. Live Neon rows unproven. | BLOCKED |
| WB-ACCOUNT | `/workspace/accounts/:id` and `/workspace/work/account-360` | Open account | `compileAccountWorkbench` / domain view | Same compose | Gateway projection profile | `routeProjectionRequest` | N/A | Not read (denied) | N/A | Unauthenticated deny | N/A | N/A | N/A | N/A | Both routes' first HTML contain Access denied and not permitted | BLOCKED |
| PLAT-SECTION | `/platform/[section]` | Open platform section | Integration Manager uses gateway connectors | N/A | `usePlatformConnectors` | Gateway connector list | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | Fake HubSpot catalog removed. Other sections have no live source and render empty | BLOCKED |
| ADMIN-SECTION | `/admin/[section]` | Open admin section | None | N/A | Gateway health only | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | Fake tenant catalog removed. Rows stay empty until an admin API is bound | BLOCKED |
| CAP-CANON | Governed external action | Prepare → approve → execute | Invalidation keys only | Govern actor context | `POST /v1/capability/prepare`, Hermes `/execute` | Trusted service headers | Connector dispatch | Promotion envelope | `resolveCapability` | `evaluate` | `executeGoverned` | Connector adapter | `reconcile` | Keys only | `services/conformance` execution-chain test is in-process, not a Workbench journey | BLOCKED |
| CAP-WORKBENCH | Workbench capability approve | Approve action | N/A | Gateway resolution only | `/api/v1/workbench/*` BFF → gateway | `requireCanonicalResolution` | Mock `:8786` proxies SF invoke/approve to governed listener `:8789` when healthy; SF in-process + HTTP JWT + TCP hop (Govern→Hermes) | `writeCanonicalEntity` bypass | Gateway resolver + Govern prepare on SF path | Prepare on governed Salesforce path | Hermes on governed Salesforce path | Connector via Hermes on SF path | Mock compose memory on proxied reconcile; SF KV invalidation in integration test | Gateway 5/5 (+ invoke→approve HTTP); BFF 3/3; Playwright mock twin 2/2 + governed SF proxy 1/1 (`PLAYWRIGHT_GOVERNED=1`); live deployed Govern→Hermes unproven | BLOCKED |
| TWIN-ACT | Twin act | Execute from Twin | N/A | Intelligence context | `/v1/twin/act` | Intelligence binding | `govern_prepare_hermes` for SF when `CAPABILITY_GOVERN`+`HERMES`+secret; generic governed helper for other supported actions; missing governed bindings refuse execution | Unproven | Govern prepare on SF HTTP path | Prepare on SF path | Hermes on SF path | Connector via Hermes | Hermes reconciliation | Unproven | `twin-act-governed-http.integration.test.ts` 1/1 + `twin-governed-act.integration.test.ts` 1/1; deploy unproven | BLOCKED |

## Counts

| Priority | Proven | Blocked | Removed |
| --- | ---: | ---: | ---: |
| P0 surfaces and chains in this ledger | 0 | 15 | 0 |
| P0 architecture blocks (ledger table above) | 4 | 18 | 0 |

**Layer percentages (2026-10-04, this branch):**

| Layer | Proven | Total tracked | % |
| --- | ---: | ---: | ---: |
| Production Workbench surfaces | 0 | 15 | 0% |
| Architecture blocks | 4 | 22 | 18% |
| Full-stack end-to-end (surfaces + governed provider loop) | 0 | 1 | 0% |

**Verdict:** **FULL-STACK WIRING NOT YET PROVEN**

No production surface row is `PROVEN` on this branch yet. **Context assembly** is `PROVEN` in-process via the full D1 authorization-boundary suite. A successful unauthenticated denial is recorded under WB-ACCOUNT as evidence inside a `BLOCKED` read, because the successful Spine read and rehydration are still missing.

## Vertical slice started

`WB-TASKS`, `WB-QUEUE`, `WB-NOTIFY`, and Work L1 Support tickets and Leads no longer render fixture customers. Tasks and the queue read owner-scoped canonical Work. Notifications read canonical signals. Support tickets read pipeline entities with the same denied/unavailable semantics. Empty, denied, and unavailable stay empty. Tasks **create** and queue **accept** (status → in progress) use Pipeline work upsert on mock only. Notification mark-read uses Pipeline signal canonical POST on mock only. Playwright `09-spine-business-context.ui.ts` (14/14) proves mock-gateway reload rehydration, task create POST+reload, status PATCH+reload, queue accept, and signal acknowledge. Rows remain **BLOCKED (mock only)** until a signed session returns live Neon/Hyperdrive rows and reload shows the same data after a governed Pipeline write.

## Evidence run this session

- `pnpm --filter ./services/context-fetch test` — 63/63 pass (D1 authorization-boundary suite green).
- `pnpm --filter ./services/gateway exec vitest run src/projections.test.ts src/gateway.test.ts` — 192/192 pass (projection compose + outer fail-closed bindings).
- `pnpm --filter ./apps/web exec vitest run app/workspace/work/[...view]/page.test.tsx` — 3/3 pass (not-found, forbidden, ready).
- `pnpm --filter ./services/pipeline exec vitest run src/e2e/canonicalization-to-continuity.test.ts` — 8/8 pass.
- `pnpm --filter ./services/conformance exec vitest run src/execution-chain.test.ts` — 14/14 pass after harness `x-service-secret` + Hermes `fetch` fix (governed chain in-process; not Workbench hot path). Evidence: `docs/evidence/2026-10-03/conformance-execution-chain.md`.
- Customer Zero local SSR: onboarding cookie + `GET /workspace/work/tickets` (mock gateway :8786) — Tickets compose in HTML; `GET /workspace/work/marketing/dashboard` — forbidden in HTML.
- Work sidebar bridge: vitest 5/5 + Playwright prod server proof — `docs/evidence/2026-10-03/work-sidebar-bridge.md`.
- Workbench Salesforce governed approve: `@spineworkspace/capability` `dispatchViaGovernedChain` → Govern prepare → Hermes when bindings present — gateway integration test in-process.
- Twin act Salesforce path: `twin-governed-act.ts` + wrangler `CAPABILITY_GOVERN`/`HERMES` — `twin-governed-act.integration.test.ts` 1/1.
- Workbench Hermes closure + projection KV invalidation — gateway vitest 19/19 (`workbench-hermes-closure.test.ts`).
- Mock gateway spine reads + business-context integration + Playwright Tasks row — `docs/evidence/2026-10-03/spine-business-context-mock-gateway.md`.
- Queue/Notifications Playwright + vitest denial parity; governed binding declaration check — same evidence file; `node scripts/validate/check-governed-wiring-bindings.mjs` — OK.
- Workbench Salesforce approve HTTP → Govern → Hermes (no Nango proxy) — `workbench-capability-governed-approve.integration.test.ts` 1/1; evidence `docs/evidence/2026-10-03/workbench-governed-approve-hot-path.md`.
- Twin act HTTP `govern_prepare_hermes` for Salesforce — `twin-act-governed-http.integration.test.ts` 1/1; evidence `docs/evidence/2026-10-03/twin-act-governed-http.md`.
- Removed fixture Twin observations from `workspace-twin-panel.tsx` (empty until runtime feed bound).
- Production fixture removal on Twin signal feed, sales pipeline, marketing leads, sales workbench shell, canvas projection surface, Command Center, CS Accounts Hub, BizOps Cockpit, Personal Insights, Product Engineering releases, BizOps Governance, IT Admin, operational timeline, and domain-views registry parity to L1 — `docs/evidence/2026-10-03/production-fixture-removal-l1.md`, `governance-admin-fixture-removal.md`; vitest `production-fixture-guard.test.tsx` 12/12; `pnpm run check:governed-wiring-bindings` — OK.
- Work L1 registry: `support` + `tickets` → `SupportWorkbench` (fixes support compose resolving to service `ServicesView` catalog).
- Workbench SF approve projection invalidation: exact KV key set asserted; Nango closure path uses same invalidation helper — `docs/evidence/2026-10-03/workbench-governed-approve-hot-path.md` (updated).
- Workbench Skills browser approve → compose rehydration (mock gateway + BFF) — `docs/evidence/2026-10-03/workbench-capability-approve-browser-rehydration.md`; Playwright 11-workbench-capability-approve 1/1.
- Gateway HTTP JWT workbench governed approve + BFF Bearer forward + Skills denial Playwright — `docs/evidence/2026-10-03/workbench-bff-gateway-http-governed-approve.md`; gateway vitest 3/3; Playwright 2/2.
- Governed Salesforce browser path via mock→`:8789` proxy — `docs/evidence/2026-10-03/workbench-governed-playwright-proxy.md`; `governed-playwright-gateway.integration.test.ts` 1/1; Playwright `11-workbench-capability-approve-governed.ui.ts` 1/1.
- Workbench Nango approve regression fix (`signingSecret` for non-governed path) — `workbench-capabilities.test.ts` 15/15; tenant JWT denial — `workbench-capability-governed-tenant-denial.integration.test.ts` 1/1.
- Workbench role JWT denial (member cannot approve another preparer's SF plan; viewer forbidden) — `workbench-capability-governed-role-denial.integration.test.ts` 2/2; `GOVERNED_WORKBENCH_CAPABILITY_IDS` registry in `@spineworkspace/capability`; matrix `docs/evidence/2026-10-03/workbench-auth-denial-matrix.md`.
- Workbench Hermes → Pipeline promotion on governed approve (harness `PIPELINE` binding + `settleHermesWaitUntil`) — gateway vitest 6/6 incl. normalizer gate; evidence `docs/evidence/2026-10-03/workbench-hermes-pipeline-promotion.md`.
- Pipeline queue consumer + HTTP `/v1/promotion/execution-outcome` on Workbench-shaped Hermes promotion — pipeline e2e 2/2; evidence `docs/evidence/2026-10-03/pipeline-workbench-promotion-queue-consumer.md`.
- Conformance EXEC-CHAIN-06: governed-loop promotion envelope passes normalizer gate (not `promotion_envelope_invalid`) — `execution-chain.test.ts` 15/15; evidence `docs/evidence/2026-10-03/conformance-exec-chain-normalizer-bridge.md`.
- `pnpm run check:full-stack-wiring-proofs` — bindings + no mock-array gate + conformance + pipeline + Hermes→Pipeline worker + web fixture guard (12/12) + gateway governed suites (in-process).
- Optional live Neon probes (skipped when `DATABASE_URL` unset): `continuity-write-live.integration.test.ts` (`spine.continuity_runs` readback); `work-write-live.integration.test.ts` (`spine.work_records` upsert + status readback); `signal-write-live.integration.test.ts` (`spine.signal_records` acknowledge readback); Gateway live + live HTTP hop (`gateway-pipeline-spine-*-live*.integration.test.ts`). All run from `pnpm run check:customer-zero-local-proofs` when env is set — see `docs/evidence/2026-10-04/live-neon-full-stack-probes.md`.
- Customer Zero bundled gate — `pnpm run check:customer-zero-local-proofs` — Playwright 09–11 (suite 09: 14 tests incl. create, accept, status PATCH, signal acknowledge reload) + in-process proofs (2026-10-04).
- Pipeline production handler `POST /v1/spine/work` (service binding + tenant) — `work-ingestion-handler.test.ts` 4/4; included in `check:full-stack-wiring-proofs` (2026-10-04).
- Pipeline production handler `POST /v1/spine/signal/canonical` — `signal-ingestion-handler.test.ts` 2/2 (Notifications BFF contract); same proof bundle (2026-10-04).
- Customer Zero local gate restarts mock `:8786` before Playwright for deterministic seed (2026-10-04).
- Pipeline Gateway path normalize — BFF `/api/v1/pipeline/v1/spine/*` → worker `/v1/spine/*` (`gateway-path-normalize.ts`); handler tests include prefixed paths (2026-10-04).
- Gateway JWT → PIPELINE binding → canonical Work + Signal POST — `gateway-pipeline-spine-work.integration.test.ts` 4/4; TCP HTTP hop work 3/3 + signal 3/3 (`gateway-pipeline-spine-work-http-hop.integration.test.ts`, `gateway-pipeline-spine-signal-http-hop.integration.test.ts`); optional live Neon readback work + signal when `DATABASE_URL` set; evidence `docs/evidence/2026-10-04/gateway-pipeline-spine-work-integration.md` (2026-10-04).
- Optional live Neon signal probe — `signal-write-live.integration.test.ts` when `DATABASE_URL` set (2026-10-04).
- Tasks work status PATCH — BFF + mock gateway + Playwright reload — `docs/evidence/2026-10-04/tasks-work-status-mock-patch.md`.
- Tasks Pipeline canonical POST (mock) — BFF read + `/api/v1/pipeline/v1/spine/work` + Playwright 09 — `docs/evidence/2026-10-04/tasks-work-pipeline-mock-write.md`.
- Notifications signal acknowledge (mock) — BFF + Pipeline signal canonical + Playwright 09 — `docs/evidence/2026-10-04/notifications-signal-acknowledge-mock.md`.
- Governed capability semantic registry guard — `workbench-governed-dispatch.test.ts` maps every `GOVERNED_WORKBENCH_CAPABILITY_IDS` entry to `WORKBENCH_SEMANTIC_CAPABILITY`.

## Customer Zero local proof bundle

When web (`:3000`) and mock gateway (`:8786`) are running:

```bash
pnpm run check:customer-zero-local-proofs
```

Runs Playwright suites 09–11 (business-context reads, Work L1 hydrate, capability approve rehydration), in-process `check:full-stack-wiring-proofs`, and optional `continuity-write-live` when `DATABASE_URL` is set. Use `http://localhost:3000` for web probe (cookie host must match Playwright `baseURL`). Evidence: `docs/evidence/2026-10-04/customer-zero-local-playwright-proofs.md` (bundled 18/18 Playwright + in-process pass on 2026-10-04).

## Next closure order

1. Signed `iw_session` + deployed gateway/spine Hyperdrive so WB-HOME, WB-MYWORK, WB-TASKS, and WB-WORK rows are live Neon — mock path is proven locally only (`check:customer-zero-local-proofs`).
2. Point Workbench capability approve and Twin act at Govern prepare → Hermes → reconcile; SF governed approve no longer requires Nango secret (done in-process). Extend governed capability set beyond Salesforce-only `canDispatchViaGovernedChain`.
3. One real provider execution with outcome, reconciliation, and Workbench rehydration.

## Cursor integration validation (2026-10-04)

`docs/evidence/2026-10-04/cursor-branch-integration.md` records the combined branch checks and authorization corrections. Capability and memory-review identity now use a Gateway-validated session; signed onboarding preferences confer no authority. These local checks do not advance the production-surface proof counts above.
