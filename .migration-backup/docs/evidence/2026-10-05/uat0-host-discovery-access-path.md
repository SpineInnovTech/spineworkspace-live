# UAT-0: host-connected discovery path (host connected → discover → schema → triage → Work) (2026-10-05 IST)

**Captured:** 2026-10-05 22:15 IST
**Repo SHA (main tip):** `f3ae8f16cc9ae8a2d2ed1be8cb308fd5e4da2bd0`
**Machine:** Nirmals-MacBook-Air (`a4d844ca-e500-4a24-a4ff-d4925129fdc4`)
**CF account:** `a1bbbb12a32cdbb68dd170b09fe8b5f3`
**Companion:** Gate 5 principals / login path, PR #315 (only cross-referenced here, not repeated)

**Method:** Read-only.
- Cloudflare API reads: worker settings (binding names and types only, no secret values), deployments, cron schedules, Workflows registry, Durable Object namespaces and object listings, and literal scans of deployed bundles.
- Test-lane D1 `a57dcbee-…` (`integratewise-spine-test`) and test canonical D1 `7ed968b2-…` (`integratewise-canonical-spine-test`) were queried with `SELECT` / `PRAGMA` only, through a client-side read-only guard.
- Unauthenticated `GET /health` on `iw-agent-runtime-test` (workers.dev) and `gateway.test.spineworkspace.com`, plus unauthenticated `GET` on two gateway routes (both returned 401 as expected).
- Repo code on main was read.

**Not done:** No D1, KV, DO, or Worker writes. No freeze. No workspace_id invented. No session or token minted. No `/agents/*` RPC was called, because addressing an agent DO creates a Durable Object instance and its state, which is a write. No secret values are reproduced in this doc. One secret value *was* exposed by the settings API (see F1). It is deliberately left out.

## Status summary

| # | Stage | Status | One-line reason |
| --- | --- | --- | --- |
| 1 | Auth / login (returning + new) | **PARTIAL** | Host-class credential auth on gateway-test is evidenced historically: a signed devin estate report was accepted 2026-09-28 17:22 IST. Human login is Gate 5 PARTIAL (B1–B3 generic breaks, live session BLOCKED); see PR #315 |
| 2 | Host connection / One Access / Integration Manager | **PARTIAL** | Host-report ingest is live and has data: 52 `tenant_integrations` host rows, 1 signed estate report, 56 MCP servers, 105 fabric objects. But the consent envelope, sync-plane row, and hydration trigger all silently fail on test. `one-access-test` is not deployed. gateway-test has no `INTEGRATION_MANAGEMENT_MCP` binding |
| 3 | Discovery agent | **MISSING** (live) | The test runtime is a stale 2026-08-25 build with catalog-only discovery (0 `tenant_integrations` refs). There are **0 DiscoveryAgent DO instances** in test and in prod, and no caller in gateway or web. So the 15-minute sweep has never been scheduled |
| 4 | Spine schema agent | **MISSING** | 0 SchemaAgent DO instances and no caller. It never receives discovery output, and it writes only DO-local SQLite. The web `/api/onboarding/schema` route is a stub that derives JSON and persists nothing. `schema-ai` is not deployed in any lane |
| 5 | Triage on discovered host context | **MISSING** | There are 3 unrelated triage implementations, and none consumes discovery or schema output. The runtime TriageAgent has 0 instances. The intelligence `triage-workflow` is owned by the **prod** script, with 0 instances ever and no crons on test. Knowledge triage is an hourly inbox consolidation |
| 6 | Landing in durable Work / Context Assembly (Flow D) | **MISSING** | There is no Flow D runtime. context-fetch reads `entity_spine` (0 rows). Discovered ecosystem data lives in `spine_entities` (`ecosystem.*`, 868 rows), which context-fetch never reads. `tenant_integrations.workspace_id` is NULL on all 52 rows, and the workspace model is still the Gate 4 CONFLICT |

Overall, the chain **host connected → discover → schema → triage → Work** is **not wired end to end on the test lane**. Only stage 2, host-report ingest into `tenant_integrations`, has live data. Every later stage is either undeployed or uninvoked, or reads a different table than the stage before writes.

## Target behavior (what is *supposed* to happen)

Sources:
- `docs/canonical/FOUNDER-ARCHITECTURE-FLOW-2026-09-04.md` (Flow D = Identity → Consent → Tenant → Configuration → Connector → **Discovery** → **Mapping** → Capabilities → Health → Sync → Policy)
- `docs/evidence/2026-10-03/p0-6-host-discovery-lock.md` (precedence: host discovery → managed → IW-native)
- `services/gateway/src/integrations.ts` host-report header
- `packages/types/src/host-connector-projection.ts` `completeManagedConnectionChain`
- `services/iw-agent-runtime/src/agents/*`

1. A **host** (Devin, Codex, Cursor, Claude, Zed, …) authenticates with a host-class Descope access key that carries a minted `host_adapter` claim. It posts a signed `host-estate-report/1` envelope to `POST /api/v1/integrations/host-report`.
2. The gateway projects connectors into `tenant_integrations` (`origin=host_composed|host_delegated`), MCP servers into `tenant_mcp_servers`, and objects into `tenant_fabric_objects`. It then runs the managed chain, step by step:
   - `tenant_connections`
   - consent envelope `tenant_spine_config.connected_connectors`
   - `connectors` sync-plane row
   - `CONNECTOR_SYNC` hydration trigger (Loader → normalizer → Spine)
3. The **Discovery Agent** 15-minute sweep reads `tenant_integrations` against the permit envelope. It classifies each provider as available / needsPermission / temporarilyUnavailable, adds a catalog `missing` lane, and checks work-scoped context coverage.
4. The **Schema Agent** registers the tenant's entity schemas and suggests mappings from the discovered systems (Flow D "Mapping").
5. **Triage** classifies inbound signals and routes them to memory / proposal / signal / governance. Doctrine: "Triage classifies. Governance decides. The Pipeline promotes."
6. Governed writes land as canonical Spine entities and Work. Context Assembly (`context-fetch` `POST /v1/tenants/:id/context:fetch`) assembles them, scoped to tenant + workspace, into the Work surface.

## Stage detail

### 1. Auth / login: PARTIAL (cross-ref Gate 5, PR #315)

| Item | Evidence | Status |
| --- | --- | --- |
| Human login (new + returning) | Gate 5: B1 (provisioning insert fails on test D1), B2 (`/api/v1/auth/me` legacy-only), B3 (`getWorkspaceProfile` missing columns), B4 (browser-local onboarding cookie) | PARTIAL / live session BLOCKED |
| Host-class credential | gateway-test bundle has `host_adapter` (3 literals) and `projectHostConnector` (4). Test D1 `host_estate_reports` has a devin row with `attestation=principal`, `stage=projected`, received 2026-09-28 17:22 IST | VERIFIED (historical, 2026-09-28) |
| Host key persisted role | Gate 5 S2: CZ host keys land in `tenant_users` as `admin` (runtime role `host`) | PARTIAL (drift) |
| Agent-runtime auth | `iw-agent-runtime` Hono middleware needs `x-tenant-id` + HS256 JWT. **`/agents/*` is routed to `routeAgentRequest` before the Hono app, so it bypasses that middleware** (`services/iw-agent-runtime/src/index.ts` default `fetch`). See F2 | Security gap |

### 2. Host connection / One Access / Integration Manager: PARTIAL

Code path:
- web `GET /api/onboarding/host-discovery` (`apps/web/app/api/onboarding/host-discovery/route.ts`) → gateway `GET /api/v1/integrations/host-estate`.
- Host ingest is `POST /api/v1/integrations/host-report` (`services/gateway/src/integrations.ts handleHostReport`) → `packages/types/src/host-connector-projection.ts`.
- The `connected-ecosystem-view.tsx`, `connect-step.tsx`, and `discover-onboarding.tsx` components all read host-discovery.

Live test D1 (`a57dcbee`):

| Table | Rows (CZ) | Detail |
| --- | --- | --- |
| `tenant_integrations` | 52, all `iw-customer-zero`, all `status=active`, all `origin=host_composed` | codex 37, cursor 12, zed 2, devin 1. First 2026-09-20 17:23 IST, last 2026-09-28 17:22 IST. **`workspace_id` NULL on all 52**. Refs are `managed…` sentinels |
| `host_estate_reports` | **1** | devin only (`host-estate-report/1`, `attestation=principal`). The other 51 rows came through the legacy operator-attributed path, with no signed report and no record. So `host-estate` reports codex/cursor/zed as `not_reported` while `tenant_integrations` holds their rows |
| `tenant_mcp_servers` | 56 | all `pending_discovery`. Nothing advances them |
| `tenant_fabric_objects` | 105 | skill 63, workflow 15, plugin 10, context 6, chat_store 4, external_account 4, memory_store 3 |
| `tenant_connections` | 224 | `connector_id = managed:<host>` across 8 hosts (claude-code 31, claude-desktop 29, codex 40, cursor 50, devin 12, opencode 31, windsurf 29, zed 2). All `healthy`, `workspace_id='iw-customer-zero'` (= tenant_id) |
| `audit_logs` `integration.host_report` | 12 | last 2026-09-28 17:23 IST |
| `tenant_spine_config` | **0 CZ rows**. **No `connected_connectors` column** (columns: tenant_id, domains, org_type, industry, company_size, user_type, department, twin_context, created_at, updated_at, memory_categories, governance_defaults) | Consent-envelope step 2 of `completeManagedConnectionChain` throws, and the error is swallowed |
| `connectors` | **table absent** | Sync-plane step 3 throws, and the error is swallowed |

Live bindings and deployments:

| Component | Live state | Status |
| --- | --- | --- |
| gateway-test (version `abecdb56`, deployed 2026-10-05 21:30 IST) | Has `AGENT_RUNTIME→iw-agent-runtime-test`, `CONNECTOR→connector-test`, `CONTEXT_FETCH→context-fetch-test`, `DB→a57dcbee`. **No `CONNECTOR_SYNC`** binding, so hydration trigger step 4 never fires. **No `INTEGRATION_MANAGEMENT_MCP`** and **no `MARKETPLACE_INSTALLATION`** binding | PARTIAL |
| Integration Manager | Repo `services/gateway/wrangler.toml` `env.test` targets `spineworkspace-integration-management-mcp-test`, **which does not exist**. The deployed worker is `integratewise-integration-management-mcp-test` (2026-09-18 16:55 IST, bindings: DATABASE_URL, SERVICE_SECRET). The gateway `capability-registry/bindings` lookup therefore falls through to an empty list. The 2026-10-03 wiring ledger notes the Platform UI renders hard-coded connector rows | MISSING (live binding) |
| One Access | `services/one-access` (`one-access` / `one-access-test`) is **not deployed** in any lane. The gateway uses the inline `AuthorityResolver` "TEMPORARY SHIM" (`TODO-ONE-ACCESS`, `services/gateway/src/index.ts`) | MISSING (live service) |
| Host web entry | Routes exist. Live call returns 401 without a session (expected). The web route defaults `GATEWAY_URL` to the **prod** gateway unless env overrides it | PARTIAL (not live-proven) |

### 3. Discovery agent: MISSING (live)

Code (main): `services/iw-agent-runtime/src/agents/discovery-agent.ts`
- `scanConnectedEcosystem` reads `tenant_integrations` and applies `tenant_spine_config.connected_connectors` as the permit envelope.
- `scanCatalog` calls `PIPELINE /api/v1/workspace/marketplace-items`.
- `assessContextCoverage` runs when `neededContext` is passed.
- The scheduled `scan` runs every 900 s once `onStart` fires.

| Check | Evidence | Result |
| --- | --- | --- |
| Deployed build | `iw-agent-runtime-test` last deployed **2026-08-25 16:03 IST** (`203f35cf`). Bundle literals: `tenant_integrations` 0, `connected_connectors` 0, `scanConnectedEcosystem` 0, `host_composed` 0, `assessContextCoverage` 0. The deployed `scan()` only fetches the marketplace catalog. DO class `CoworkerAgent` is present but `CollaborationLogAgent`/`ConfigurationAgent` are absent. `/health` note text differs from main | **Stale**: predates the host-projection rewrite `bb5a45771` (2026-09-18) |
| Prod cross-ref | `spineworkspace-agent-runtime` (2026-09-30 23:07 IST) **does** contain the new discovery code (`tenant_integrations` 2, `scanConnectedEcosystem` 2) | Lane drift (prod ahead of test) |
| Ever invoked? | DO namespace object listing: **DiscoveryAgent test 0, prod 0** | Never instantiated, so `onStart` never ran and no sweep was ever scheduled |
| Callers | Gateway proxies only `/api/v1/cognitive/twin`, `/cognitive/brain`, and `/execution-packages` to `AGENT_RUNTIME`. No gateway, web, or runtime code addresses `DISCOVERY_AGENT`. The web catalog (`apps/web/lib/agents/agent-runtime-inventory.ts`) still lists `discovery-agent` as `userSelectableInWork: true` | No invocation path |
| Catalog lane | `pipeline-test` bundle has 0 `marketplace-items` literals, so the catalog lane would return empty | Broken |
| Permit envelope | Even on the main build, `readPermitEnvelope` would fail on test D1 (no `connected_connectors` column), return `null`, and mark every provider's eligibility as unresolved | Blocked by schema drift (Gate 5 B3) |
| Onboarding "Discovering your connected environment…" | This is the web host-estate read (stage 2), **not** the DiscoveryAgent | Naming conflation |

### 4. Spine schema agent: MISSING

| Path | Evidence | Result |
| --- | --- | --- |
| `SchemaAgent` DO (`services/iw-agent-runtime/src/agents/schema-agent.ts`) | `register` / `getSchemaDiff` / `suggestMapping` write to **DO-local SQLite** `schema_registrations`. The header comment says "reads and writes schema truth through the Pipeline/Spine service binding", but the code does not. Nothing feeds it discovery output, and it calls nothing downstream. DO instances: **test 0, prod 0** | MISSING |
| Web onboarding `POST /api/onboarding/schema` (`apps/web/app/api/onboarding/schema/route.ts`) | Derives `entityTypes`/`domains` from host counts in memory and returns JSON. The comment reads "In production, this would call the schema-ai service … For now, return the derived schema." It persists nothing. `discover-onboarding.tsx` fires it best-effort and ignores the result | Stub |
| `services/schema-ai` | Not deployed in any lane (no `*schema*` worker in the account). The web catalog maps `schema-agent → schema-ai-synthesizer` | MISSING |
| Tenant schema anchor | `tenant_spine_config` has no `schema_version` (Gate 5 B1) and no CZ row | Blocked |

### 5. Triage on discovered host context: MISSING

| Implementation | Evidence | Consumes discovery? |
| --- | --- | --- |
| Runtime `TriageAgent` DO (`agents/triage-agent.ts`) | Substring rules (`approve`/`decide`/`signal`). Emits memory/signal routes to `CONTINUITY /v1/continuity/events`. Self-schedules a 60 s sweep on `onStart`. DO instances: **test 0, prod 0**. No caller | No |
| Intelligence `TriageWorkflow` (`services/intelligence/src/workflows/triage-workflow.ts`, `POST /v1/triage/submit`) | Workflow name `triage-workflow` is account-global and is currently registered to **`spineworkspace-intelligence` (prod)**, modified 2026-09-30 23:19 IST, **0 instances ever**. `intelligence-test` binds the same name (lane collision). `intelligence-test` has **no cron schedules** (crons are commented out in `wrangler.toml`). `handleSignalSweep` would dispatch `{signal}`, but the workflow expects `{taskId, tenantId, payload}`. Test D1 has no `signals` table | No |
| Knowledge triage (`services/knowledge` `/v1/triage/*`, gateway `/api/v1/knowledge/triage`) | `knowledge-test` hourly cron `0 * * * *` exists. It is inbox and memory consolidation | No (different input) |

### 6. Landing in durable Work / Context Assembly (Flow D): MISSING

| Check | Evidence | Result |
| --- | --- | --- |
| Flow D runtime | `docs/engineering/FULL-STACK-WIRING-LEDGER.md`: "Flow D platform binding: No dedicated flow worker: MISSING". Flow D steps are spread across the gateway host-report handler, its swallowed-error managed chain, and the uninvoked agents | MISSING |
| context-fetch-test (deployed 2026-10-05 21:29 IST) | Reads `entity_spine` (**0 rows**), `tenant_view_registry` (2 CZ), `entity360_projection_snapshots` (0), `evidence_bound_ai_outputs` (0). Test D1 **lacks** `external_identities`, `source_links`, and `memory_entries`. Row policy filters on `attributes_json` workspace, which is undecided (Gate 4) | No discovered context reachable |
| Where discovered context actually sits | `spine_entities` (legacy table, 874 rows): `ecosystem.connection_route` 410, `ecosystem.auth_binding` 391, `ecosystem.provider` 57, `ecosystem.external_account` 9, `ecosystem.tenant` 1, all `source_tool=ecosystem-resolver`, written once at 2026-09-20 18:43:41 (stored UTC, which is 2026-09-21 00:13 IST). Plus 2 seed `work` and 2 `execution_evidence` rows (2026-09-27) | Disjoint from context-fetch |
| Canonical spine test D1 (`7ed968b2`) | `spine_entities` 15, `spine_relationships` 0, `spine_timeline` 15 | Not linked to discovery |
| `active_work_context` | 1 CZ row: entity `acct_demo_001`, work `wrk-renewal-review-001`, expires 2026-12-31. A demo seed. The entity is not present in `entity_spine` | Demo only |
| Gateway `/api/v1/workbench/connected-ecosystem` (`services/gateway/src/connected-ecosystem.ts`) | The **only** code that joins discovered host context (`tenant_integrations` + activation manifest) with Work context (`active_work_context`, `spine_entities`, `spine_entity_links`). It is in the gateway-test bundle. Live unauthenticated call returns 401. Not run with a session | PARTIAL (read facade only; writes no Work) |
| Discovery → Work item | No code path creates Work from a discovery, schema, or triage result | MISSING |

## Security findings (read-only observations; nothing changed)

| ID | Severity | Finding | Recommendation (owner) |
| --- | --- | --- | --- |
| **F1** | High | `iw-agent-runtime-test` binds `JWT_SECRET` as **`plain_text`**, so its value is returned by the Workers settings API to any account reader. The value is **not** reproduced here. Prod `iw-agent-runtime` uses `secret_text`. The repo `wrangler.toml` comment already says "Worker secret, never a var" | Rotate the value. Re-bind it as a secret (`wrangler secret put --env test`). Any test token signed with the old value should be treated as compromised |
| **F2** | High | `/agents/*` is routed to `routeAgentRequest` **before** the auth middleware. Both `iw-agent-runtime-test` and `spineworkspace-agent-runtime` have workers.dev **enabled**. Any caller can address `discovery-agent/<name>`, call `init(<any tenantId>)` then `scan` (reads that tenant's `tenant_integrations`), or call `triage` (emits to Continuity). **Not probed**: probing would create DO state | Gate `/agents/*` behind the same tenant JWT check (or `onBeforeConnect`/`onBeforeRequest`). Disable workers.dev. Fix this before any redeploy that makes discovery live |
| F3 | Medium (prod cross-ref) | `spineworkspace-agent-runtime` (prod) has **no `JWT_SECRET` binding**, so every Hono route (twin/brain/execution-packages) returns 503 by design, while `/agents/*` stays open (F2) | Bind the secret or retire the routes |

## Biggest gaps: host connected → discover → schema → triage → Work

1. **No orchestration exists.** Nothing invokes Discovery, Schema, or Triage. All six agent DO namespaces (test and prod) have **0 instances**. The agents don't call each other. The gateway exposes no route to them. A discovery result has no consumer.
2. **The test-lane agent runtime is ~6 weeks stale** (2026-08-25, catalog-only discovery). It must be redeployed from main, but only **after** F1 and F2 are fixed.
3. **Schema drift silently breaks the host chain.** `tenant_spine_config` lacks `connected_connectors` (and `schema_version`/`subscription_tier`, Gate 5 B1/B3). The `connectors` table is absent. `CONNECTOR_SYNC` is unbound on gateway-test. So the consent envelope, sync-plane row, and hydration trigger all fail inside swallowed try/catch blocks. Host connectors are "recorded" but never permitted, synced, or hydrated, and Discovery would mark every provider unresolved.
4. **The schema stage is a stub.** The web route returns derived JSON and persists nothing. `schema-ai` is not deployed. SchemaAgent stores only in its own DO SQLite, not the Spine.
5. **Triage is fragmented and lane-crossed.** There are three implementations, none fed by discovery. The test `triage-workflow` name is owned by the prod script. There are no crons on intelligence-test, and the payload shape mismatches.
6. **Discovered context never reaches Context Assembly.** Ecosystem data is in `spine_entities`, while context-fetch reads `entity_spine` (0 rows). `tenant_integrations.workspace_id` is NULL, `tenant_connections.workspace_id` = tenant_id, and Gate 4 is still a CONFLICT. There is no Flow D runtime, and no path writes Work from discovery.
7. **The control-plane services are absent on test.** `one-access-test` is not deployed (gateway shim only). The Integration Manager binding is missing, because the repo targets a non-existent worker name.
8. **Host attestation is mostly unsigned.** Only devin has a signed `host-estate-report/1`. 51 of 52 host rows came via the legacy operator-attributed path, so `host-estate` and `tenant_integrations` disagree on which hosts have reported.

## Recommended next (separate, reviewed PRs; owner decisions where noted)

1. **Security first:** fix F2 (`/agents/*` auth + disable workers.dev), then rotate and re-bind F1.
2. **Schema alignment** (shared with Gate 5 B1/B3): add `connected_connectors`, `schema_version`, `subscription_tier` to test `tenant_spine_config` (or align code), create `connectors`, and bind `CONNECTOR_SYNC` on gateway-test. Stop swallowing chain errors silently; record `chain_stage` in the host report evidence.
3. **Wire the chain:** add a gateway (or host-report post-commit) trigger that addresses `DiscoveryAgent` by `tenant_id`. Pass the discovery result to `SchemaAgent.suggestMapping`, and emit triage inputs via a governed path. Replace the web `/api/onboarding/schema` stub with a real call.
4. **Redeploy `iw-agent-runtime-test` from main** (after 1–3), then re-run this pass and expect DO instance counts > 0.
5. **Decide the Work anchor** (Gate 4): set `workspace_id` on host projections, and have discovery/ecosystem output land in `entity_spine` (or teach context-fetch to read the ecosystem projection) so Context Assembly can see it.
6. Fix the Integration Manager binding target name. Decide whether `one-access` ships as a worker or stays a gateway module.
7. Give each test-lane Workflow a lane-unique name (for example `triage-workflow-test`).
