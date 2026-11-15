# ADR-2026-11-13-01 — Spine is the hub, projections are the spokes

**Status:** ACCEPTED — 2026-11-13 (founder Workbench authority freeze)

**Related:**

- [ADR-2026-11-13-02](./ADR-2026-11-13-02-learning-fabric.md) — adaptive models rank usefulness; they do not become the hub
- [ADR-2026-10-07-02](./ADR-2026-10-07-02-workbench-route-assembly.md) — one assembled projection per route
- [ADR-2026-10-07-01](./ADR-2026-10-07-01-three-adapter-planes-and-store-contracts.md) — store contracts; projections are not a second source of truth
- [ADR-2026-10-03-01](./ADR-2026-10-03-01-workbench-cloudflare-workers-edge-bff.md) — Workbench Edge BFF
- `packages/projection-engine/src/projection-invalidation.ts` — dependency match and `affectedProjectionIds`
- `services/spine/src/canonical-write-boundary.ts` — canonical promotion and invalidation

---

## Context

A Workbench route already receives one assembled projection. That rule does not, by itself, say who is the authority, which interactions are commands, and which are events.

A model that treats "Spine + Gateway" as the hub, lets the Workbench read raw Spine tables, or turns every sync completion into a projection commit, does not match the SpineWorkspace authority model.

## Decision

> Spine is the hub, projections are the spokes, events propagate verified change, and commands govern consequential work.

### Authorities

- The hub is the Spine Fabric: canonical business state and relationships.
- Gateway is only the access and routing boundary.
- Governance remains its own authority for policy and consequences.
- A projection is a spoke. Spokes never become authorities over each other.
- No projection is an independent source of truth.

### Read path

```text
Sources
→ Loader / Normalizer
→ Pipeline
→ Spine Fabric
→ Canonical Outbox
→ Projection Engine
→ Materialized Projection Store
→ Projection Service
→ Workbench
```

The Workbench does not read raw Spine tables. It does not compose business truth by calling SaaS APIs. The Projection Engine, not React, decides which views a canonical change affects. The dependency graph is `projectionAffectedBy` in the Projection Engine. Its outcome is `affectedProjectionIds`.

```text
                         SPINE FABRIC
                              │
                    canonical business state
                              │
                         Outbox Events
                              │
                    Projection Dependency Graph
                              │
                  ┌───────────┼───────────┐
                  │           │           │
             Account CS     Finance    Engineering
             Projection    Projection   Projection
                  │           │           │
                  └───────────┼───────────┘
                              │
                       Projection Store
                              │
                       Projection Service
                              │
                           apps/web
                              │
                 Human / Twin Workbench
```

A materialized snapshot is cache. Canonical state plus a durable outbox plus audit and evidence is enough. This is not full event sourcing.

When a snapshot is absent, the Projection Engine may read canonical state through its store port to compose the next snapshot. That read stays inside the engine. The Workbench still receives the projection from the Projection Service.

### Hybrid interaction

Direct request/response:

```text
reads needed immediately
→ capability resolution
→ policy checks
→ approvals
→ command preparation
```

Event-driven:

```text
ingestion
→ projection invalidation/rebuild
→ signals
→ continuity updates
→ audit/evidence
→ reconciliation
→ live UI refresh
```

Approvals are transactional commands, not loose queue messages.

### Commands until verified

```text
Human/Twin intent
→ Spine context
→ Capability
→ Governance
→ Approval
→ ExecutionPlan
→ Hermes
→ Provider
→ Readback
→ Reconciliation
→ Pipeline
→ Spine
```

No consequential execution exists without Spine context. Provider acknowledgement is not completion.

The Workbench write path is:

```text
Workbench
→ Spine Context
→ Capability
→ Governance
→ Approval
→ Hermes
→ Source
→ Readback
→ Reconciliation
→ Pipeline
→ Spine
→ Event
→ Projection refresh
```

Events describe that lifecycle. They do not replace the command:

```text
action.proposed
action.approved
execution.dispatched
provider.acknowledged
execution.reconciling
execution.reconciled
spine.promoted
projection.updated
```

Provider events are observations until promoted into Spine. Canonical Spine changes emit semantic events. `projection.updated` carries the projection ids the engine named, and no entity rows. A connector sync completion does not emit it. The access stream may forward the notice. It does not author one, and it does not rehydrate every view on connect.

The frozen Spine timeline (`TimelineEventType` in `packages/types/src/spine-fabric.ts`) stays the record of canonical mutations. The lifecycle names above are the propagation vocabulary around a command and a projection refresh.

### Laws

- Spokes never become authorities over each other.
- Workbench never composes business truth by calling SaaS APIs directly.
- Provider events are observations until promoted into Spine.
- Canonical Spine changes emit semantic events.
- Projection Engine—not React—decides which views are affected.
- Approvals are transactional commands, not loose queue messages.
- Provider acknowledgement is not completion.
- No consequential execution exists without Spine context.
- No projection is an independent source of truth.
- No need for full event sourcing; normal canonical state + durable outbox + audit/evidence is enough.

## Consequences

- `packages/types/src/workbench-projection.ts` is the executable form of this decision: paths, event names, and the rule that a view re-reads only when `projection.updated` names it.
- Signup still schedules a creamy extract immediately and a full sync 12 hours later. That schedule is ingestion. It becomes a projection only after Pipeline promotes it into Spine and the engine names the affected spokes.
- Gateway SSE on `/api/v1/workbench/events/stream` stays an access transport: a connected frame and a ping. It does not poll Spine tables and it does not invent a rehydrate.
- This ADR does not deploy a Worker, apply a migration, or add a second product runtime.

## Not proven

- A live browser session receiving `projection.updated` after a canonical promotion.
- A materialized projection store populated from the canonical outbox for every domain spoke.
