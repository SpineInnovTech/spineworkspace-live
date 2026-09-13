# Phase G/H/I/J/K/L/M evidence — Bridge, OmniRoute, MCP federation, Capability, Twin, Governance, Hermes (live, local)

**Date:** 2026-09-13
**Environment:** local dev mesh on shared wrangler state (`--persist-to /tmp/iw-local-state`) —
gateway `:8786`, govern `:8801`, hermes `:8802`, mcp-connector `:8792`, pipeline `:8794`,
normalizer `:8793`, continuity `:8806`, twin-orchestrator `:8810`, OmniRoute `:20128`
**Evidence classes:** E4 (live), E5 (trace), E6 (governance), E7 (failure)

## Phase G — Continuity Bridge (§15, INV-03/INV-06)

| # | Check | Result | Class |
|---|---|---|---|
| G-1 | `GET /v1/continuity/assemble` returns scoped bundle (org/team/role/personal) with tenant binding | `200` — empty scopes honest (`totalMemories:0`), role resolved `ADMIN` | E4 |
| G-2 | Governed memory write via pipeline `/v1/memory/write` (approved org memory) | `200` | E4 |
| G-3 | Continuity re-assembles from Spine-owned storage with provenance | org scope shows the memory with `lineageRef:"salesforce:client-001"`, confidence 0.92 | E4+E8 |
| G-4 | Tenant isolation through the Bridge | `x-tenant-id: tenant-OTHER` → zero memories returned | E6 |
| G-5 | Bridge exposes no credential surface | tool surface has 19 semantic tools, zero storage/credential tools; ask_twin returns *"this Bridge does not mint a second execution identity"* | E1+E6 |

**Finding F-V11 (P1, repaired):** `org_memory` had three incompatible writer/reader contracts (0004b DDL vs memory-promoter vs intelligence writers vs continuity assembler). Repaired by convergence migration `0014_org_memory_continuity_contract.sql` + live table rebuild (both axes nullable). Verified by G-2→G-3 round trip.

## Phase H — OmniRoute (§16, INV-15)

| # | Check | Result | Class |
|---|---|---|---|
| H-1 | Routing ownership | 8 family-named combos with fallback chains (iw-reasoning → gemini→glm→deepseek…) — OmniRoute owns model selection | E4 |
| H-2 | Live routing + disclosure | `iw-reasoning` served by `gemini-3.7-flash-high`, disclosed in response | E4+E5 |
| H-3 | Fallback disclosure on failure | `iw-triage-free` attempted 2 providers, returned structured per-provider failure diagnostics (502/400 disclosed, not silent) | E7 |
| H-4 | Model substitution (§34) | same logical task via `iw-code-fast` → served by `codestral-latest`; different model, same semantics, same Spine | E4 |

## Phase I — MCP federation (§17, GATE-06/07)

| # | Check | Result | Class |
|---|---|---|---|
| I-1 | Federated tool surface | 19 tools (get_context, ask_twin, prepare_action, approve_action, store_in_spine…); **zero storage-shaped names** (GATE-06) | E4+E1 |
| I-2 | Context envelope gate fail-closed | missing context fields → typed validation error before dispatch | E7 |
| I-3 | Unauthenticated → `401`; wrong key → `invalid_token` | fail-closed | E7 |
| I-4 | Governed context with evidence | `get_context` → facts + `evidenceRefs[]` + `policy:"continuity.minimum-necessary.v1"` | E4+E6 |
| I-5 | Cross-tenant via tool surface | tenant-EVIL → no context leak | E6 |

**Finding F-V12 (DUPLICATE, repaired):** two conflicting `agent_registry` schemas (pipeline 0003 vs mcp-connector 0003). Converged additively (`0008_agent_registry_tenant_columns.sql`) onto the tenant-scoped shape.

## Phase J — Capability Framework (§18, INV-07)

| # | Check | Result | Class |
|---|---|---|---|
| J-1 | Capability surface provider-independent; unconnected → `unavailable/no_connection` (no vendor fallback) | live | E4+E7 |
| J-2 | Scope-gated resolution | missing scopes → `blocked/insufficient_connection_scopes`; with `api`+`refresh_token` → `available` | E4+E6 |
| J-3 | Mutation gate | `crm.account.update` → `approval_required/mutation_requires_approval` (Gate 1) | E6 |

## Phase K — Twin (§19, INV-09)

| # | Check | Result | Class |
|---|---|---|---|
| K-1 | Twin observe reports truth, never fabricates | intelligence worker absent → observations say so, proposals `[]` | E4+E7 |
| K-2 | ask_twin does not execute | returns grounded context + `requires_interactive_twin`; *"does not mint a second execution identity"* | E4+E6 |
| K-3 | Scope gate fail-closed on consequential tools | unscoped token → `Forbidden: insufficient scope` for ask_twin (by design: unscoped = read-only) | E7 |
| K-4 | Governed action prep refuses without workspace | `get_available_actions` without workspace → refused | E7 |

## Phase L — Governance (§20, INV-08/INV-14)

| # | Check | Result | Class |
|---|---|---|---|
| L-1 | Prepare → immutable plan + decision | `201`: `ExecutionPlan` (planHash `5cd9c86e…`, deep-frozen, idempotencyKey) + `GovernanceDecision` `approval_required` with reasonCodes `[reversibility_compensatable_requires_approval, risk_class_requires_approval]` | E5+E6 |
| L-2 | Unknown capability fails closed | `409 unknown_capability` | E7 |
| L-3 | Unresolvable actor fails closed | missing workspace → `401 unauthorized` | E7 |
| L-4 | Human approval binds to exact plan version | `201` approval token (875 chars), `approvedBy`, TTL expiry; wrong-role approver → `403 approver_not_authorized` (proven before granting Admin role) | E6 |
| L-5 | Approval is agent-proof | agents cannot canonize/approve — canApprove requires `actorType==="human"` + approver role | E1+E6 |

## Phase M — Hermes (§21, INV-10/INV-12)

| # | Check | Result | Class |
|---|---|---|---|
| M-1 | Execute without plan → `404 plan_not_found` (via live GOVERN service binding) | fail-closed | E7 |
| M-2 | Full authorized chain → dispatch attempted | plan + hash + token + tenant + actor + idempotency all verified live; connector dispatch attempted | E5 |
| M-3 | **Approval token replay refused** | `403 approval_token_rejected / token_replayed` | E6+E7 |
| M-4 | **Duplicate execution refused** | `409 duplicate_execution` with `existingExecutionId` (INV-12) | E6+E7 |
| M-5 | **Command/plan input mismatch refused** | `400 idempotency_key_mismatch` — command key must equal the plan's bound key | E6+E7 |
| M-6 | **Provider failure ≠ completion** | dispatch → connector 503 → `reconciliation_failed`, matches `no_observed_effect`, response `complete:false, promotable:false` (GATE-11) | E5+E7 |

## Findings

| ID | Severity | Finding | Status |
|---|---|---|---|
| F-V11 | P1 | org_memory three-way schema divergence | REPAIRED (0014 + live rebuild) |
| F-V12 | DUPLICATE | agent_registry two-schema conflict | REPAIRED (0008 additive convergence) |
| F-V13 | P2 | govern/hermes/continuity wrangler.toml defects: `[observability]` swallowing top-level fields, duplicate `[[services]]` misnesting, missing `main` | REPAIRED (4 config fixes) |
| F-V14 | P3 | mcp-connector `.env` key was a placeholder (`your-mcp-connector-key-here`); local dev needed a real key | Configured locally; production key management unchanged |
| F-V15 | P3 | API-key auth path carries no OAuth scopes → consequential tools fail closed by design (unscoped = read-only). Correct behavior; documented, not a defect | CLOSED (by design) |

## Honest residuals

- **Phase N (real external execution)**: the connector dispatch is the one link not completable locally (no live Salesforce sandbox bound to `con_sf_cz`). The dispatch attempt + honest `reconciliation_failed` IS the M-6 evidence; a real provider consequence requires the CS-004 environment.
- **Promotion queue consumer**: the 202-queued promotion's consumer-side canonical write not yet observed (Phase O completion).
- **Model/agent substitution** partially proven (H-4 at the routing layer); full §34 six-invariant substitution needs CS-007.
