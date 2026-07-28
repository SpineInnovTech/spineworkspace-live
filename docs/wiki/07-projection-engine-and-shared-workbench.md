# 07 — Projection Engine and SharedWorkbench

**Status:** Canonical; implementation evidence present

## Authority

The Projection Engine is the sole composer of `SharedWorkbench`. It computes the
authorised, role-specific view of Spine truth and supporting context. No frontend
or provider adapter independently computes KPI truth or assembles a competing
Workbench contract.

## Read path

```text
Workbench or authorised AI consumer
→ Gateway
→ Projection Engine / public Spine MCP
→ Neon truth + R2 evidence + permitted retrieval context
→ D1/KV bounded projection cache
→ SharedWorkbench or semantic tool result
```

## Projection inputs

- active verified user, account, and tenant;
- role, department, permissions, and policy;
- canonical entities and relationships;
- relevant timeline events, evidence, and documents;
- permitted memory and knowledge;
- signals and commitments;
- operational connector, schema, sync, and capability state;
- freshness, provenance, and degradation markers.

## Required output behavior

Every output carries:

- schema and projection version;
- tenant and permission scope;
- generated and source freshness times;
- provenance and evidence references;
- partial-evidence or degraded-state markers;
- capability availability and approval requirements;
- invalidation and correlation identifiers where applicable.

## Cache law

Projection caches improve latency but never become truth. A cache miss may return
an explicit partial-evidence state or trigger recompilation. It may not silently
substitute seeded or demo content for failed live tenant data.

## Invalidation

Projection invalidation follows:

- Pipeline promotion;
- connector or schema lifecycle changes;
- permission or membership changes;
- governance decisions;
- source outcomes and reconciliation;
- relevant memory promotion;
- configuration or role updates.

## Repository anchors

- `packages/projection-engine/`
- `services/gateway/src/projections.ts`
- `services/gateway/src/projection-facade-wiring.ts`
- `packages/contracts/`

Presence in these paths is **Implemented** evidence. Production acceptance still
requires tenant isolation, freshness, partial-evidence, and invalidation tests.

