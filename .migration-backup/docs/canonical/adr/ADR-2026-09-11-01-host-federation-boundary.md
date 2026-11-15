# ADR-2026-09-11-01 — Host federation boundary

**Status:** ACCEPTED — 2026-09-11
**Additive to:** [ADR-2026-09-06-03](./ADR-2026-09-06-03-spine-is-the-context-authority.md) (Spine is the context authority) and [ADR-2026-09-04-09](./ADR-2026-09-04-09-host-first-capability-routing.md) (host-first capability routing). It constrains what a connected host may contribute to the Capability Fabric. It introduces no competing context-envelope or authority model and does not supersede either ADR.

## Context

The Final Host-Federated Capability Architecture landed as a downstream implementation specification at [`../09-CAPABILITY-FABRIC-AND-ADK.md`](../09-CAPABILITY-FABRIC-AND-ADK.md). It draws a boundary between capabilities a host **legitimately exposes** and internal host state the host never delegates. That boundary needs to be frozen so later phases and code cannot silently widen it.

Section 2 of the `09` specification records the boundary as two lists.

**Valid — what a host may contribute.** A host can be connected when it provides an authorized integration, delegation, API, MCP, app, extension, or capability-discovery route. Host-exposed capabilities include:

- MCP tools / resources / prompts;
- host app actions;
- explicitly exposed native tools;
- IDE / local tools registered by the user;
- permitted agent-to-agent capabilities.

Each becomes a `ConnectionBinding` feeding the Capability Fabric. MCP provides a standard way for a client to connect to a server and enumerate what it exposes; it does **not** grant automatic access to every private connector, credential, extension, or internal capability of another host.

**Not valid — what a host connection is never permission to do.** No host connection is permission to:

- inspect private host configuration;
- read raw OAuth tokens held by the host;
- reach other connectors the host does not expose through a delegation interface;
- reach hidden plugins, proprietary skills, internal prompts, or internal memory;
- reach local files, terminal, or secrets without an explicit local capability grant;
- invoke arbitrary tools beyond granted scopes.

## Decision

The rule frozen by this ADR, verbatim from section 2 of the `09` specification:

> **Discover and federate all capabilities that each connected host legitimately exposes through an authorized integration/delegation interface.**

Federation is scoped to what the host **explicitly exposes through an authorized integration or delegation interface** — nothing behind that interface. This is the same host-first principle as ADR-2026-09-04-09 (confirmed-vs-declared availability; a `ConnectionBinding` maps host connection ↔ canonical principal ↔ optional IW integration; SpineWorkspace never assumes access to unrelated host-app connections), and it operates only inside the server-resolved Spine context envelope of ADR-2026-09-06-03.

## Consequences

- **Newly discovered write capabilities default disabled.** Per `09` section 8 rule 3 and the section 5 lifecycle Review step, a newly discovered write-capable tool, an expanded input schema, an elevated scope, or a changed capability definition requires policy review before exposure. Discovery does not create an executable surface.
- **Discovery is not execution** (`09` section 8 rule 2). Enumerating what a host exposes never authorizes invoking it; execution still requires context, policy, and (for writes) approval.
- **No direct external writes** (`09` section 8 rule 5). UI clicks and model outputs create Work / Action Intent; they do not call providers directly. This is the same governed path ADR-2026-09-06-03 mandates for human and AI alike.
- **Additive and consistent.** This ADR is additive to and consistent with ADR-2026-09-06-03 and ADR-2026-09-04-09. It introduces no new context envelope, no new authority order, and no second architecture authority; `00` and ADR-06-03 remain the authority model.

## FOUNDER DECISION REQUIRED (not decided here)

This ADR deliberately does **not** decide the following. They are flagged for the founder rather than silently resolved:

1. **Document authority.** Nothing here promotes [`../09-CAPABILITY-FABRIC-AND-ADK.md`](../09-CAPABILITY-FABRIC-AND-ADK.md) above `00`. It remains a downstream implementation specification. Any elevation of `09` (or of this ADR's vocabulary) to canon that would let it redefine architecture is a founder decision.
2. **`CapabilityRoute` name collision.** The `09` specification's section-4 `CapabilityRoute` is an **object type** (capability ↔ binding ↔ route mapping). The code's `CapabilityRoute` (`packages/capability/src/contracts.ts`) is a **narrow union** (`"connector" | "mcp_pool"`) stamped into the immutable `ExecutionPlan` and bound by `planHash`. Renaming or merging the existing union to adopt the object-type name would touch a frozen, hash-bound execution contract. That resolution is a **founder decision** and is out of scope for this ADR. The `transport` enum axis (`"mcp" | "host_api" | "native_oauth" | "local" | "a2a"`, describing HOW a host exposes a capability) is explicitly a _different axis_ from the frozen server-side execution `route` set (`connector`, `mcp_pool`) — see the Reconciliation section of `09` and ADR-2026-09-03-01.
