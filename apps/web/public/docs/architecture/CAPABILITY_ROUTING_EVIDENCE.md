# Capability Routing — Code-Level Evidence Report (Q2)

> **Status:** EVIDENCE — answers Companion §14's open verification item.
> **Date:** 2026-09-03 · **Method:** full source trace + `packages/capability` test suite (45/45).
> **Question:** does `Intent → Capability Catalog → Fabric → {Local | MCP Pool | Spine/native} → Governance → Hermes → Provider` exist in runtime code?

## Verdict

```text
CODE-VERIFIED : Intent → Catalog → Fabric → Governance → Approval → Hermes → Connector
STUB          : Connector → Provider (terminal leg returns synthetic receipt)
MISSING       : Local route · MCP Pool route in the canonical fabric
BY DESIGN     : Spine is NOT an execution route — Spine is reached via
                governed promotion after reconciliation
```

**One governed chain, real end to end — minus the last mile. Three-path routing is an architectural target only.**

## Verdict table

| Link | Status | Evidence |
|---|---|---|
| Intent → Catalog/Registry | **CODE-VERIFIED** | `packages/capability/src/registry.ts:104-189` — deterministic resolution: semantic lookup → provider preference → enabled filter → tenant-connection match → health + scope checks; preference order lowest-risk → highest-version (`:192-206`). Seeded canonical catalog: 6 semantic + 7 tool capabilities (`catalog.ts:43-254`). Runtime host: govern `POST /v1/capability/prepare` (`services/govern/src/index.ts:219-284`). |
| Catalog → Fabric (resolve + plan) | **CODE-VERIFIED** | `fabric.ts:82-129` prepare-only flow; immutable deep-frozen plan, SHA-256 `planHash`, effects stamped from tool `effectSignature` — never caller-claimed (`execution-plan.ts:97-152`). |
| Fabric → Governance decision | **CODE-VERIFIED** | `governance.ts:112-242` — blocked reasons (tenant/actor/connection/scope/risk mismatches), approval reasons (`non_human_actor_requires_human_approval` — Twin Law — `:176-189`), decisions persisted to D1 (`govern/src/index.ts:261-263`). |
| Governance → Approval flow | **CODE-VERIFIED** | `approval.ts:152-276` — HMAC-signed single-use tokens bound to `planHash`, human-approver-only (`governance.ts:249-252`), replay store consumes `jti`; enforcement gate `authorization.ts:117-251` refuses `approval_token_required` before dispatch (`:208-214`). |
| Authority → Hermes receipt | **CODE-VERIFIED** | `services/hermes/src/index.ts:141-297` — refuses without GOVERN binding; `authority.ts:55-156` real RPC to govern `/v1/authority/{plans,decisions,approvals/consume,idempotency/claim}` (served at `govern/src/index.ts:372-475`). |
| Hermes → Connector adapter | **CODE-VERIFIED** | `connector-adapter.ts:42-112` — real service-binding fetch to `connector /internal/capability/dispatch` + `/observe` (`connector/routes/capability.ts:255-353`). |
| Connector → Provider (terminal leg) | **STUB** | `services/loader/src/index.ts:678-687` — `TODO: Replace with actual Hermes execution when fully wired`; returns synthetic `{status:"dispatch_queued"}`, no provider HTTP; observe reads internal D1, not the provider. |
| Fabric → LOCAL route | **MISSING** | No route in canonical fabric. Web-side `apps/web/lib/core/capability-fabric/executor.ts:340-375` is a *simulation* ("Simulate local API execution") and does not import `@integratewise/capability`. |
| Fabric → MCP POOL route | **MISSING / parallel subsystem** | Zero MCP references in the governed chain; `services/mcp-pool` is consumed by gateway/platform/web admin surfaces only — never by the capability execution path. Connector dispatch forwards to **loader**, not MCP (`connector/routes/capability.ts:293-314`). |
| Fabric → SPINE route | **MISSING BY DESIGN** | `services/hermes/src/orchestrator.ts:137-139` — `spine.write` node type throws; Spine is reached via governed Pipeline promotion after reconciliation (`hermes/index.ts:322-345`), which is architecture-conformant. |
| Reconciliation → Promotion | **CODE-VERIFIED** | `execution.ts:127-153` — complete only when `reconciliation.state === "reconciled"`; promotion envelope built from verified outcome; Hermes promotes to PIPELINE. |
| Web/Twin runtime consumption | **INTERFACE-ONLY** | apps/web imports only the `GovernanceDecisionOutcome` type (`context-action-slot.tsx:9`); Twin engine never invokes the fabric. |

## What the 45 package tests prove

`resolution.test.ts`: semantic→tool→tenant binding; `unknown_capability`, cross-tenant isolation (`no_connection`), `connection_unhealthy`, `insufficient_scopes` rejections; provider chosen by tenant connection, not hard-coding; `internal.http.request` disabled unless deliberately registered.

`customer-zero.test.ts` (full chain, in-memory stores): approval-required held with **zero provider dispatches** before token; Twin-originated mutation held for human approval; ack-only dispatch ≠ completion (`reconciliation_failed`, not promotable); provider rejection = failure; approval-token replay refused.

**Caveat:** provider in tests is an in-memory recording adapter — the tests prove the *contract*, not real provider I/O.

## Closing the gap (what Q2 full proof requires)

1. **Terminal leg:** implement loader's provider-operations dispatch (replace `TODO`, `loader/src/index.ts:679`) — real provider HTTP/MCP per binding.
2. **MCP Pool route:** implement an `MCP Pool` `ProviderCapabilityAdapter` in the canonical fabric and register it in Hermes' adapter registry; Pool becomes reachable from governed execution instead of standing parallel.
3. **Local route:** either declare Local out of scope for server runtime (it is a client-proximity path per Companion §14) and record that decision, or implement a bounded local adapter.
4. **Drift quarantine:** `apps/web/lib/core/capability-fabric/executor.ts` simulates tool/MCP/agent/local routes without importing the canonical package — mark simulated, or retire in favor of the canonical chain.

## Companion status update

Companion §14 verification status and the §13 status-map Capability row are updated to this split verdict: **single-chain verified through connector (stub terminal leg); three-path routing target-only.**
