# AGENTS.md

> Pointer document for contributors and coding agents. This file is not the architecture specification.

**Last updated:** 2026-08-11  
**Canonical architecture:** [`docs/architecture/INTEGRATEWISE_ARCHITECTURE_v2.2.md`](docs/architecture/INTEGRATEWISE_ARCHITECTURE_v2.2.md)  
**Documentation authority:** [`docs/CANON.md`](docs/CANON.md)

If this file, an older lock/final/canonical file, code comments or generated public docs conflict with the canonical architecture, v2.2 wins.

## Read before changing architecture-sensitive code

1. [`docs/architecture/INTEGRATEWISE_ARCHITECTURE_v2.2.md`](docs/architecture/INTEGRATEWISE_ARCHITECTURE_v2.2.md)
2. [`docs/architecture/ONE_AUTH_HOST_CONTROLLED_PROJECTIONS.md`](docs/architecture/ONE_AUTH_HOST_CONTROLLED_PROJECTIONS.md)
3. [`docs/architecture/PRODUCT_PACKAGE_RUNTIME.md`](docs/architecture/PRODUCT_PACKAGE_RUNTIME.md)
4. [`docs/architecture/EXECUTION_MODE_TOOL_CAPABILITIES.md`](docs/architecture/EXECUTION_MODE_TOOL_CAPABILITIES.md)
5. [`docs/architecture/PLATFORM_MANAGEMENT_CONSOLE.md`](docs/architecture/PLATFORM_MANAGEMENT_CONSOLE.md)
6. [`docs/operations/GO_LIVE_SEQUENCE.md`](docs/operations/GO_LIVE_SEQUENCE.md)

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
User Workbench
  role/subdomain projection + contextual Twin + Execution Mode
      ↓
Platform Backend
  Package Control Plane + Services + AI + Agents + Memory + Pipelines
```

The Platform Management Console is an operator/admin surface over the Platform Backend. It is not the User Workbench.

## Hard invariants

- One Auth is the ecosystem entry; do not create a competing identity authority.
- Host-owned connectors are represented as governed projections. Never replicate provider refresh tokens/secrets into projection records.
- The User Workbench is one product surface. Role, department, industry and subdomain are projection dimensions.
- The Twin is a contextual Workbench capability, never truth authority and never an execution bypass.
- Canonical business truth is written only through governed writer/pipeline contracts.
- D1/KV operational state and Spine Cache data must be bounded and reconstructable.
- Memory may inform reasoning; it does not silently become operational truth.
- Workbench UI projects Tool Capabilities; it does not rebuild each connected SaaS product.
- Every Tool Capability invocation passes Governance.
- Governance outcomes are `allowed`, `approval_required`, or `blocked`.
- `approval_required` cannot execute without a scoped human approval artifact.
- `allowed` means explicitly pre-authorized by policy; it is not a Governance bypass.
- Consequential external mutations should default to `approval_required`.
- Every execution records audit/evidence and reconciles the outcome back into the Spine.
- Agents/models do not own provider credentials and do not write canonical truth directly.
- Configuration, Activation, Integration, Discovery and Schema flows must be connector-aware and capability-aware.
- Product/client surfaces must not hold canonical workflow state or provider secrets.

## Execution flow

```text
Capability selection
→ context binding
→ schema validation
→ optional dry-run
→ Governance
   ├─ allowed → execute
   ├─ approval_required → proposal → approval → execute
   └─ blocked → deny
→ structured result
→ evidence + audit + telemetry
→ reconciliation
→ canonical promotion / refreshed projection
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

Before adding a new component, service, UI concept or execution path, express it using the existing architecture vocabulary and ownership boundaries. If it genuinely changes a frozen responsibility, update/version the canonical architecture instead of silently introducing a parallel concept.