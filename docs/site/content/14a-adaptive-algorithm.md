# 14A Adaptive Spine Expansion Algorithm — Public Summary

**Canonical:** `docs/architecture/14A_ADAPTIVE_SPINE_EXPANSION_ALGORITHM.md` v1.1.0 (2026-07-26)  
**Package:** `@integratewise/adaptive-spine` (`packages/adaptive-spine/src/adapt.ts`)

## Invariant

> Adaptation expands semantic availability, source coverage, intelligence and projection. It does not fork the Core Spine or perform ad hoc physical schema mutation during connector installation.

Connector install only binds a provider to already-governed canonical contracts. Reusable domain extensions arrive via versioned platform migrations.

## Formula

```text
EFFECTIVE ADAPTIVE SPINE =
  STABLE CORE SPINE + DEPARTMENT/DOMAIN OVERLAY + INDUSTRY OVERLAY + ROLE OVERLAY
  + CONNECTOR CATEGORY COVERAGE + DISCOVERED SOURCE MAPPINGS
  + DATA AVAILABILITY AND FRESHNESS + ACTIVE CONTEXT + TENANT OVERRIDES
  + USER PREFERENCES + POLICY AND AUTHORITY FILTERS
PROJECTED USER WORKBENCH = COMPILE(EFFECTIVE ADAPTIVE SPINE)
```

## 18 Stages (Stage 0–17)

| Stage | Name | Package |
|---|---|---|
| 0 | Detect & Scope Change | `adaptive-spine/adapt.ts:scopeAffected()` |
| 1 | Bind Identity/Tenant/Workspace/Authority | `tenancy`, `auth`, `rbac` |
| 2 | Classify Connector Category | `connectors`, `connector-contracts` |
| 3 | Discover Provider Schema/Events/Tools | `host-platform-connector`, `adapters` |
| 4 | Resolve Extension Bundles | `spine-schema`, `spine-entities`, `workbench-config` |
| 5 | Register Mappings & Source Bindings | `spine-schema-generator`, `normalizer` |
| 6 | Validate Flow D Bindings | `adapters`, `tenancy` |
| 7 | Activate Flow A/B/C Routes | `loader`, `omni-router`, `kernel` |
| 8 | Hydrate via Loader Runtime | `loader` (`Gateway→TenantGate→Loader→FlowRouter→Normalizer→Spine Writer`) |
| 9 | Calculate Availability Graph | `adaptive-spine/availability-graph.ts` — `unavailable→discoverable→mapped→hydrating→active→stale→degraded→superseded` |
| 10 | Activate Signals/Metrics/Scores | `analytics`, `workbenches/*/kpis.ts` |
| 11 | Register & Resolve Capabilities | `capability`, `core/governance-engine` |
| 12 | Invalidate Hot State | `adapters/redis.ts`, `adk/spine-cache.ts` |
| 13 | Refresh Retrieval Indexes | `adk`, `hermes-spine-memory` |
| 14 | Compile Projection | `projection-engine` (order: global→dept→industry→role→availability→tenant→user→context→governance) |
| 15 | Rehydrate ActiveContext & Twin | `context` (`rehydrateActiveContext()`), `context-contracts` |
| 16 | Rehydrate Workbench Incrementally | `workbenches`, `domain-shells`, `one-access-ui` |
| 17 | Contract/Degrade/Reconcile | `orchestrator`, `gateway-sdk` |

See canonical doc for eligibility rules, multi-connector collision, deterministic pseudocode, and 4 worked examples (SaaS Sales CRM, +Telemetry, Healthcare CS, Degraded CRM).

## Usage

```ts
import { adapt } from '@integratewise/adaptive-spine';
await adapt(change, {
  oneAuth, classify, integrationManager, extensionRegistry,
  mappingRegistry, bindingValidator, flowRouter, loaderRuntime,
  intelligenceRegistry, capabilityFabric, cache, retrievalIndex,
  projectionEngine, continuityContext, workbench,
  availability, freshnessPolicy
});
```
