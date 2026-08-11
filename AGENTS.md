# AGENTS.md

> Pointer document for contributors and coding agents. This file is not the architecture specification.

**Last updated:** 2026-08-11  
**Canonical architecture:** [`docs/architecture/INTEGRATEWISE_ARCHITECTURE_v2.2.md`](docs/architecture/INTEGRATEWISE_ARCHITECTURE_v2.2.md)  
**Documentation authority:** [`docs/CANON.md`](docs/CANON.md)

If this file, an older lock/final/canonical file, code comments or generated public docs conflict with the canonical architecture, v2.2 wins.

## Read before changing architecture-sensitive code

1. [`docs/architecture/INTEGRATEWISE_ARCHITECTURE_v2.2.md`](docs/architecture/INTEGRATEWISE_ARCHITECTURE_v2.2.md)
2. [`docs/architecture/ONE_AUTH_HOST_CONTROLLED_PROJECTIONS.md`](docs/architecture/ONE_AUTH_HOST_CONTROLLED_PROJECTIONS.md)
3. [`docs/architecture/SHARED_FRONTEND_SHELL_AND_DOMAIN_OWNERSHIP.md`](docs/architecture/SHARED_FRONTEND_SHELL_AND_DOMAIN_OWNERSHIP.md)
4. [`docs/architecture/LIFECYCLE_CONTINUITY_AND_PROJECTION_MAP.md`](docs/architecture/LIFECYCLE_CONTINUITY_AND_PROJECTION_MAP.md)
5. [`docs/architecture/PRODUCT_PACKAGE_RUNTIME.md`](docs/architecture/PRODUCT_PACKAGE_RUNTIME.md)
6. [`docs/architecture/EXECUTION_MODE_TOOL_CAPABILITIES.md`](docs/architecture/EXECUTION_MODE_TOOL_CAPABILITIES.md)
7. [`docs/architecture/PLATFORM_MANAGEMENT_CONSOLE.md`](docs/architecture/PLATFORM_MANAGEMENT_CONSOLE.md)
8. [`docs/operations/GO_LIVE_SEQUENCE.md`](docs/operations/GO_LIVE_SEQUENCE.md)

## Product boundary

```text
Host
  owns identity + existing connector authority
      ↓
One Auth
  ecosystem entry + tenant/session/delegation binding
      ↓
Product Package
  Discovery + Capabilities + Spine Cache + ADK + Orchestrator
  + Business Context + Loader + Normalizer + MCP Connector + Tool Capability
      ↓
Shared Frontend Runtime
  Auth + Connectors + MCP + Platform
      ↓
Frontend-owned domain/product projection
  lifecycle + phase + continuity + backend tables + RBAC
      ↓
Platform Backend
  Package Control Plane + Services + AI + Agents + Memory + Pipelines
```

The Platform Management Console is an operator/admin surface over the Platform Backend. It is not the User Workbench.

## Frontend rule

Every frontend shares the same four platform capabilities:

```text
Auth + Connectors + MCP + Platform
```

The remaining frontend can be independently owned: routes, domain navigation, lifecycle views, UX, local presentation state and domain-specific projection composition.

Do not create frontend-specific identity authority, connector registries, MCP registries, Tool Capability definitions, Governance truth or canonical business stores.

## Backend projection rule

Every frontend route/view must identify:

1. lifecycle
2. phase
3. primary backend table(s)
4. supporting tables/relationships
5. lifecycle/status filters
6. tenant/RBAC filters
7. continuity inputs
8. projected Tool Capabilities
9. write/command path
10. invalidation/rehydration trigger

A route without this map is incomplete.

Do not create page-shaped truth tables for `home`, `inbox`, role dashboards or other UI destinations. Use semantic backend tables and Projection Engine composition.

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

Execution must be phase-aware. A connector's technical capability is not enough to expose an action; the action must also be valid for the current lifecycle phase, principal/RBAC and tenant policy.

## Hard invariants

- One Auth is the ecosystem entry; do not create a competing identity authority.
- Host-owned connectors are represented as governed projections. Never replicate provider refresh tokens/secrets into projection records.
- Every frontend shares Auth + Connectors + MCP + Platform runtime capabilities.
- Frontend-owned code may own domain UX but not shared platform truth.
- Frontends project backend canonical tables; they do not own independent business truth.
- The User Workbench is one product surface. Role, department, industry, subdomain, lifecycle and phase are projection dimensions.
- The Twin is contextual, never truth authority and never an execution bypass.
- Canonical business truth is written only through governed writer/pipeline contracts.
- D1/KV operational state and Spine Cache data must be bounded and reconstructable.
- Memory may inform reasoning; it does not silently become operational truth.
- Tool Capabilities are first-class executable contracts.
- Every Tool Capability invocation passes Governance.
- Governance outcomes are `allowed`, `approval_required`, or `blocked`.
- `approval_required` cannot execute without a scoped human approval artifact.
- `allowed` means explicitly pre-authorized by policy; it is not a Governance bypass.
- Consequential external mutations should default to `approval_required`.
- Capability availability is connector-aware, lifecycle/phase-aware, RBAC-aware and policy-aware.
- Every execution records audit/evidence, reconciles the actual outcome, then updates lifecycle/continuity when valid.
- Agents/models do not own provider credentials and do not write canonical truth directly.
- Configuration, Activation, Integration, Discovery and Schema flows must be connector-aware and capability-aware.
- Product/client surfaces must not hold canonical workflow state or provider secrets.

## Execution path

```text
Capability selection
→ entity/subdomain + lifecycle/phase context binding
→ schema + connector + capability validation
→ optional dry-run
→ Governance
   ├─ allowed → execute
   ├─ approval_required → proposal → approval → execute
   └─ blocked → deny
→ structured result
→ evidence + audit + telemetry
→ reconciliation
→ validated lifecycle transition
→ continuity/timeline update
→ canonical promotion
→ projection rehydrate
```

## Platform modules

Canonical operator navigation:

- Integration Manager
- Connector Marketplace
- Activation Hub
- Capability Manager
- MCP Pool
- AI Models
- Knowledge
- Memory & Continuity
- Automation
- Pipelines
- Governance
- Observability
- Administration: Organizations, Users, Roles, Permissions, Audit, Billing, Deployments, API Keys, Security

## Documentation policy

- `docs/architecture/INTEGRATEWISE_ARCHITECTURE_v2.2.md` is the single architecture authority.
- Focused v2.2 architecture contracts are normative but subordinate to it.
- Older architecture locks/contracts remain lineage and implementation reference only where conformant.
- `apps/web/public/docs/**` is a generated/published mirror; never edit it as the source of truth.
- Archive/outbox/status/source material is evidence, not current architecture.
- A filename containing `canonical`, `final`, `complete`, `locked` or `frozen` does not grant authority.

## Change discipline

Before adding a new component, service, frontend, UI route or execution path, express it using the existing ownership, lifecycle, projection and Governance contracts. If it genuinely changes a frozen responsibility, update/version the canonical architecture instead of silently introducing a parallel concept.
