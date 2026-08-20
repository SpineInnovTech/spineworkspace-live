# Adaptive Spine: The Durable Continuity Substrate

## Philosophy

The Adaptive Spine is the **durability substrate** underneath all projections in the Spine Workspace. It is the contract that preserves operational continuity across sessions, projects, team changes, and even system migrations.

The Spine is **not** a cache. It is the authoritative state plane. Physical residency never confers logical ownership (§29 Book of Record).

## Core Properties

### 1. Single Source of Truth

- The Spine is the canonical Spine; no UI surface owns its own database
- Every projection is a **projection over** the Spine, not a separate store
- Zero-trust: never trust, always derive (§24 Stop-Ship Rule #1)
- All surfaces derive their state from the Spine; none independently persist

### 2. Per-Tenant Isolation

| Property | Description |
|---|---|
| **D1 database** | Per-tenant operational Spine; Neon control-plane manages tenant |
| **Isolation** | Tenant A's data is logically separated from Tenant B's |
| **Never shared** | No cross-tenant data leakage (R-01 through R-30 gap register) |
| **Control plane** | Neon manages tenant provisioning; D1 holds operational state |

### 3. Migration-Ready

- R12 boundary rule: D1→Neon migration with `validateBoundaryGuard()`
- Canonical writer targets correct per §29 Book of Record
- Completeness and binding still proving (G-13 open)
- No surface owns its own DB — migration affects all projections uniformly

### 4. Continuity Across the Runtime Loop

The Spine preserves continuity through every phase of the runtime loop:

```text
LOAD → NORMALIZE → STORE → THINK → APPROVE → ACT → REPEAT
        ↑                 ↑
    Store in Spine    Approve Twin's Action
   Ask your Twin     Assign your Twin
```

- **STORE**: Operational truth, knowledge, memory, and signals all persist to Spine
- **THINK**: Twin reasons over the Active Context Bundle from Spine
- **ACT**: Governed action flows through; Spine state updates via reconciliation
- **REPEAT**: Projection refresh; Spine continuity maintained across cycles

### 4. Evidence vs Audit

- **Evidence creation**: Blocks during governance; async delivery via outbox (§31 R-04)
- **Audit delivery**: Decoupled from evidence; written to audit plane after the fact
- **Evidence ≠ audit**: Evidence blocks; audit delivers asynchronously

## Spine → Projection Flow

```text
Spine (D1 per-tenant)
    │
    ▼
Context Compiler (Active Context Bundle)
    │
    ├─ Operational truth
    │   │
    │   └─ Current state of all things
    │
    ├─ Knowledge
    │   │
    │   └─ Documents, evidence, chunks, provenance
    │
    ├─ Memory
    │   │
    │   └─ Reviewed continuity, decisions, commitments
    │
    ├─ Signals
    │   │
    │   └─ Real-time data from connected systems
    │
    └─ Evidence
        │
        └─ Audit trail, decision records, agent decisions
              │
              └─→ AuditEvent (platform event envelope)
                    │
                    └─→ AgentDecisionRecord
                          │
                          └─→ Projection Resolver (feeds identity × role × dept × industry × entity × intent × context)
```

## Key Files

- `packages/runtime/` — Cloudflare bindings, env, request/tenant context
- `packages/core/` — IDs, errors, result types, shared primitives
- `docs/internal/sql-migrations/d1/` — D1 migration SQL (0001_unified_schema.sql through 006_universal_ssot_v11_8.sql)
- `docs/internal/sql-migrations/flow-a/` — Flow A spine integration SQL
- `CANONICAL_SPINE_SCHEMA.sql` — Canonical spine schema (108K, docs/architecture/)
- `TENANT_D1_OPERATIONAL_SCHEMA.sql` — Per-tenant D1 operational schema (docs/architecture/)
- `CONTROL_PLANE_SCHEMA_AMENDMENTS.sql` — Control plane amendments (docs/architecture/)
- `scripts/release/validate-platform-deployment.sh` — Validates D1/Neon boundary
- `spine-schema-canonical.md` — Book of Record v1.0 (now superseded by Manual v1.1)
- `IntegrateWise_Canonical_Product_and_Platform_Spec_v1.0_CLEAN.md` — v1.0 spec (superseded)
- `Spine Workspace — Canonical Product & Runtime Manual.md` — **Manual v1.1** (single authoritative doc)
- `scripts/release/deploy-platform.sh` — Deployment with Spine continuity checks