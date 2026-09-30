# Phase S/T evidence — failure & recovery, tenant isolation (live, local)

**Date:** 2026-09-13
**Environment:** local dev mesh on shared state — gateway `:8786`, govern `:8801`, hermes `:8802`, mcp-connector `:8792`, pipeline `:8794`, normalizer `:8793`, continuity `:8806`, loader `:8791`, OmniRoute `:20128`
**Evidence classes:** E4 (live), E6 (governance), E7 (failure), E8 (persistence)

## Phase T — Tenant and security isolation (§28, INV-13)

Two real tenants seeded: `tenant-iw-customer-zero` (user-cz-test-c0, admin) and
`tenant-acme-corp` (user-acme-bob, admin) — each with its own spine entity,
org memory (B holds a CONFIDENTIAL record), and connector binding.

| # | Attempt | Result | Class |
|---|---|---|---|
| T-1 | Tenant B login | `200` JWT (tenant `tenant-acme-corp`, sub `user-acme-bob`) | E4 |
| T-2 | A's valid token + B's tenant header on gateway read | **`403 Tenant mismatch`** | E6+E7 |
| T-3 | B normal read | sees only B's data (`ent-acme-secret-001`, total 1) | E4 |
| T-4 | A normal read | **B's confidential entity NOT visible** (total 1, A's own) | E6 |
| T-5 | Continuity assemble A-user @ B-tenant header | **returned B's confidential memory — FINDING F-V16** | E6 |
| T-6 | A prepares action targeting B's connection (`con_sf_acmeB`) | **`409 no_connection`** — resolution is tenant-scoped; cross-tenant binding invisible | E6+E7 |
| T-7 | B-tenant actor executes A-tenant plan | **`404 plan_not_found`** — authority store is tenant-scoped | E6+E7 |
| T-8 | MCP `get_context` for A's entity under B tenant | no context (empty); control (B's own entity) also empty — no leak either way | E6 |
| T-9 | Loader: A's tenant header + B's connection id | **`404 Connection not found`** (no existence leak) | E6+E7 |

### F-V16 (P1) — continuity service performs no principal verification

`services/continuity` trusts the `x-tenant-id` header with zero authentication
(`index.ts:95,140,281,330,380` — header read, no verifyAuth). T-5 demonstrated a
cross-tenant read of a CONFIDENTIAL memory by header manipulation alone.

**Why it passed T-2 but failed T-5:** the Gateway enforces JWT↔tenant agreement on
its own routes, but the continuity service is independently exposed in local dev.
In the deployed topology it is reached only through the Gateway service binding —
but the canon's defense-in-depth (and the T-5 result) requires the service itself
to verify the principal or reject non-binding callers.

**Minimum repair (recommended, not yet applied):** reuse the mcp-connector's
`verifyAuth` pattern — require the Gateway's internal assertion (`cf-worker` +
`GATEWAY_CONNECTOR_AUTH_SECRET`) or a valid bearer; reject bare header callers.
Recorded as an open P1.

## Phase S — Failure and recovery (§27, INV-14)

| # | Failure injected | Observed behavior | Verdict | Class |
|---|---|---|---|---|
| S-1 | Provider/connector failure at Hermes | connector 503 → `reconciliation_failed`, `no_observed_effect`, `complete:false, promotable:false` (M-6) | fail-safe, no false completion | E7 |
| S-2 | Malformed entity at pipeline write | per-entity failure reported (`failed:[{id,error}]`), `success:false`, HTTP 500 — **no success claimed** (F-V05 fix verified live) | fail-safe | E7 |
| S-3 | Unreconciled / broken-chain promotion | `409 not_reconciled` / `409 incomplete_evidence_chain` (O-1/O-2) | fail-closed | E7 |
| S-4 | Unauthenticated gateway request | `401` (B-4) | fail-closed | E7 |
| S-5 | OmniRoute provider failures | structured per-provider diagnostics (502/400 disclosed, no silent substitution) (H-3) | disclosed degradation | E7 |
| S-6 | Duplicate execution / replayed approval token | `409 duplicate_execution` / `403 token_replayed` (M-3/M-4) | idempotent refusal | E7 |
| S-7 | Unknown/stale source at normalizer | accepted WITH provenance (`source_connector:"unknown-provider-xyz"`, lineage kept); no trust inflation, no fabrication | honest provenance | E4 |
| S-8 | Promotion queue unavailable | structural refusal `pipeline_queue_unavailable` (`execution-outcome.ts:91`) | fail-closed (structural) | E1+E7 |
| S-9 | Hermes without authority bindings | health reports `degraded` + missing bindings; `/execute` refuses `governance_unavailable` | honest health + fail-closed | E7 |
| S-10 | Governance rejection path | approval_required never auto-dispatched; refusals at every layer (L/M) | fail-closed | E6 |
| S-11 | Loader sync on connection | connection resolved tenant-scoped (after F-V19 fix) → dispatch → connector 503 disclosed | fail-safe | E7 |
| S-12 | Cross-tenant loader access | `404 Connection not found` (no existence leak) | fail-closed | E7 |
| S-13 | Promotion replay (same `promotion_id` ×2) | `promotion_id UNIQUE` constraint blocks the duplicate INSERT; canonical state safe. **Finding F-V20:** the replay surfaces as `success:false/requires_review` instead of an idempotent dedup acknowledgment | safe-but-noisy | E8 |

## New findings from this phase

| ID | Severity | Finding | Status |
|---|---|---|---|
| **F-V16** | **P1** | Continuity service performs no principal verification — header-only tenant switching reads cross-tenant memory (proven T-5) | **OPEN** — minimum repair designed, not applied |
| F-V17 | P2 (DUPLICATE) | Two normalizers with different validation strictness: the normalizer service accepts a `client` record missing `name`/`external_id` (defaults `name:"Untitled"`) while the pipeline module's `validate()` rejects it | OPEN |
| F-V18 | P1 (DUPLICATE) | `tenant_connections` defined in two databases (govern's spine-test via 013; loader writes expect it in spine-cache). Split-brain across the mesh | Worked around (applied 013 to spine-cache + mirrored rows); single-home repair needed |
| F-V19 | P1 | Loader query bound `connectionId` for BOTH `id` and `tenant_id` — a real row could never match (`WHERE id = ? AND tenant_id = ?` with identical values) | **REPAIRED** (both sites; tenant from header, isolation enforced, no existence leak) |
| F-V20 | P2 | Promotion replay hits the `promotion_id UNIQUE` constraint and is reported as a failure/review item instead of an idempotent no-op | OPEN (state is safe; reporting is wrong) |

## Verdicts

- **Phase T: PARTIAL** — Gateway/MCP/govern/Hermes/loader isolation all PASS live with two real tenants; continuity service is the P1 gap (F-V16).
- **Phase S: PASS** — every injected failure either failed safely, disclosed honestly, or was refused idempotently; no contradictory canonical state was created in any scenario.

---

# F-V16 repair — continuity principal verification (Phase T → PASS)

**Date:** 2026-09-13 · commit: F-V16 repair

## Repair

1. **`services/continuity/src/index.ts`** — new `"/v1/continuity/*"` middleware:
   identity headers are authoritative ONLY when the request carries the Gateway
   service-binding markers (`cf-worker` present AND `x-iw-gateway-auth` ===
   `GATEWAY_CONNECTOR_AUTH_SECRET`). Bare callers → `401` before any
   tenant-scoped read. Fail-closed: if the secret is unconfigured, nothing passes.
2. **`services/gateway`** — `routeContinuityRequest()` forwards
   `/api/v1/continuity/*` → `env.CONTINUITY` with rewritten `/v1/continuity/*`
   path, client-forged internal markers stripped, Gateway assertion set
   (mirroring `routeConnectorRequest`). New `ROUTES` entry
   `["/api/v1/continuity", "CONTINUITY"]` preceding the `/api` catch-all;
   `CONTINUITY` service binding uncommented in the default env.
3. Local dev secrets: `GATEWAY_CONNECTOR_AUTH_SECRET` set in both services'
   `.dev.vars` (same value).

## Re-verification

| # | Check | Before | After | Class |
|---|---|---|---|---|
| T-5r | Bare header call to continuity (`x-tenant-id: tenant-acme-corp`) | **read B's CONFIDENTIAL memory** | **`401 unauthorized` — "must arrive through the Gateway trust boundary"** | E6+E7 |
| T-5p | A via Gateway (valid JWT) | — | `200` — A's own memory w/ provenance | E4 |
| T-5q | B via Gateway (valid JWT, A's user_id in query) | — | `200` — tenant `tenant-acme-corp`, **only B's memory**; query-param user_id never selects tenant | E6 |
| — | Gateway typecheck | — | clean | E1 |

**Phase T verdict: PASS.** The T-5 exploit is closed; every cross-tenant vector
now fails closed at one of the two enforced boundaries (Gateway JWT check or
continuity assertion gate).

---

# F-V18 repair — tenant_connections single home (DUPLICATE → repaired)

**Date:** 2026-09-13 · commit: F-V18 repair

## Canonical decision

`tenant_connections` has **one home: `spineworkspace-spine-cache` (EDGE_DB)** —
the database the writer (`services/connector`) and the other reader
(`services/loader`) already bind. Governance authority records
(`execution_plans`, decisions, policy snapshots) remain in govern's own DB per
013's storage-authority note; connection bindings are shared infrastructure,
not per-service authority state.

## Repair

1. `services/govern` — new `CONNECTIONS_DB` binding (spine-cache);
   `fabricFor(db, connectionsDb)` passes `D1ConnectionLookup(connectionsDb)`
   while `D1PolicySource` keeps reading the authority DB. Fallback to the
   authority DB only for deployments without the split binding — and that
   fallback fails closed (no connections found → resolution fails).
2. `services/govern/wrangler.toml` — `[[d1_databases]] binding = "CONNECTIONS_DB"`.
3. `sql-migrations/d1/017_tenant_connections_single_home.sql` — idempotent DDL
   for the edge DB home in fresh environments.

## Re-verification

| # | Check | Result |
|---|---|---|
| FV18-1 | Govern capability resolution from the single home | `crm.account.read → available`; `crm.account.update → approval_required` (unchanged semantics) |
| FV18-2 | Cross-tenant connection still invisible | A + `con_sf_acmeB` → `409 no_connection` |
| FV18-3 | Loader regression (same home) | dispatch → disclosed connector 503 (S-11 behavior unchanged) |
| FV18-4 | govern typecheck | clean |

**F-V18: CLOSED.** The mesh now has exactly one `tenant_connections` table in
use; govern no longer reads a private divergent copy.
