# SpineWorkspace Configuration Manager contract

## Status

This document defines the proposed product and service boundary for Configuration Manager. It does
not assert that a live configuration authority, route registry, version store, compiler, release
owner, or decision API is connected in this Vite package.

## 1. Architectural role

Configuration Manager is the policy-driven route-resolution and configuration control plane for
Spine Intelligence Platform. It selects the desired route. Existing retained services admit,
enforce, execute, observe, and reconcile that route.

Consumers include Platform, Human Workbench, Twin Workbench, Agentic Home, Spine Network MCP, and
external APIs. Authoritative sources and destinations remain Spine Fabric, native records,
connected systems, knowledge, memory, and external providers.

The production control flow is:

```text
One Auth
→ One Access
→ Connector provisioning and explicit binding
→ Configuration Manager route decision
→ Gateway and capability runtime enforcement
→ Spine Fabric projection
```

Provisioning authorizes credentials, Integration Manager owns the scoped binding, and Configuration
Manager selects only among currently eligible bindings. These are separate decisions.

Configuration Manager must not:

- become another integration engine;
- grant permissions independently of One Access;
- accept tenant, workspace, or actor identity from untrusted client fields;
- execute provider writes;
- store provider secret values;
- replace Gateway admission or routing enforcement;
- replace Integration Manager connector and binding ownership;
- replace MCP, model, agent, workflow, projection, or Hermes runtimes;
- modify canonical business truth; or
- treat a route decision as durable execution authority.

## 2. Ownership

| Area                 | Configuration Manager responsibility                                                      |
| -------------------- | ----------------------------------------------------------------------------------------- |
| Integration routing  | Select an authorized provider, connector, and integration path                            |
| Data routing         | Select native, connected, or automated flow                                               |
| Capability routing   | Resolve the eligible Platform capability and owner                                        |
| Tool routing         | Select an authorized MCP tool, API, or internal capability                                |
| Model routing        | Select a model/provider under task, policy, cost, residency, and availability constraints |
| Projection routing   | Select the authorized domain and user projection                                          |
| Workflow routing     | Resolve process, automation, approval, and execution paths                                |
| Context routing      | Select permitted Spine Fabric, memory, and knowledge sources                              |
| Fallback routing     | Select approved alternatives without weakening authorization or residency                 |
| Tenant configuration | Apply policy-constrained organization overrides                                           |
| Version management   | Validate, publish, roll back, and audit route configuration                               |

### Repository audit leads

The repository inventory already identifies configuration and routing candidates, but inventory
presence is not proof that they implement this contract. The next backend audit should inspect and
reconcile at least:

- `apps/platform-console/src/app/(console)/configuration/page.tsx`
- `apps/platform-console/src/app/(console)/routing/page.tsx`
- `apps/platform/components/configuration/config-manager-panel.tsx`
- `apps/platform/components/configuration/workspace-config-scope.ts`
- `apps/platform/lib/server/board/configuration-owner.ts`
- `packages/config-fabric/src/*`
- `packages/contracts/src/configuration-lifecycle.ts`
- `services/gateway/src/generated/effective-config-embedded.ts`
- `services/hermes/test/route-selection.test.ts`
- `packages/workbench-config/src/domain-resolution.ts`

Inventory references also mention `/api/v1/configuration-lifecycle`,
`/api/v1/platform/effective-config/health`, and `/api/v1/capability-registry/routes`. These are
source-reference candidates only. Their methods, authentication, authorization, persistence owner,
request/response contracts, and deployed availability must be verified before use.

## 3. Retained owners

| Component             | Retained ownership                                                                                    |
| --------------------- | ----------------------------------------------------------------------------------------------------- |
| Configuration Manager | Desired configuration, routing policy, scope precedence, versions, and deterministic route resolution |
| Integration Manager   | Connectors, provider bindings, credentials references, and integration lifecycle                      |
| Activation Manager    | Capability activation and readiness                                                                   |
| Capability Registry   | Available capabilities and contracts                                                                  |
| One Access            | Identity-scoped authorization decisions                                                               |
| API Gateway           | Request admission, authentication, and route enforcement                                              |
| Projection Engine     | Authorized business-context composition                                                               |
| MCP / Tool Runtime    | Tool discovery and invocation                                                                         |
| Model / Agent Runtime | Model and agent execution                                                                             |
| Governance / Hermes   | Current-authority revalidation, approval, execution, readback, and reconciliation                     |
| Observability         | Telemetry, health, traces, and diagnostics                                                            |

The Internal Operator Console may manage platform defaults and infrastructure routes. Tenant
administrators may manage only authorized organization-scoped overrides. Ordinary Platform users
receive simplified status and request surfaces, never internal endpoints, secrets, provider
credentials, or policy internals.

## 4. Proposed route-resolution contract

These types are proposed and are not verified repository contracts:

```ts
type OperationMode = "native" | "connected" | "automated";
type RouteIntent = "read" | "propose" | "write";

interface RouteRequest {
  domain: string;
  capability: string;
  operation: string;
  resourceType?: string;
  intent: RouteIntent;
}

interface TrustedRouteContext {
  tenantId: string;
  workspaceId: string;
  actorId: string;
  sessionId: string;
}

interface RouteDecision {
  decisionId: string;
  configVersion: string;
  mode: OperationMode;
  backendOwner: string;
  connectorBindingId?: string;
  capabilityId: string;
  executionPath: string;
  governancePolicyId?: string;
  fallbackRouteIds: string[];
  expiresAt: string;
}
```

`TrustedRouteContext` is derived server-side from the verified session and current membership.
Client-supplied identity and tenancy fields are ignored or rejected. A decision is valid only for
its exact actor, tenant, workspace, domain, capability, operation, resource, intent, configuration
version, and authorization revision.

## 5. Scope precedence

The canonical registry must define deterministic precedence without permitting a narrower scope to
weaken a stronger policy:

1. immutable security, residency, and platform safety constraints;
2. current One Access authorization and resource scope;
3. environment and platform defaults;
4. organization and tenant policy;
5. workspace configuration;
6. domain configuration;
7. capability and operation-specific rules; and
8. request-time eligible choices.

Overrides may narrow choices or select among allowed alternatives. They may not grant access,
disable required governance, expose a restricted source, or redirect data across a prohibited
boundary.

Connector-route eligibility requires a current binding whose `user`, `workspace`, or `organization`
scope covers the actor and resource. A provider installation alone is never eligible. A personal
binding cannot satisfy a shared route.

## 6. Decision and execution lifecycle

1. One Auth establishes identity and server session.
2. The backend resolves current tenant, workspace, membership, and resource scope.
3. One Access evaluates the requested capability and operation.
4. Configuration Manager resolves a deterministic versioned decision from eligible routes.
5. Gateway admits the selected path and passes only trusted context.
6. The retained runtime executes or prepares the selected read, tool, model, or workflow path.
7. Before a consequential action, Governance / Hermes revalidates the decision, current
   authorization, configuration version, connector binding, provider scope, and approval policy.
8. The retained owner executes and independently reads back the result.
9. Observability records the decision ID, configuration version, enforcement path, failures,
   fallback use, execution receipt, and reconciliation without leaking secrets.

Expiration, revocation, binding loss, configuration change, or policy change invalidates the prior
decision. Fallback selection performs a new authorization and policy evaluation; it is never a
silent bypass.

## 7. Console information architecture

Platform Console Configuration Manager contains:

- Overview
- Route Registry
- Data Sources
- Integration Paths
- Capability Routes
- Tool Routes
- Model Routes
- Workflow Routes
- Policies
- Tenant Overrides
- Versions
- Testing
- Audit

Ordinary Platform exposes only available capabilities, connection readiness, authorized actions,
configuration requests, and simplified failures from a server-produced projection.

## 8. First proof

The first production proof is:

Customer Success Workbench → Configuration Manager → authorized CRM connector → Spine Fabric
projection → Twin proposal → governed provider write → independent provider readback.

Acceptance requires:

1. a verified One Auth session and tenant/workspace membership;
2. a One Access decision for Customer Success and the selected account;
3. a deterministic route decision with configuration version and expiry;
4. an active authorized Salesforce or HubSpot binding from Integration Manager;
5. an authorized projection assembled without cross-tenant or cross-account leakage;
6. Twin using the same authorized context;
7. an immutable proposal and current-authority revalidation;
8. approval and execution through Governance / Hermes;
9. independent provider readback and reconciliation; and
10. consistent refreshed context in Platform, Human Workbench, and Twin.

No layer may substitute fixtures, local UI state, role labels, or route parameters for authoritative
identity, configuration, provider state, execution, or readback.
