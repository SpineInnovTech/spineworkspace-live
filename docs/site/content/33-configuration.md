# Configuration Manager: Active Context Bundle & Projection Resolution

## Overview

The Configuration Manager operates at layer 8 of the 18-layer chain. Its two core functions are:

1. **Active Context Bundle materialization** — Assembling the operational truth from all available sources
2. **Projection resolution** — Compiling the right workspace projection for the current user/context

## Active Context Bundle

The Active Context Bundle is the single convergence point where all operational truth comes together (§24 Canonical Canon). It is materialized at layer 8 and feeds:

- Projection Resolver (layer 9)
- Twin Context Assembly (within Twin)
- Governance evaluation (layer 11)
- All downstream projections and projections

### Composition of the Active Context Bundle

| Component | Source | Description |
|---|---|---|
| **Operational Truth** | D1 per-tenant Spine (layer 4) | Current state of all things; canonical IDs; tenant-bound |
| **Knowledge** | Documents, evidence, chunks, provenance (layer 5) | Documents with provenance; SQL in `docs/internal/sql-migrations/`; memory_knowledge.sql, memory_evidence.sql |
| **Memory** | Reviewed continuity, decisions, commitments (layer 6) | Reviewed continuity SQL: memory_*.sql; promotion gate after execution |
| **Signals** | Real-time data from connected systems (layer 7) | Signal model SQL; signal engine rules; adaptive spine 12 domains; real-time signals from connectors |
| **Evidence** | Audit trail, decision records, agent decisions | Evidence chain; audit events; AgentDecisionRecord; R-04: evidence creation blocks but audit delivery async via outbox |

### Active Context Bundle → Downstream Flow

```text
Active Context Bundle
    │
    ▼
├─→ Projection Resolver (layer 9)
│   │   identity × role × dept × industry × entity × intent × context
│   │
│─→ Twin Context Assembly
│   │   Context Retrieval + Memory + Reasoning + Research + Explanation + Preparation + Proposal + Coordination + Monitoring
│   │
│─→ Governance Evaluation (layer 11)
│   │   Policy compliance, risk threshold, tenant isolation, credential scope
│   │
│─→ Capability Resolution (layer 10)
│    │   Map intent → capability → entitlement check
│    │
│─→ Projection Refresh (layer 16)
     │   Recompile workspace view
```

### Materialization Policy

- **Frequency**: On every LOAD cycle; on-demand when signals change; forced refresh after any ACT phase completion
- **Freshness**: `CURRENT/STALE/FAILED` invalidation keys (projection contract §32.4)
- **Stale detection**: If no signal update within configured TTL → marked STALE → re-materialize
- **Failure handling**: If materialization fails → marked FAILED → fallback to last known GOOD bundle; alert via observability

## Projection Resolution

The Projection Resolver (layer 9) takes the Active Context Bundle and resolves the workspace projection based on:

| Resolution Factor | Description |
|---|---|
| **Identity** | Who the user is (authenticated via One Auth) |
| **Role** | Function: sales, engineering, support, finance, hr, legal, product, operations, marketing, customer-success, technical-account-success, founder-ops |
| **Department** | Team division within the role |
| **Industry** | Vertical: technology, finance, healthcare, education, government, retail, manufacturing, media, telecommunications, energy |
| **Entity** | The customer/company being worked with |
| **Intent** | What the user is trying to accomplish |
| **Active Context** | Current state of knowledge, signals, evidence |
| **Permissions** | What the user is allowed to do (governance gate) |
| **Entitlements** | What the user/tenant has paid for / licensed |
| **Signals** | Real-time data from connected systems |
| **Capabilities** | Available tools/integrations |
| **Policy** | Governance rules that filter and shape output |

### Projection Resolution Output

A compiled workspace projection includes:

- **Navigation**: Menus, sections, accessible features
- **Views**: Page layouts, canvas configurations
- **Entities**: Relevant data entities for the current context
- **Signals**: Real-time metrics and status indicators
- **Capabilities**: Available actions/tools the user can invoke
- **Twin context**: Pre-assembled context for the Twin to reason over
- **Governance state**: `allowed | approval_required | blocked` banner

### Projection Invalidatation

Invalidation keys ensure projections stay fresh:

| Key | Meaning | Action |
|---|---|---|
| `CURRENT` | Projection is up-to-date | No action needed |
| `STALE` | Projection outdated (signal TTl exceeded) | Re-materialize Active Context Bundle; re-resolve projection |
| `FAILED` | Materialization failed | Fallback to last known good; alert observability; manual re-trigger |

Invalidation is triggered by:
- Signal updates (new data from connectors)
- Tenant config changes
- Governance state changes
- Memory promotions (lessons → Spine)
- Explicit refresh commands

## Configuration Manager → Projection Engine Flow

```text
Configuration Manager (layer 8)
    │
    ▼
Active Context Bundle (materialized from 5 sources)
    │
    ├─► Projection Resolver (layer 9)
    │    │
    │    └─► Compiled workspace projection
    │         │
    │         ├─ Navigation
    │         ├─ Views
    │         ├─ Entities
    │         ├─ Signals
    │         ├─ Capabilities
    │         └─ Governance state
    │
    └─► Twin Context Assembly
         │
         └─→ Pre-assembled context for Twin reasoning
```

## Key Files

- `packages/context/` — Active Context Bundle compiler/runtime
- `packages/context/src/` — Context compilation, hydration, policy, materialization/cache
- `packages/projection-engine/` — Manifest resolution and compiled workspace projections
- `canonical_runtime_chain.yaml` — Projection resolver at layer 9
- `flow_contracts.yaml` — Hydration/Sync flow
- `R-01 through R-30 gap register` — Context compiler gaps
- `G-12 through G-30 gap register` — Documentation gaps (includes mkdocs site content)
- `scripts/release/validate-platform-deployment.sh` — Validates configuration deployment
- `packages/runtime/` — Request/tenant context binding
- `packages/core/` — IDs, errors, result types shared across packages
- `services/pipeline/src/canonical/canonical-writer.ts` — CanonicalSpineWriter; D1 target per §29