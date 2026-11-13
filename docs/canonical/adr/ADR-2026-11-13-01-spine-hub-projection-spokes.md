# ADR-2026-11-13-01 — Spine is the hub, projections are the spokes

**Status:** ACCEPTED
**Date:** 2026-11-13
**Decider:** Founder
**Extends:** ADR-2026-09-04-12 (Projection Engine is the sole composer), ADR-2026-09-04-10 (Capability, Governance, and Hermes stay separated), ADR-2026-10-08-04 (an outbox is delivery, not a second source of truth)
**Phrase:** Spine is the hub, projections are the spokes, events propagate verified change, and commands govern consequential work.

## Context

A hub-and-spoke workbench can be drawn in three ways that break the authority model. One drawing puts Gateway inside the hub. One lets the browser choose which views refresh. One turns every interaction, including approval, into a loose event. None of those drawings is the product.

Spine Fabric is shared business state and relationships. It is not a message bus between tools. Gateway is the access and routing boundary. Governance is its own authority for policy and consequences. Hermes executes an approved plan. The Projection Engine is the only composer of a workbench view.

## Decision

### Hub

The hub is the Spine Fabric. Gateway is not part of the hub. A stream that passes through Gateway is transport. It does not decide business state, policy, or which projection changed.

### Read path

The Workbench does not read raw Spine tables, and it does not compose business truth by calling a provider API.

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

The Projection Engine may read canonical Spine state while it materializes a projection. That read is not a Workbench query, and the materialized projection is not an independent source of truth.

### Hybrid interaction

Direct request/response covers what must be answered now:

```text
immediate read
capability resolution
policy check
approval
command preparation
```

Event-driven propagation covers what follows a verified change:

```text
ingestion
projection invalidation and rebuild
signals
continuity updates
audit and evidence
reconciliation
live UI refresh
```

Everything is not an event. Full event sourcing is not required. Canonical state, a durable outbox, and audit/evidence are enough.

### Commands until verified

A consequential action stays a command until readback and reconciliation verify it.

```text
Human / Twin intent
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
→ Outbox event
→ Projection refresh
```

Approvals are transactional commands. They are not loose queue messages. Provider acknowledgement is not completion.

Events describe that lifecycle. They do not execute it.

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

`projection.updated` is the live UI refresh. The Projection Engine names the affected projections in that event. React applies the named refresh. React does not decide which views are affected. A missing projection id does not become a default fan-out.

### Workbench shape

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

Domain projections are the spokes. Work, KPI, signal, and capability are not authorities over one another, and a spoke never becomes the authority for another spoke.

## Laws

1. Spokes never become authorities over each other.
2. The Workbench never composes business truth by calling SaaS APIs directly.
3. Provider events are observations until promoted into Spine.
4. Canonical Spine changes emit semantic events.
5. The Projection Engine, not React, decides which views are affected.
6. Approvals are transactional commands, not loose queue messages.
7. Provider acknowledgement is not completion.
8. No consequential execution exists without Spine context.
9. No projection is an independent source of truth.
10. Normal canonical state, a durable outbox, and audit/evidence are enough. Full event sourcing is not required.

## Consequences

- Connecting to the workbench event stream is not a Spine change. The stream must not invent an invalidation or a list of spokes.
- A provider payload, a demo row, and `provider.acknowledged` do not refresh a projection.
- The execution gate `spine_anchor_required` remains: no consequential execution without Spine context.
- Signup still loads the creamy slice immediately and stamps a full sync 12 hours later. That schedule is hydration, not a second hub.
- This ADR does not claim a live outbox consumer for every domain projection. The goal-remeasurement outbox is one existing durable outbox. A general projection-dependency consumer is not certified here.

## Alternatives considered

- Spine plus Gateway as a joint hub — rejected. Gateway routes. It does not own business state.
- React chooses work, KPI, signal, and capability spokes — rejected. Those are not projection spokes, and the client is not the dependency graph.
- Every step, including approval, is an event — rejected. Commands govern consequential work. Events propagate verified change.
