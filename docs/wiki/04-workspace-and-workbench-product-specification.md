# 04 — Workspace and Workbench Product Specification

**Status:** Canonical

## One surface

The Workbench is the daily, role-specific projection of work and context. There
are no user-facing architecture layers. Labels such as L1, L2, L4, and L7 are
internal engineering shorthand only and must not appear in navigation,
marketplace flows, help content, or marketing.

## Stable shell

The shell contains:

- role-relevant operational modules;
- shared platform modules;
- active-entity and work context;
- search and navigation;
- alerts and governed signals;
- approval entry points;
- contextual Four Button actions;
- explicit loading, empty, stale, partial-evidence, error, and degraded states.

## Shared platform modules

| Module                | Purpose                                             |
| --------------------- | --------------------------------------------------- |
| Integration Manager   | Connectors, sync, webhooks, schemas, binding health |
| Configuration Manager | Tenant schema, depth matrix, policies               |
| Activation Hub        | Onboarding completion and intelligence activation   |
| Network Graphs        | Spine entity and relationship graph                 |
| Governance            | Approvals, policy gates, audit                      |
| Continuity            | Bounded memory and context                          |

Twin is not a sidebar destination. It is a Workbench capability that appears
contextually.

## Frontend contract

The frontend knows only:

`Entity · Projection · Capability · Signal · Context · Twin`

It does not query provider-specific data models, resolve identity, compute
canonical KPI truth, store provider credentials, or write canonical Spine state.
`apps/web` communicates through Gateway and versioned product contracts.

## Work surface primitives

Approved implementations may render tables, cards, boards, timelines, entity
views, queues, documents, and graphs. These are presentation primitives, not new
platform concepts. Each surface must declare:

- purpose and audience;
- primary entities and relationships;
- projection contract and freshness;
- available capabilities;
- authority and approval rules;
- subscribed signals;
- failure and recovery behavior;
- evidence for completion.

## Acceptance

No projection means no valid operational surface. No permitted action means the
surface is explicitly read-only. No user or platform purpose means the surface
is removed or marked experimental.
