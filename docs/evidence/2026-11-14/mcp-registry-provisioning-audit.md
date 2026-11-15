# MCP Registry and server provisioning audit

Date: 2026-11-14  
Repository: `SpineInnovTech/spineworkspace-live`  
Status: local contracts and existing-owner reconciliation; no live endpoint invoked

## Ownership decision

There is one logical MCP control plane assembled from existing owners:

| Responsibility                                  | Existing owner                                                            |
| ----------------------------------------------- | ------------------------------------------------------------------------- |
| Published first-party MCP catalog entry         | `packages/connectors/src/registry.ts` and Marketplace publication         |
| Organization server instances                   | Gateway `tenant_mcp_servers`                                              |
| Workspace discovery/review grant                | Gateway `workspace_mcp_inventory`                                         |
| Discovery runtime and SSRF enforcement          | `services/gateway/src/mcp-discovery.ts`                                   |
| Provisioning lifecycle readback                 | Gateway `/api/v1/mcp-inventory` and the universal provisioning projection |
| Logical capability aggregation                  | `services/mcp-pool`                                                       |
| External authentication, routing and invocation | public MCP Gateway in `apps/mcp-servers`                                  |
| Semantic authorization and execution            | Gateway, Capability Fabric, Governance and Hermes                         |
| Marketplace discovery                           | existing Marketplace publication and Integration Manager projections      |

None of these owners is replaced.

## Existing behavior retained

Gateway already provides:

- tenant-scoped server registration and listing;
- exact tenant/workspace/actor authority;
- admin-only discovery, activation, pause and revoke mutations;
- compare-and-swap inventory revisions;
- bounded request bodies;
- approved destination checks;
- HTTPS-only discovery;
- no redirects;
- initialization and protocol negotiation;
- bounded tool metadata;
- exact snapshot hashing and review;
- stale endpoint detection;
- revocation fencing during network I/O;
- cross-tenant and cross-workspace denial;
- explicit `dynamic_endpoint_adapter_unavailable` execution status.

The existing inventory projection correctly refuses to infer executable authority from discovery
or an active review.

## Additive implementation completed

- `mcp-provisioning-read-model.v1` composes one typed instance, workspace grant, discovery
  evidence, optional logical Pool entry and explicit execution status.
- Gateway registration and list responses include the typed instance projection.
- Registration rejects non-HTTPS, credential-bearing, query-bearing, fragment-bearing, localhost,
  local/internal, literal IPv4 and literal IPv6 destinations before touching storage.
- Migration `042_mcp_server_instances.sql` additively records registry identity, owner subject,
  transport, configuration reference, credential reference, authorization state, optimistic
  instance version and audit reference.
- Legacy rows default to `authorization_state = pending`; historical `active` labels do not grant
  authorization or execution.
- Re-registering a revoked endpoint retains its instance identity, clears credential authority,
  resets authorization to pending and increments the instance version.
- Workspace inventory readback emits reviewed grants and hashed tool-schema discovery evidence.
- Logical Pool admission uses the shared contract and remains null until instance authorization,
  reviewed workspace grant and verified discovery all agree.
- Even an admitted logical Pool entry reports `dynamic_endpoint_adapter_unavailable`; the read
  projection does not invent invocation capability.
- The migration is pinned in the reviewed owner-schema manifest and selects Gateway only in the
  CircleCI release planner. Applying it remains a separate approval-gated schema action.

## Non-authoritative implementations

The following files must not become another MCP control plane:

- `apps/platform/lib/mcp-server-registry.ts` is a legacy static UI-side list. It contains
  provider-key dependency examples and unverified Worker endpoints. It is not registry authority.
- `apps/platform/lib/mcp-pool.ts` is a static UI-side capability list with enabled flags. It is
  not caller authorization or runtime Pool state.
- `services/mcp-pool/src/registry.ts` is an in-memory runtime registry. It may resolve authorized
  capabilities but is not durable catalog or installation authority.
- `packages/connectors/src/mcp-pool.ts` is a profile manifest. Publication or an enabled profile
  entry is not an installation, grant, health check, or execution authorization.

## New shared contract

`packages/contracts/src/mcp-provisioning.ts` defines:

- `mcp-registry-entry.v1`: global server identity, publisher, version, protocol, transport,
  capability manifest reference, trust, provenance and supported binding subjects;
- `mcp-server-instance.v1`: one Platform-, organization-, or user-owned configured instance with
  endpoint, configuration reference, credential reference, authorization, lifecycle, audit and
  optimistic version;
- `mcp-workspace-grant.v1`: workspace access over an existing instance, allowed tools, policy,
  approval and evidence;
- `mcp-discovery-evidence.v1`: protocol, tools, resources, prompts, snapshot hash, state, source
  and observation time;
- `mcp-pool-projection.v1`: caller-scoped entries that can contain only authorized active
  instances, active evidence-backed grants and verified discovery;
- `mcp-provisioning-test.v1`: deterministic user/organization selection and verification depth.

Registration carries no owner or credential. Workspace grants carry no endpoint or credential.
Credential values are never accepted; only bounded references are allowed.

Remote endpoint contracts reject:

- non-HTTPS endpoints;
- embedded usernames or passwords;
- query strings or fragments;
- localhost and local/internal suffixes;
- literal IPv4 and IPv6 addresses.

Runtime DNS resolution, redirect, timeout, response-size and rebinding defenses remain mandatory;
schema validation is not a replacement for runtime SSRF protection.

## Pool admission law

`projectAuthorizedMcpPoolEntry()` returns an entry only when all of the following match:

1. instance, grant and discovery refer to the same instance;
2. instance and grant match the expected tenant;
3. grant matches the expected workspace;
4. instance authorization is `authorized`;
5. instance lifecycle is `active`;
6. workspace grant is `active` with approval evidence;
7. discovery evidence is `verified`;
8. at least one discovered tool is explicitly allowed by the grant.

Registered, configured, discovered, stale, expired, suspended or revoked state alone never enters
the Pool.

## Testing contract

Seeded tests select from published registry entries without changing inventory. Subject scope is
explicitly `user` or `organization`.

Depths:

- `protocol_discovery`;
- `authorized_read_only`;
- `governed_action`.

`governed_action` requires an explicit approval reference. The contract does not invoke a live
endpoint.

## Local verification

The following checks passed against local fixtures and emulated bindings:

- 32 shared contract tests covering universal provisioning, MCP provisioning and inventory parsing;
- the `@spineworkspace/contracts` package build, including declaration generation;
- 84 Gateway registration, inventory, migration, endpoint metadata and deployment-isolation tests;
- Gateway typecheck;
- 27 connector registry, Pool parity and runtime-projection tests;
- four MCP Pool governance-resolution tests and MCP Pool typecheck;
- 116 release planner, owner-schema and schema-publication tests;
- Platform contract validation;
- strict architecture boundaries;
- governed URL literal policy;
- deployment and external-hosting policy;
- Prettier and Git whitespace checks.

These results are contract and local runtime evidence only. No external MCP endpoint, production
binding, provider, DNS route, credential, deployment, rollback or state-changing action was
exercised.

## Remaining implementation

1. Resolve a registration to a published canonical registry resource only when publisher/version
   evidence proves the match; custom endpoints remain `registryResourceId: null`.
2. Have Activation Hub write credential references and authorization state through a
   compare-and-swap operation. Registration and discovery must never infer authorization.
3. Add resources and prompts to the bounded discovery runtime; current inventory persists tools.
4. Implement the dynamic endpoint adapter behind Gateway/Governance/Hermes. Until then, logical
   Pool admission is observable but invocation remains unavailable.
5. Add the four Platform console views using existing navigation and design-system components only
   after the shared Platform readiness gates pass.
6. Run approved user- and organization-scoped live protocol tests and retain evidence.
7. Prove Workbench and Twin consumption, cross-tenant denial and revocation.

## Workbench sequencing

Account Success remains the first reference Workbench, but begins only after the Platform
readiness gates have evidence. It must consume this shared MCP authority rather than add a
domain-specific registry or Pool. Workbench templating starts only after the Account Success
journey has provider readback and reconciliation evidence.
