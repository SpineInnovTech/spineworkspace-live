# IntegrateWise Architecture v2.2

**Status:** CANONICAL  
**Date:** 2026-08-11  
**Supersedes:** previous architecture locks, consolidated contracts and canonical/final architecture framings where they conflict.

## 1. Product statement

IntegrateWise is an Operational Continuity Platform. It preserves governed business context across systems, humans, models and agents while keeping execution bounded by explicit authority.

The surface/product boundary is:

```text
One Auth → User Workbench → contextual Twin → Tool Capabilities
```

The platform underneath is:

```text
Product Package + Platform Backend + Governed Spine + Execution Runtime
```

## 2. System boundary

```text
HOST
identity + connected apps + connector authority
  ↓
ONE AUTH
ecosystem entry + session/tenant/delegation binding
  ↓
PRODUCT PACKAGE
Discovery + Capabilities + Spine Cache + ADK + Orchestrator
+ Business Context + Loader + Normalizer + MCP Connector + Tool Capability
  ↓
USER WORKBENCH
role/subdomain projection + Twin + Execution Mode
  ↓
PLATFORM BACKEND
Package Control Plane + Services + AI + Agents + Memory + Pipelines
  ↓
GOVERNED EXECUTION
Governance → orchestrated execution/Hermes → provider → reconciliation
```

## 3. Ownership matrix

| Concern | Owner | Must not own |
| --- | --- | --- |
| Host identity | Host / One Auth trust boundary | Provider business data truth |
| Provider credentials | Host connector authority / approved credential vault | Workbench, agents, Twin, projection records |
| Connector projection | IntegrateWise projection registry | Raw provider refresh tokens |
| Canonical business truth | Business Context / governed Spine writers | Memory, UI state, agents |
| Operational cache | Spine Cache / D1/KV | Irreplaceable canonical history |
| Memory | Platform Memory | Canonical operational truth |
| Workbench composition | Projection Engine | Provider credentials or canonical writes |
| Capability contract | Capability Manager / registry | Policy bypass |
| Execution authority | Governance | Model confidence |
| Execution coordination | Orchestrator / Hermes | Approval policy ownership |
| Outcome reconciliation | Sync/Pipeline/Spine promotion | Client-side optimistic truth |

## 4. One Auth

One Auth is the ecosystem entry. It validates host identity/session assertions, resolves tenant membership and binds the user to IntegrateWise without duplicating host-owned connector authority.

A connector projection contains references, effective capability grants, policy bindings, health/lifecycle state, schema/version metadata and tenant/principal constraints. It does not contain provider refresh tokens, provider client secrets or unrestricted host authority.

## 5. Product Package

Each Product Package composes ten responsibilities:

1. **Discovery** — packages, connector projections, schemas, MCP endpoints, capabilities, versions and health.
2. **Capabilities** — typed/versioned effective operations available to the current principal/context.
3. **Spine Cache** — rebuildable, freshness-aware materialized operational state.
4. **ADK** — stable runtime/developer kernel for context, capability invocation, lifecycle, policy hooks and telemetry.
5. **Orchestrator** — durable workflows, retries, compensation, approvals, tools, services and bounded agent tasks.
6. **Business Context** — canonical semantic entities, relationships, assertions, provenance, temporal validity and policy metadata.
7. **Loader** — extraction, pagination, webhooks, cursors, raw envelopes, checkpoints and replay.
8. **Normalizer** — provider-to-canonical mapping, validation, deduplication, identity resolution and lineage.
9. **MCP Connector** — governed MCP exposure/consumption and protocol translation.
10. **Tool Capability** — typed executable operation with schema, side-effect class, policy, idempotency, version and audit contract.

## 6. User Workbench

There is one Workbench product surface. Role, department, industry, entity and subdomain alter the projection, not the underlying truth model.

The Workbench should expose capabilities contextually, including an explicit Execution surface. It must not become a passive dashboard that hides executable Tool Capabilities behind a separate admin product.

The Twin is a contextual cognitive capability inside the Workbench. It can read grounded context, reason, draft and propose. It cannot bypass Governance or write canonical truth directly.

## 7. Execution Mode

Every capability invocation follows:

```text
select capability
→ bind entity/subdomain context
→ validate schema and policy inputs
→ optional dry-run
→ Governance
   ├─ allowed
   ├─ approval_required
   └─ blocked
→ execute when authorized
→ structured result
→ telemetry + evidence + audit
→ reconciliation
→ outcome promotion
```

Governance is always mandatory. Approval is conditional on policy.

- `allowed`: explicitly pre-authorized, narrowly bounded execution.
- `approval_required`: proposal must receive a scoped human approval artifact before execution.
- `blocked`: execution denied.

Consequential external mutations should default to `approval_required`.

## 8. Platform Backend

Platform Backend consists of:

- Package Control Plane
- Services
- AI
- Agents
- Memory
- Pipelines

The Platform Management Console configures and operates these capabilities. It is distinct from the User Workbench.

## 9. Platform Management Console

Canonical modules:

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
- Administration
  - Organizations
  - Users
  - Roles
  - Permissions
  - Audit
  - Billing
  - Deployments
  - API Keys
  - Security

Connector-aware routing is a hard constraint across Configuration, Activation, Integration, Discovery and Schema flows.

## 10. Truth and storage

- Canonical governed business truth belongs in Neon/Postgres through approved writers/pipelines.
- D1/KV may hold bounded, reconstructable operational state and Spine Cache materializations.
- Object storage may hold evidence bytes while canonical metadata/lineage remains governed.
- Memory is subordinate to canonical business truth.
- AI/model outputs are candidates/proposals until governed promotion.

## 11. Runtime sequence

```text
Host identity/grants
→ One Auth
→ Discovery
→ connector projections
→ Loader
→ Normalizer
→ Business Context / Spine promotion
→ Spine Cache
→ Projection Engine
→ User Workbench
→ Twin/user intent
→ Tool Capability
→ Governance
→ Orchestrator/Hermes
→ provider/internal service
→ Sync/reconciliation
→ outcome promotion
→ refreshed projection
```

## 12. Invariants

1. One Auth is the ecosystem entry.
2. Host connector authority is not duplicated.
3. Connector projections never contain copied provider secrets.
4. User Workbench is the product surface.
5. Twin is contextual and non-authoritative.
6. Business Context/Spine owns canonical business truth.
7. Memory does not silently become truth.
8. Tool Capabilities are first-class executable contracts.
9. Every execution passes Governance.
10. `approval_required` requires a scoped human approval artifact.
11. `allowed` is explicit policy, not a bypass.
12. Agents/models do not directly own provider credentials or canonical write authority.
13. Outcomes are reconciled before becoming canonical.
14. Connector-aware routing is mandatory across lifecycle/configuration flows.
15. Public/client surfaces do not own provider credentials or canonical workflow truth.
16. Generated/public documentation never overrides source documentation.

## 13. Environment promotion

The same versioned artifacts progress through:

```text
Development → Customer Zero → Customer Production
```

Only code, packages, schemas, manifests, policies/defaults and versioned configuration definitions move forward. Tenant data, secrets, runtime caches, queues, evidence and audit records do not.

## 14. Change policy

New services or UI surfaces may be introduced without an architecture version change when they preserve these ownership boundaries. A new authority, truth store, runtime stage, connector ownership model or Governance bypass requires an explicit architecture version update.