# Phase 03 provisioning architecture and implementation evidence

Date: 2026-11-14  
Branch: `design/sapphire-chestnut-pilot`  
Status: local pilot; not committed, merged, pushed, deployed, or production-proven

## Decision

Phase 03 is one logical provisioning control plane composed from existing owners. It is not a
new registry, credential broker, deployment system, identity authority, Twin authority, or
canonical Spine.

- Global resource definitions describe every reusable implementation and routing requirement.
- Scoped bindings describe authorized installations and runtime instances.
- One Access and Gateway resolve actor and target scope; clients cannot assert tenant,
  workspace, user, role, environment, or platform identity.
- Resource adapters translate the common command and projection contracts at the existing
  owner boundary.
- Every lifecycle fact retains its source and observation time. An orchestration state never
  upgrades authorization, health, executability, or verification.
- Raw credentials are outside the contract. Definitions and commands contain references only.
- Infrastructure remains under existing IaC, CI/CD, environment separation, plan review,
  explicit approval, secret-reference, deployment, and post-deploy health controls.

Connector test policy:

- All connector implementations are registered at Platform scope before any test selection.
- `packages/connectors/src/registry.ts` derives one Platform registration for all 128 canonical
  catalog entries: 100 managed OAuth implementations, 26 host-managed/API-key implementations,
  and both HubSpot-family implementations on their separate authority path.
- A test creates or uses one scoped binding subject: either one user or one organization.
- Random selection is deterministic from a recorded seed and samples the complete provisioned
  inventory. Sampling never controls which connector implementations are provisioned.
- A passing sample is test evidence for that connector and subject only; it does not mark every
  provisioned connector verified.
- The existing Gateway `GET /api/v1/connectors/catalog` response now reports the complete
  Platform registration count and adds each emitted connector's resource ID, provisioning plane,
  and supported user/organization binding subjects. Existing catalog and UI fields are
  preserved; the non-marketplace tray may still present its existing capped view.

The implementation is in `packages/contracts/src/universal-provisioning.ts`. Its `provisioner`
values name adapter boundaries, not replacement authorities:

| Adapter boundary           | Existing authority retained                                         |
| -------------------------- | ------------------------------------------------------------------- |
| `gateway_activation`       | Gateway activation and tenant-owned connection/grant authority      |
| `marketplace_installation` | Existing marketplace installation owner                             |
| `mcp_inventory`            | Gateway MCP inventory and current MCP pool/host binding owners      |
| `capability_fabric`        | Canonical declaration review plus tenant binding and governance     |
| `model_gateway`            | Existing model catalog, provider profile, and routing policy owners |
| `agent_runtime`            | Gateway-enforced role policy and agent runtime/workflow owners      |
| `deployment_pipeline`      | Existing IaC and CI/CD system; reserved for infrastructure          |

## Contract

The additive `provisioning-resource.v1`, `provisioning-command.v1`, and
`provisioning-binding.v1` schemas cover:

- resource kinds: connector, plugin, MCP, tool, infrastructure, application, model, and agent;
- target scopes: platform, environment, tenant, workspace, user, organization, and role;
- operations: register, inspect, configure, authorize, activate, verify, suspend, and revoke;
- UUID idempotency keys and optional expected binding versions;
- server-resolved exact authority scope;
- independent registered, configured, authorized, connected, healthy, executable, and verified
  facts;
- evidence source, observed time, terminal reason, audit reference, and readback time;
- fail-closed projection parsing against an expected authority scope.

Definitions cannot carry authority or credentials. Client commands cannot carry identity or
target IDs. Infrastructure definitions require `deployment_pipeline` and only platform or
environment scope; non-infrastructure definitions cannot select that adapter.

Tests: `packages/contracts/src/universal-provisioning.test.ts`.

## Current HubSpot adapter

`services/gateway/src/personal-hubspot-provisioning.ts` is the first real adapter. It is a
read-only projection over the existing personal HubSpot activation owner. No new store,
registry, route, authorization flow, or credential path was added.

The existing route remains:

`/api/v1/activation/personal/hubspot`

The existing Platform BFF remains:

`/api/v1/personal-activation`

Successful evidence responses now add optional `provisioningBindings` while preserving
`scope` and `activations`. The additive field is accepted by
`packages/contracts/src/personal-activation.ts`.

The projection is emitted only after existing Gateway checks:

- verified product session and allowed membership role;
- expected workspace equals the authenticated workspace;
- exact tenant, workspace, and actor authority;
- active tenant and membership;
- current, enabled, environment-matched HubSpot managed intent;
- non-revoked company grant at the exact intent version;
- active and healthy tenant connection;
- exact active Work owned by the same actor in the same workspace;
- independent pipeline receipt scope, activation, grant, Work, event ID, and event hash.

Lifecycle translation:

| Dimension  | HubSpot source                                       | Translation                                                                                 |
| ---------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| registered | no catalog read in this request                      | `not_reported`; route existence is not catalog evidence                                     |
| configured | current managed intent and grant authority SQL       | `confirmed`                                                                                 |
| authorized | non-revoked grant and active authorization status    | `confirmed`                                                                                 |
| connected  | current tenant connection row                        | `confirmed`                                                                                 |
| healthy    | current tenant connection health                     | `confirmed`                                                                                 |
| executable | retained provider read admitted for canonical intake | `pending` before queueing; `confirmed` for queued, delivery-unconfirmed, or verified intake |
| verified   | independently scoped canonical receipt               | `pending` until exact receipt; then `confirmed` at receipt commit time                      |

`delivery_unconfirmed` does not become verified. The retained envelope can be replayed
idempotently without another provider read. A revoked grant cannot produce or reveal a receipt.

Current idempotency and audit behavior is inherited rather than duplicated:

- the database uniqueness boundary reuses one activation for the same tenant, workspace, actor,
  grant, and Work;
- the retained queue envelope and deterministic event identity support safe replay after a lost
  acknowledgement;
- the activation trace ID is the projection audit reference;
- the managed intent version is the projection binding version.

The common command's `expectedBindingVersion` is not yet routed into HubSpot writes. There is no
generic provisioning mutation endpoint yet.

## Current MCP adapter

`services/gateway/src/mcp-inventory-provisioning.ts` is the second read adapter. The existing
`/api/v1/mcp-inventory` GET response now includes optional `provisioningBindings`; its discover,
activate, pause, and revoke routes and persistence remain unchanged.

- The tenant MCP server join confirms registration and endpoint configuration.
- Queued or in-progress discovery is pending, not connected.
- A validated discovery snapshot can confirm connection to the discovery endpoint, but does not
  report runtime health.
- Only an exact reviewed hash in active or paused state confirms authorization and inventory
  verification.
- A changed registered endpoint makes authorization, connection, and verification stale and
  clears reviewed readback.
- Revocation remains terminal.
- Failed discovery carries the existing bounded error reason.
- `dynamic_endpoint_adapter_unavailable` always keeps executability unavailable. An active
  inventory workflow cannot mint execution authority.

The existing compare-and-swap revision is the projection binding version. The existing
tenant/workspace inventory key remains the idempotency and isolation boundary. No MCP
credential, session ID, discovered endpoint override, or tool execution authority is added to
the projection.

## Source-backed owner inventory

| Resource family         | Global implementation/catalog owner                                                                                                                                                                                                                                               | Scoped installation/runtime owner                                                                                             | Intended scopes                       | Existing evidence and APIs                                                                                                                        | Phase 03 gap                                                                                                  |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Connectors              | Complete 128-implementation Platform registration inventory in `packages/connectors/src/registry.ts`; 100 managed seed definitions in `packages/connectors/src/managed-provision.ts`; 26 host-managed implementations; HubSpot-family implementations retain their authority path | Gateway connections, grants, activation runs, marketplace installation; each test binding subject is one user or organization | tenant, workspace, user, organization | Gateway activation routes; personal HubSpot route; activation authorization/health/scope/hydration evidence; seeded full-inventory test selection | Project remaining providers; converge writes only after connection-registry ownership lands                   |
| Plugins / packaged apps | Connector catalog plus Pipeline marketplace item/publication records                                                                                                                                                                                                              | `packages/contracts/src/marketplace/installation.ts` and Gateway marketplace installation routes                              | tenant, workspace                     | Installation states from initiated through active/degraded/revoked/failed; credential references only                                             | Add adapter from installation state/evidence; do not create a second app registry                             |
| MCP                     | Connector registry definitions and published provider catalog                                                                                                                                                                                                                     | Gateway MCP inventory, tenant MCP pool, server/tool/host bindings                                                             | platform, tenant, user                | `/api/v1/mcp-inventory`, additive provisioning readback, MCP pool forwarding, `packages/contracts/src/tenant-mcp-pool.ts`                         | Reconcile published catalog registration; add runtime host execution/health evidence when that adapter exists |
| Tools                   | Semantic declarations in Integration Management and capability resolver                                                                                                                                                                                                           | Tenant connection plus governance/runtime authorization                                                                       | platform, tenant, role                | `services/integration-management-mcp/src/canonical-registry-authority.ts`; `packages/capability/src/registry.ts`                                  | Project declaration separately from executable tenant binding; route no execution through Workbench           |
| Infrastructure          | `packages/contracts/src/infrastructure/index.ts` describes supported contracts only                                                                                                                                                                                               | Existing IaC, CI/CD, environment and deployment systems                                                                       | platform, environment                 | Plans, approvals, secret references, deploy status, health checks remain external owners                                                          | Adapter/readback only; no direct Console provisioning or credential-bearing manifest                          |
| Applications            | Host/application declarations and Workbench configuration                                                                                                                                                                                                                         | Existing Platform/Gateway tenant bindings and deployment owners                                                               | platform, tenant                      | `apps/web/lib/hosts/host-registry.ts`; activation/configuration fabric paths                                                                      | Define application projection without treating a host registry as installation authority                      |
| AI models               | `packages/model-gateway/src/providers/models-dev-catalog.ts` and explicitly supported drivers                                                                                                                                                                                     | Model Gateway provider profiles and routing policies                                                                          | platform, tenant                      | Unsupported or unverified SDKs stay unavailable                                                                                                   | Project profile authorization, route availability, health, and verification from Model Gateway                |
| Agents                  | Agent definitions plus Workbench activation policy                                                                                                                                                                                                                                | Gateway-authorized role maps and agent runtime/workflows                                                                      | platform, tenant, role                | `packages/workbench-config/src/agent-activation-policy.ts`; agent runtime activation; MCP agent registry persistence                              | Project policy admission and runtime evidence; Web registry must remain non-authoritative                     |

Cross-cutting owners:

- `services/gateway/src/activation-run.ts` owns activation orchestration and evidence. It
  distinguishes connection health from activated capability and does not create business truth.
- `services/integration-management-mcp/src/canonical-registry-authority.ts` owns L1 declaration
  review. Snapshot review does not authorize execution; runtime authority remains tenant binding
  and governance.
- `packages/capability/src/registry.ts` resolves semantic capabilities. Provider execution does
  not live in Workbench and provider selection goes through a tenant-owned Connection.
- `services/mcp-pool/src/registry.ts` is an in-memory MCP capability registry, not a universal
  provisioning registry.
- `apps/web/lib/agents/agent-registry.ts` is a Web-side registry/activation engine, not the
  Gateway policy authority.
- Twin may request, explain, and observe governed operations. It cannot authorize or execute
  around these owners.

## PR reconciliation

No PR was cherry-picked, merged, or copied wholesale.

### PR #802: unified connection registry and Vercel Connect

The connection registry is the intended connector read model and eventual write convergence
point, not a competing universal provisioning registry.

- Preserve its `platform_managed` versus `host_managed` ownership modes.
- Preserve independent subject (user or organization) and broker identity.
- Preserve credential references versus delegation references.
- Preserve Gateway ownership of bindings, leases, cursors, and authority.
- Preserve the isolated credential-bearing Vercel `connect` service, in-memory token minting,
  and existing scoped Pipeline admission.
- Preserve honest verification values (`readback`, `runtime`, or `none`).
- Do not store role on a connection. Role is a provisioning target/policy scope, resolved from
  current authority, not connection identity.
- Use the universal connector adapter as a projection over that read model when it lands.
  Do not duplicate its tables or API.

The current HubSpot adapter uses existing Gateway authority because PR #802's customer
organization installation API and converged writes are not present on this pilot branch.

### PR #812: published Spine Network MCP catalog

The published provider entry is catalog/discovery evidence only. Its `connectionScope:
"published"`, MCP connection method, public endpoint, and `authorizationReady: false` must not
be upgraded to an authorized, healthy, executable, or verified host binding.

- Reuse its provider grouping and connect flow after conflict reconciliation in Integration
  Manager.
- Preserve the tested local endpoint override.
- Map publication to the registered fact.
- Map tenant/user host authorization, runtime connection, tool inventory, health, and
  verification from their existing owners.
- Do not seed a second MCP registry or make marketplace publication runtime authority.

## API behavior and failure boundaries

The HubSpot adapter inherits existing behavior:

| Condition                                             | Behavior                                                                                    |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| expired/missing product session                       | `401 product_session_required` at Gateway; BFF requires an authenticated session credential |
| disallowed role or current authority absent           | `403 personal_activation_forbidden`                                                         |
| workspace changed after render                        | `409 workspace_scope_changed`                                                               |
| cross-tenant/workspace/actor access                   | no activation/read/intake access; current authority rechecked                               |
| revoked grant, tenant user, tenant, or Work ownership | provider read fenced; binding/receipt not returned                                          |
| provider or retained delivery failure                 | `503`; no false verification                                                                |
| pipeline readback unavailable                         | `503 personal_intake_readback_unavailable`; queued data is not verified                     |
| mismatched receipt scope or identity                  | request fails closed                                                                        |
| exact canonical receipt                               | verified projection with receipt commit timestamp                                           |

No raw provider credential, retained envelope, or provider payload is returned.

## Next implementation order

1. Add a marketplace-installation adapter for Plugins/Apps using the existing installation
   contract and owner. Prove idempotency, revoke, degraded, stale, and cross-tenant readback.
2. Reconcile published MCP catalog evidence into the new inventory projection, then add runtime
   host execution/health evidence when the dynamic endpoint adapter exists. Do not infer either
   from publication or discovery.
3. Reconcile PR #802 before any connector write convergence. Keep HubSpot on its existing
   authority until the connection registry can represent it without losing grant and adoption
   evidence.
4. Add capability/tool, model, and agent projections at their existing owners.
5. Add an infrastructure read/command adapter only through existing plan and approval APIs;
   never execute infrastructure changes in the Console route.

## Remaining proof and risks

- No generic provisioning command router or adapter dispatch exists yet.
- Common command idempotency and expected-version behavior is schema-only; HubSpot continues to
  use its stronger existing database identity and intent version.
- The Plugin/Apps adapter is not implemented. `services/marketplace-installation/src/index.ts`
  owns and persists the state machine, but serializes a service-local row shape; the shared
  installation contract is type-only, and the Gateway proxy does not validate its response.
  More importantly, the service currently resolves only `x-tenant-id`, not the exact
  actor/workspace authority required by a fail-closed provisioning projection. The next change
  must propagate and verify server-resolved authority and adopt a shared response schema; it
  must not fabricate a principal from external installation identity.
- MCP inventory read projection is implemented; universal MCP command dispatch and runtime host
  execution/health projection are not.
- The end-to-end discovery-to-Workbench capability-consumption journey has not been rerun
  against a live HubSpot account.
- Provider failure, session expiry, revocation, cross-scope access, replay, and receipt mismatch
  are covered in the existing HubSpot tests; stale projection evidence needs an adapter-level
  policy and test.
- PR #802 live CRM/host-managed coverage and customer organization installation remain
  unproven.
- PR #812 overlap in Integration Manager must be manually reconciled before shared-file changes.
- Infrastructure plan, approval, deployment, rollback, and health evidence still need a
  read-only adapter contract against the actual CI/CD owner.
- No visual approval, deployment, or production data mutation was performed.
