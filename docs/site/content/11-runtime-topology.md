# Runtime Topology: The 18-Layer Chain

## Overview

The Spine Workspace execution flows through 18 layers, from external ecosystem to rehydrated workbench. Each layer depends on the one below it, and the Adaptive Spine (layer 18) provides durable continuity underneath all layers.

## Layer-by-Layer

### Layers 1-3: External Ecosystem → Normalization

| Layer | Component | Responsibility |
|---|---|---|
| 1 | **External Ecosystem** | APIs, SaaS platforms, connector definitions (65+ connectors); external data sources |
| 2 | **Connector / OAuth** | Provider registry, OAuth 2.0 flow, credential-bound provider adapters; consented connection binding |
| 3 | **Normalization** | Provider → canonical Spine transformation; Flow A→spine_entities Neon, Flow B→KNOWLEDGE_QUEUE, Flow C→_graph+_lineage via canonical IDs; R12 boundary rule enforcement |

### Layers 4-6: Spine Store → Memory

| Layer | Component | Responsibility |
|---|---|---|
| 4 | **Spine Store** | Per-tenant D1 operational Spine; Neon control-plane manages tenant; D1 is not disposable cache — authoritative state plane per §29 |
| 5 | **Knowledge** | Documents, evidence, chunks, provenance, retrieval; SQL migrations in `docs/internal/sql-migrations/`; memory_knowledge.sql, memory_evidence.sql |
| 6 | **Memory** | Reviewed continuity, decisions, commitments, durable memory; SQL migrations: memory_*.sql; promotion gate after execution |

### Layers 7-8: Signals → Context

| Layer | Component | Responsibility |
|---|---|---|
| 7 | **Signals** | Real-time data from connected systems; signal model SQL; signal engine rules; adaptive spine 12 domains |
| 8 | **Context Compiler** | Active Context Bundle materialization; operational truth + knowledge + memory + signals + evidence; policy, materialization, cache |

### Layers 9-10: Resolution

| Layer | Component | Responsibility |
|---|---|---|
| 9 | **Projection Resolver** | Identity × role × department × industry × entity × intent × active context × permissions × entitlements × signals × capabilities × policy; manifest resolution and compiled workspace projections |
| 10 | **Capability Resolution** | Capability registry/resolution/invocation contracts; what may be done vs governance (whether it may be done); customer-zero test suite: 6-test vertical slice |

### Layers 11-12: Governance → Execution

| Layer | Component | Responsibility |
|---|---|---|
| 11 | **Governance** | Hard gate: `allowed | approval_required | blocked`; policy compliance, risk threshold, tenant isolation boundaries, credential scope, data residency requirements, approval chain requirements |
| 12 | **Hermes** | Execution engine; `RuntimeResult<T>`; SourceProvenance encoded; two-gate execution (pre-authorized `allowed` vs human `approval_required`); RuntimeResult with provenance encoding |

### Layers 13-14: Provider → Reconcile

| Layer | Component | Responsibility |
|---|---|---|
| 13 | **Provider** | Actual external API call; connector adapters; provider-management-mcp; normalizer |
| 14 | **Reconciliation** | Verify provider state; reconcile outcomes; source provenance; evidence chain; R-01 through R-30 gap register |

### Layers 15-18: Refresh → Continuity

| Layer | Component | Responsibility |
|---|---|---|
| 15 | **Promotion** | Lessons → memory; evidence → Spine; durable continuity update; G-13 on D1→Neon migration completeness |
| 16 | **Projection Refresh** | Recompile workspace view; invalidation keys: `CURRENT/STALE/FAILED`; projection contract (ProjectionService → ProjectionEngine → SharedWorkbench) |
| 17 | **Workbench Render** | Present compiled projection to user; 12 workbenches × 21 subdomains; views, canvases, entities, signals, context-policy, capabilities, skills, agents, workflows, twin-policy, components |
| 18 | **Adaptive Spine** | Durable continuity underneath all layers; per-tenant D1; never confers logical ownership; physical residency never confers logical ownership (§29) |

## Flow Interactions

### Flow A: Normalization → Spine Entities
- Provider data → normalized → spine_entities in D1
- Canonical IDs propagate through all lower layers

### Flow B: Normalization → Knowledge Queue
- Provider data → KNOWLEDGE_QUEUE
- Ingestion → normalization → Pipeline → Spine → Workbench projection

### Flow C: Normalization → Graph + Lineage
- Provider data → _graph + _lineage via canonical IDs
- Full evidence chain tracking

### Flow D: Work → Reconciliation → Promotion
- Core loop execution → outcome reconciliation → lessons promote to memory
- Projection refreshes for next cycle

## Key Files

- `canonical_runtime_chain.yaml` — 18-layer chain definition (layers 1–18)
- `flow_contracts.yaml` — 9 named flows (Activation, Hydration/Sync, Work, Cognitive Proposal, Approval, Execution, Reconciliation, Memory Promotion, Projector Refresh)
- `scripts/release/validate-platform-deployment.sh` — Platform Lock v1.0 validation
- `scripts/release/deploy-platform.sh` — Canonical core release deployer
- `packages/runtime/` — Cloudflare bindings, env, request/tenant context
- `packages/core/` — IDs, errors, result types, shared primitives
- `docs/internal/sql-migrations/` — Comprehensive SQL migration files (flow-a, d1, governance, etc.)