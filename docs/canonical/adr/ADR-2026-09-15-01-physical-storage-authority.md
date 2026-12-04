# ADR-2026-09-15-01 — Physical storage authority is an implementation/deployment ADR, not product semantics

**Status:** ACCEPTED — 2026-09-15
**Authority:** [Founder Canon 2026-08-31](../FOUNDER-CANON-2026-08-31.md) §5.3 ("Logical truth before physical storage"), §17 (state-plane separation)
**Related:** [ADR-2026-09-08-02](./ADR-2026-09-08-02-ai-continuity-grounding-and-store.md), [ADR-2026-08-31-02](./ADR-2026-08-31-02-three-continuity-scopes.md), [ADR-2026-09-06-03](./ADR-2026-09-06-03-spine-is-the-context-authority.md), [ADR-2026-10-07-01](./ADR-2026-10-07-01-three-adapter-planes-and-store-contracts.md) (three planes; store contracts — separate from tenant CRM choice)
**Gap addressed:** P0 — the repository lacked a versioned record-to-store map. This ADR records current placement and the invariants any future placement must preserve.

## Context

The repository historically oscillated between two contradictory framings:

- "Neon Postgres is the canonical Spine — the real database" (earlier AGENTS.md language)
- "D1 is categorically the operational Spine substrate; Neon must not serve normal projections" (derived from the 1 August freeze's V0 deployment shape)

The Founder Canon resolves the conflict (§5.3, line 394):

> **The Business Context Spine is the canonical logical authority. Physical storage authority is an implementation/deployment ADR and must not redefine product semantics.**

This ADR is that implementation/deployment ADR for the current deployment shape. It documents _where each logical plane is stored today_, what invariants bind regardless of substrate, and what remains an open placement decision.

## Decision

### 1. The Spine is a logical contract, not a database

No single store is "the Spine." The Business Context Spine is the canonical **logical** authority for organizational truth, continuity, provenance, and reconciliation state. Its contract is defined in `packages/spine-schema` and `00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md`. Any code path that reads or writes business-context records must satisfy the logical contract — tenancy, provenance, source authority, lifecycle, evidence linkage, reconciliation state — regardless of which engine hosts the rows.

### 2. Current record-to-store map (evidence-based, 2026-09-15)

| Logical plane (Canon §17)                              | Current physical substrate                                                                                                                                                                            | Evidence                                                                                                                                                                                  |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Business Context Spine** (relational, dept tables)   | Neon Postgres `spine.*`, `sales.*`, `cs.*`, `support.*`, `marketing.*`, `product.*`, `finance.*`, `legal.*`, `hr.*`, `revops.*`, `industry_*.*`                                                       | `sql-migrations/055_adaptive_spine_12x11_full.sql`; `services/spine/src/neon-workbench.ts` (20+ queries incl. `spine.current_entities`, `spine.activities`, `product.workbench_overview`) |
| **Business Context Spine** (edge entity store)         | D1 `spine_entities`, `spine_relationships`, `spine_timeline`, `spine_entity_resolution`, `spine_tenant_config`, `spine_root_concepts`                                                                 | `sql-migrations/080_canonical_spine_entities.sql`; `services/mcp-connector/src/handlers/spine-tools.ts`                                                                                   |
| **Business Context Memory** (promoted org memory)      | D1 `org_memory`                                                                                                                                                                                       | `services/pipeline/migrations/0004b_org_memory_table.sql`, `0014_org_memory_continuity_contract.sql`                                                                                      |
| **Memory promotion governance**                        | Neon `spine.memory_items`, `spine.memory_candidates`, `spine.memory_promotions`, `spine.continuity_runs`, `spine.continuity_checkpoints`, `spine.continuity_episodes`, `spine.reconciliation_records` | `sql-migrations/084_spine_memory_continuity_reconciliation.sql`                                                                                                                           |
| **Personal Contextual Memory**                         | D1 `personal_memory`                                                                                                                                                                                  | `services/intelligence/migrations/d1_memory.sql`                                                                                                                                          |
| **AI Continuity Memory**                               | D1 `conversational_memory`, `agent_memory` (intelligence); `services/continuity` binds D1 `env.DB`                                                                                                    | `services/intelligence/migrations/d1_memory.sql`; `services/continuity/src/continuity-assembler.ts`                                                                                       |
| **AI Continuity (alternate substrate)**                | `packages/hermes-spine-memory` CouchDB substrate — **zero consumers** (see ADR-2026-09-08-02)                                                                                                         | package exists, unused                                                                                                                                                                    |
| **Knowledge / Blobs / evidence artifacts**             | R2 via Store service (`kb.*` handlers → `uploadFileToStore`)                                                                                                                                          | `services/mcp-connector/src/handlers/tools.ts`                                                                                                                                            |
| **Audit / Fortress decision trace**                    | `FORTRESS_DATABASE_URL` (Supabase/Neon-family Postgres)                                                                                                                                               | `services/intelligence/src/*`, `services/tenants/src/*`                                                                                                                                   |
| **Control plane** (capability registry, tenants)       | Neon `platform.semantic_capabilities`, `platform.tool_capabilities`, `platform.capability_routes`; `spine.connection_binding`                                                                         | `sql-migrations/095_platform_capability_registry.sql`; `services/integration-management-mcp/src/capability-registry-store.ts`                                                             |
| **Sync state** (connections, proposals, installations) | D1 `tenant_connections`, `sync-jobs`, `webhooks`, `proposals`, `marketplace_installations`                                                                                                            | `services/spine/src/schema.sql.ts`; `services/connector`; `services/marketplace-installation`                                                                                             |
| **Connector catalog**                                  | D1 `connectors`, `capabilities`, `schemas`                                                                                                                                                            | `services/spine/src/schema.sql.ts`                                                                                                                                                        |
| **Cache / lookup**                                     | KV namespaces (`MCP_IDEMPOTENCY`, etc.)                                                                                                                                                               | service bindings                                                                                                                                                                          |
| **Ephemeral runtime / live coordination**              | Durable Objects (Hermes orchestration), Queues/outbox                                                                                                                                                 | `services/hermes`, service bindings                                                                                                                                                       |

### 3. Invariants that bind every placement

Physical substrate may change via a new ADR, but these product semantics may not:

1. **Tenant scoping** — every record carries `tenant_id` (or equivalent tenant binding); every read and mutation enforces it. Cross-tenant leakage is a stop-ship violation (Canon §26).
2. **Provenance and source authority** — records carry `source_system`/`source_record_id`/provenance; source systems remain authoritative for their own domain records (ADR-2026-09-04-06). Connector-derived data may not silently overwrite source-authoritative truth.
3. **Memory-scope separation** — Business Context Memory, Personal Contextual Memory, and AI Continuity Memory remain logically separate even when co-located physically. Personal memory is private by default; AI continuity is not organizational truth; both require an explicit governed promotion path into organizational memory (ADR-2026-08-31-02/-03).
4. **Verified closure** — a provider `200 OK` or tool success flag is an _outcome event_, not a verified outcome. Completion requires re-ingestion → verification → reconciliation → governed canonical commit (Canon §21).
5. **Projection boundary** — Workbench surfaces receive projections, never raw persistence models, credentials, provider access, or direct MCP execution authority.
6. **Cache disposability** — Spine Cache can always be rebuilt from canonical state; cache never becomes truth (Canon §17).
7. **Connection non-ownership** — SpineWorkspace does not own external accounts, credentials, provider connections, or source records. It stores governed _references_ to permitted ecosystem access: provider key, authorization state, health, scope, and evidence — never credentials or reusable handles. Discovery results are context hints, not execution authority; capability resolution re-checks authorization, health, binding, policy, and approval at use time. Discovery is automatic; access is never assumed; action is never automatic.
8. **Business Context + KPIs are the core Spine** — the dependency rule is:
   - Business Context is the core Spine.
   - KPIs are first-class Business Context: they define how objectives connect to operational reality.
   - Signals are emitted only from evaluated KPI/context conditions with evidence, freshness, coverage, and confidence.
   - Work is the accountable response to a signal.
   - Capabilities are discovered and resolved only to support the Work.
   - Discovery does not decide what matters. Business Context and KPIs decide what information is needed; discovery determines which permitted sources can supply it.
   - No source coverage, KPI score, signal, AI inference, or provider acknowledgement becomes trusted business truth without the required evidence, authorization, governance, and verification.

   Coverage (a permitted source exists) is reported separately from quality (the data is current and usable) — a domain technically covered but stale is stale, never silently current. Declarative KPI requirements (`@spineworkspace/spine-schema` `kpi-requirements.ts`) name required domains, inputs, freshness policy, and signal policy per KPI; evaluation on unmet coverage reports `unmet` and low confidence rather than fabricating a score.

### 4. Explicitly open placement questions

- **AI Continuity Memory substrate** — ADR-2026-09-08-02 decided the _grounding contract_; the durable store remains undecided between D1 (`agent_memory`/`conversational_memory`, live) and `packages/hermes-spine-memory` (CouchDB substrate, zero consumers). A future ADR must consolidate on one durable home per the grounding contract.
- **Neon vs D1 split for operational reads** — `neon-workbench.ts` serving Workbench projections from Neon is a _current_ placement, not a contract breach, but it must satisfy invariant 5 (projection boundary) and invariant 1 (tenant scoping) and is expected to be revisited as tenant-bound D1 runtimes mature. It must not ossify into a hidden second authority.
- **Dual `proposals` write shapes** — `services/mcp-connector` inserts into `proposals` with two different column sets (`proposeMemory` vs `upsertOrg`/`writePersonal`). One promotion contract should govern; flagged for the promotion-queue owner.

## Consequences

- Audit language like "Neon is the real Spine" or "all operational reads must use D1" is retired. Correct language: _"the Spine contract is the authority; physical placement is this ADR."_
- `neon-workbench.ts`, loader Neon writes, and intelligence-policy Neon reads are reclassified from "violations" to "placement under ADR review" — each must demonstrate tenant scoping, provenance, and projection discipline rather than be assumed wrong.
- The missing piece this ADR exposes: there is no runtime enforcement that Neon reads are tenant-scoped and projection-shaped, and no declared authoritative home for AI Continuity. The architecture contract tests (`scripts/validate/check-architecture-boundaries.mjs` R19+) are extended to enforce the invariants in §3 that are mechanically checkable.
- Any future migration of a plane's substrate requires an ADR revising §2 and a demonstration that §3 invariants still hold.
