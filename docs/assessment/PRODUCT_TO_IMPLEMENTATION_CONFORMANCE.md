# Product-to-Implementation Conformance Matrix

**Status:** Evidence record — not architecture authority, not release proof
**Measured at:** commit `0f5d0e80c`, 2026-08-21
**Derives from:** [Spine Workspace — Founder Product Definition](../product/SPINE_WORKSPACE_PRODUCT_DEFINITION.md)
**Companions:** [Production Ring Readiness Record](PRODUCTION_RING_READINESS_RECORD.md) · [Frontend ↔ Backend Evidence Register](FRONTEND_BACKEND_EVIDENCE_REGISTER.md)

## Purpose

The Product Definition states what Spine Workspace must be. This document is the
other half the doctrine asks for: **where each product component actually lives in
this repository, and how far implementation is from the stated contract.**

It exists because the gap between doctrine and implementation is currently
invisible. A package can exist, typecheck, hold thousands of lines, and still not
satisfy the contract it claims to implement. Every number below was measured, not
inferred; the command that produced it is stated where it is not obvious.

This document uses the evidence labels defined in the Product Definition.
It settles nothing about storage authority, and it proves nothing about runtime.

## 1. Product hierarchy → repository location

| Product component                       | Repository location                                                                            | Label           |
| --------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------- |
| One Workbench                           | `apps/web/app/(workspace)/` — 21 pages behind a `[...view]` catch-all                          | SOURCE-VERIFIED |
| Spine Fabric                            | `services/spine` (Neon Workbench boundary), `packages/spine-schema`, `packages/spine-entities` | SOURCE-VERIFIED |
| One Auth                                | Clerk via `services/gateway/src/clerk-auth.ts`; Descope path retained                          | SOURCE-VERIFIED |
| Twin                                    | `services/twin-orchestrator`, `services/iw-agent-runtime` (7 Durable Object classes)           | SOURCE-VERIFIED |
| Managed Connectors                      | `packages/connectors` (88 connector classes, 14 domains), `services/connector`                 | PARTIAL — §3    |
| IW Spine Network MCP                    | `packages/gateway-sdk/spine-tools.ts` (frozen 19), served by `services/mcp-connector`          | SOURCE-VERIFIED |
| MCP Pool                                | `services/mcp-pool`                                                                            | SOURCE-VERIFIED |
| Adaptive Spine + Projection Engine      | `packages/adaptive-spine`, `packages/projection-engine`                                        | PARTIAL — §4    |
| Capability Fabric + Governance + Hermes | `packages/capability`, `services/govern`, `services/hermes`                                    | SOURCE-VERIFIED |
| Receipts + Reconciliation + Continuity  | `services/continuity`; receipts largely absent from connectors                                 | PARTIAL — §3    |
| Domain Accelerators                     | `packages/accelerators` (manifests), `packages/connectors/src/accelerators` (runtime classes)  | PARTIAL — §2    |

The accelerator split across two packages is **correct, not drift**: `packages/accelerators`
holds declarative manifests; `packages/connectors/src/accelerators` holds runtime
classes (`FinanceAccelerator`, `HRAccelerator`, …) that compute during ingestion.
Manifests declare; classes compute. They should not be merged.

## 2. Domain Accelerators — DRIFT

The doctrine: _"the accelerator determines what the domain means and how people
work."_ Measured against the twelve dimensions that requires:

**24 manifests scoring 1–3 out of 12.**

| Dimension              | Missing in |
| ---------------------- | ---------- |
| terminology            | 24/24      |
| work_types             | 24/24      |
| context_assembly       | 24/24      |
| memory_classifications | 24/24      |
| governance_policies    | 24/24      |
| capability_mappings    | 24/24      |
| acceptance_scenarios   | 24/24      |
| twin_instructions      | 24/24      |
| domain_ontology        | 23/24      |
| role_projections       | 22/24      |

What they do carry is signals (22/24) and a connector list (22/24). By the
doctrine's own definition these are **signal packs with a tool list, not domain
accelerators**. Nothing in them tells the Projection Engine what work exists, how
to bound context, what may become memory, or how Twin should behave in the domain.

**Contract now expressed in code.** `AcceleratorManifest` carries the missing
dimensions as optional fields (`WorkType`, `MemoryClassification`,
`ContextAssemblyRule`, `AcceptanceScenario`, `TwinDomainInstructions`,
`terminology`, `capability_mappings`), and `packages/accelerators/src/conformance.ts`
scores any manifest and states the consequence of each gap.
`accel-support-reference-001` is the worked example at 12/12, built on the refund
scenario.

**Six signal `logic` pointers are stale.** `packs/domain-intelligence.ts` binds to
runtime classes by _path string_ — `"packages/connectors/src/accelerators/index.ts (CustomerHealth)"`.
`CustomerHealth`, `ChurnPrediction`, `RevenueForecaster`, `PipelineVelocity`,
`SupportHealth` and `MarketingAttribution` do not exist at those paths. Nothing
type-checks a string, so six signals silently do not compute.

## 3. Managed Connectors — PARTIAL

The doctrine: _"a connector is not finished when it can read data; it must
participate in context, capabilities, writeback, receipts, and reconciliation."_

| Measure                                    | Value         |
| ------------------------------------------ | ------------- |
| Connector classes                          | 88            |
| With any write/create/send method          | 34            |
| Read-only                                  | **54**        |
| Files mentioning receipt or reconciliation | **4** of ~117 |

**61% are read-only**, and the receipt/reconciliation half of the contract is
effectively absent. Connector _count_ is not the value the doctrine claims;
participation in the governed loop is.

`ConnectorCatalogEntry` now carries the operational contract as optional fields —
`EntityMapping`, `EventMapping`, `ProvenanceMapping`, `WriteCapability` (with
`requires_approval`, `returns_receipt`, `idempotent`), `SyncBehaviour` (with
`reconciles_after_write`), and `normalizationGuidance` — so the gap is declarable
and auditable rather than implicit in each class.

### Connect-once — was unenforced

The doctrine's N×M principle requires one connection per tenant per provider
account. Three tables existed, none enforcing it:

| Table                                  | Keyed on                                   | Provider account?                                     |
| -------------------------------------- | ------------------------------------------ | ----------------------------------------------------- |
| `integrations` (sql-migrations/023)    | `(user_id, provider, provider_account_id)` | present, but per **user** — colleagues each reconnect |
| `platform.connector_connections` (081) | `(tenant_id, provider, connection_ref)`    | absent — `connection_ref` rotates on re-auth          |
| `tenant_connections` (d1/013)          | `id` primary key only                      | absent — a fresh caller id creates a duplicate        |

Deployment is host-controlled, so neither the caller's `id` nor the host's
`connection_ref` is stable — a host can re-mint its handle at any time. The
provider's own account identifier is the only value that survives re-auth, host
change and credential rotation, so it is the natural key.

`sql-migrations/d1/014_connection_binding_identity.sql` (**written, not executed**)
adds `provider_account_id`, `provider_account_label`, `host_id`, `connection_ref`
and a partial unique index on `(tenant_id, connector_id, provider_account_id)`.
`services/connector/src/routes/capability.ts` upserts on that natural key.

`host_id` is deliberately **not** part of the key: the same provider account
reached through two hosts is one connection with two routes. Keying on host would
rebuild the N×M problem.

**Still open:** nothing in the connect path yet supplies the account id, so the
constraint is inert until a caller populates it. The registration response returns
`deduplicated: true|false` so the omission surfaces rather than producing a silent
duplicate.

## 4. Adaptive Spine + Projection Engine — PARTIAL

Two composition paths exist and do not share overlay logic:

|                   | `/api/v1/workspace`                             | `/api/v1/projections`  |
| ----------------- | ----------------------------------------------- | ---------------------- |
| Composes via      | `workspace-spine.ts` → `resolveSpineSchema()`   | `projection-engine`    |
| Industry overlays | `INDUSTRY_OVERLAYS` (saas, fintech, healthcare) | **none**               |
| Role/department   | department→domain map                           | dimension filtering    |
| Governance        | defaults                                        | `governance-evaluator` |

`projections.ts` never calls `resolveSpineSchema` (verified: 0 occurrences;
`workspace-spine.ts` has 2). The projection path therefore applies **no industry
overlay at all**, and `industryId` is threaded through as a field without being
applied.

`projection-profile-resolver.ts` performs **predicate filtering** — does this view
match the actor's roles and departments — not the ordered overlay merge the
Adaptive Spine algorithm specifies, where each layer progressively overrides the
last and governance runs strictly final.

Stages 0–8 and 12–17 of the algorithm (change detection, provider discovery,
mapping registration, hydration, invalidation, index refresh, incremental
rehydration, continuous contract/degrade) have no located implementation.

## 5. Workbench — CONTRACT satisfied, with exceptions

Twin as a persistent surface is now absent from every reachable route. Removed
this session: a live `TwinPanel` in the `apps/platform` shell rendering with
`useState(true)` — permanent screen space, open before the user asked; a section
headed "Twin Panel" in `canvas-surface.tsx` containing a **hardcoded fake
transcript** with invented counts; and a dead Twin-sidebar cluster in `apps/web`.

Two exceptions remain:

- `apps/web/src/components/l1/workspace/workspace-shell-new.tsx` still renders a
  `TwinPanel`, but sits under `apps/web/src/` — an App Router root that does not
  resolve while `app/` exists. Unreachable; belongs to the dual-root decision.
- `apps/web/src/app/` holds 8 route files that never serve for the same reason.

## 6. Access boundary — CONTRACT satisfied

_"An LLM must never directly access a Spine database."_

The browser-direct path is closed. `apps/web/lib/gateway-client.ts` read its
bearer token and tenant from `localStorage` (`iw_tenant_id`, defaulting to
`iw-customer-zero`), sent `x-tenant-id` straight to the Gateway, and drove
`approveProposal`/`rejectProposal` from client-controlled state. It also
fabricated `Health: 98%` on failure and labelled it "Live from Spine". Removed;
replaced with same-origin BFF routes under the verified session.

The generic platform proxy no longer accepts caller-supplied identity headers and
has no fallback service token or default tenant.

`/api/spine/timeline` served a hardcoded fixture array with no Gateway call; it now
reads `/api/v1/spine/activities`. One fixture-serving route remains flagged:
`app/api/connectors/[provider]/[id]/route.ts`.

**Residual:** `apps/web/lib/integratewise/` is a second localStorage session layer
(token, tenant, JWT parsing, OAuth callback) plus a browser-direct
`IntegrateWiseClient`. Live via barrel export in six places including `/login`.
The Gateway rejects non-Clerk tokens, so **every call it makes already returns
401** — it is a broken parallel auth system, not a working one. Retiring it
replaces a user-facing sign-in flow and is not a cleanup.

## 7. Release state — BLOCKED

`gateway-prod` **does not exist** (`wrangler deployments list --name gateway-prod`
→ Cloudflare `10007`, re-confirmed at this commit against a 107-worker inventory).
**15 of 29** prod service bindings name workers that are not deployed.

All 15 now have clean, deployable configs — test and prod preflight at **zero
warnings across 15 services** — but nothing has been deployed. Config validity is
not deployment.

## 8. What this matrix does not establish

- That any component behaves correctly at runtime.
- That any provider action, receipt, or reconciliation has occurred.
- Which store owns which data class — [ADR 009](../adr/009-canonical-storage-authority.md) remains open.
- That the architecture authority is restored — `docs/architecture/INTEGRATEWISE_ARCHITECTURE.md`
  is still absent from the working tree, though recoverable from git history.

## 9. Ranked gaps

1. **Accelerators carry no domain meaning** (24/24 missing 8 of 12 dimensions). Without work types, context-assembly rules and capability mappings, the Projection Engine cannot compose work — which is the product.
2. **61% of connectors are read-only and receipts are absent.** The governed loop cannot close without writeback and reconciliation.
3. **The projection path applies no overlay.** "Self-organizing" currently means filtering, not composition.
4. **Connect-once is inert** until the provider account id is captured at bind time.
5. **Six signals silently do not compute** — stale cross-package path strings.
6. **Nothing is deployed to prod.**
