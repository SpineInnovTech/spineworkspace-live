# ADR-2026-11-13-02 — Vercel is the Platform Console quality bar

**Status:** ACCEPTED
**Date:** 2026-11-13
**Decider:** Founder
**Extends:** ADR-2026-11-13-01 (Spine is the hub; projections are the spokes), the fixed sidebar in `docs/canonical/UI-DOCTRINE.md`
**Phrase:** Vercel is the Platform Console quality bar. SpineWorkspace remains the operating model.

## Context

`apps/platform` needs one control-plane interaction model: a stable shell, dense operational pages, visible status, and scope that filters the same resources. The closest published reference for that interaction is the Vercel dashboard, including a consistent navigation model across team and project scope and a project used as a filter.

Copying that product model would replace SpineWorkspace with a deployment console. Vercel is organized as team, project, deployment, and runtime. SpineWorkspace is organized as tenant, workspace, Spine context, work, projection, capability, governance, execution, reconciliation, and continuity.

## Decision

Vercel is the quality bar for the Platform Console. It is not the architecture template.

Borrow the interaction:

- one sidebar and one shell
- global settings and scoped settings in the same navigation
- resource-first detail pages
- dense operational tables
- status on the resource
- progressive disclosure
- contextual help
- activity and history attached to the resource
- permission-aware actions
- fast scope switching
- logs, errors, and runs as inspectable objects
- Twin and MCP acting on the same platform objects

Do not borrow the architecture. The reference names map only as interaction analogs:

```text
Vercel                 SpineWorkspace
Team                   Tenant / Organization
Project                Workspace / domain projection context
Deployment             Execution / pipeline run
Environment            Runtime / workspace environment
Integration            Connection / connector
Access group           Role / grant / workspace access
Observability          Platform health / telemetry
Activity / audit       Evidence / audit / continuity
MCP                    MCP Pool / Spine Network
Project settings       Workspace configuration
Team settings          Tenant configuration
```

The same resource stays visually and structurally stable as scope deepens:

```text
Tenant
→ Workspace
→ Account
→ Work
```

The shell does not change at each step. Context and the permitted controls change. Account and Work are Workbench scopes. They use this same shell law. They do not become a second application.

Vercel deployment events are a reference for agents reacting to platform state. Spine events stay the verified lifecycle in ADR-2026-11-13-01. A provider or deployment acknowledgement is not completion.

## Consequences

- `apps/platform` keeps its SpineWorkspace navigation. Groups are not renamed to Team or Project.
- The console header shows the session tenant, workspace, and environment in one scope control at every width. That control opens the existing access page. It does not invent a second shell.
- `apps/web` may use the same shell stability. Vercel does not define Account 360, cross-domain projections, role projections, work continuity, Human and Twin, business context, governed actions, or reconciliation.
- This ADR does not certify a resizable sidebar, a live scope switcher across multiple workspaces, or an authenticated visual pass.

## Alternatives considered

- Adopt team, project, deployment, and runtime as the SpineWorkspace information architecture — rejected. That is a different product.
- Treat Vercel as irrelevant to the console — rejected. It is the closest control-plane quality bar for density, scope, status, and navigation stability.
- Give the Workbench a separate visual system from the Platform Console — rejected for the shell. The Workbench keeps its own projection and governance model inside the same shell law.
