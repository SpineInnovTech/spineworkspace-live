# IntegrateWise Architecture Documentation

**Status:** Pointer index  
**Updated:** 2026-08-11

## Canonical authority

[`INTEGRATEWISE_ARCHITECTURE_v2.2.md`](INTEGRATEWISE_ARCHITECTURE_v2.2.md) is the single canonical architecture document.

If any older architecture lock, final/canonical file, visual artifact, code comment or generated mirror conflicts with v2.2, v2.2 wins.

## Normative focused contracts

1. [`ONE_AUTH_HOST_CONTROLLED_PROJECTIONS.md`](ONE_AUTH_HOST_CONTROLLED_PROJECTIONS.md) — host identity and connector authority.
2. [`SHARED_FRONTEND_SHELL_AND_DOMAIN_OWNERSHIP.md`](SHARED_FRONTEND_SHELL_AND_DOMAIN_OWNERSHIP.md) — every frontend shares Auth + Connectors + MCP + Platform; remaining domain/product UX can be independently owned.
3. [`LIFECYCLE_CONTINUITY_AND_PROJECTION_MAP.md`](LIFECYCLE_CONTINUITY_AND_PROJECTION_MAP.md) — phase/lifecycle/continuity-driven user flow and backend table → frontend projection mapping.
4. [`PRODUCT_PACKAGE_RUNTIME.md`](PRODUCT_PACKAGE_RUNTIME.md) — Product Package runtime contracts.
5. [`EXECUTION_MODE_TOOL_CAPABILITIES.md`](EXECUTION_MODE_TOOL_CAPABILITIES.md) — governed Tool Capability runtime.
6. [`PLATFORM_MANAGEMENT_CONSOLE.md`](PLATFORM_MANAGEMENT_CONSOLE.md) — operator/admin control surface.
7. [`../operations/GO_LIVE_SEQUENCE.md`](../operations/GO_LIVE_SEQUENCE.md) — environment promotion and evidence gates.

These contracts are normative for their bounded topics and subordinate to v2.2.

## Current architecture

```text
Host
  identity + connected apps + connector authority
→ One Auth
→ Product Package
  Discovery + Capabilities + Spine Cache + ADK + Orchestrator
  + Business Context + Loader + Normalizer + MCP Connector + Tool Capability
→ Shared Frontend Runtime
  Auth + Connectors + MCP + Platform
→ Frontend-owned domain/product projection
  lifecycle + phase + continuity + backend tables + RBAC
→ Tool Capability
→ Governance
→ Orchestrator/Hermes
→ provider/internal service
→ reconciliation
→ lifecycle transition
→ continuity update
→ Spine outcome
→ projection rehydrate
```

## Frontend rule

Every frontend shares the same four common platform capabilities:

```text
Auth + Connectors + MCP + Platform
```

The rest can be owned by that frontend: routes, navigation, domain UX, lifecycle views, page-specific workflows and local presentation state.

The shared rule is runtime/capability reuse, not identical navigation or a monolithic UI.

## Backend → frontend rule

Every frontend route/view must map to backend truth:

```text
canonical tables
+ relationships
+ lifecycle/status/phase
+ continuity
+ tenant/RBAC
+ connector/capability availability
→ Projection Engine
→ frontend surface
```

No frontend route is complete until its backend map identifies primary tables, supporting relationships, lifecycle/phase filters, continuity inputs, Tool Capabilities, write path and rehydration trigger.

## User/execution flow

```text
Resume
→ Orient
→ Decide
→ Govern
→ Execute
→ Reconcile
→ Transition
→ Continue
```

Execution is phase-aware. A connector capability is exposed only when it is also valid for the current business lifecycle phase and permitted by policy/RBAC.

## Truth rules

- Neon/Postgres is canonical governed business truth through approved writers/pipelines.
- Durable entity families live in semantic tenant-scoped backend tables.
- D1/KV stores bounded reconstructable operational/cache state.
- Memory and Continuity support reasoning/resumption; they do not silently replace canonical truth.
- Frontend destinations are projections, not truth-table names.
- Outcome reconciliation precedes canonical promotion and may drive validated lifecycle transition.

## Historical implementation references

Existing documents such as `SPINE_ENTITY_TABLE_SCHEMA.md`, `TENANT_LIFECYCLE_SCHEMA_REGISTER.md`, schema foundation documents, role/capability maps, platform API specs and marketplace/runtime contracts remain useful implementation references where they conform to v2.2.

Files in `source/`, archive/outbox/status areas, and explicitly superseded architecture versions are lineage/evidence, not current authority.

See [`../CANON.md`](../CANON.md) for the complete authority and disposition policy.
