# 15 — Frontend, Plugin and MCP Testing and Acceptance

**Status:** Active release gate

## Required test layers

1. Contract tests for Discovery, entities, projections, capabilities, approvals,
   marketplace installations, activation states, host/delegated capability
   provenance and normalized errors.
2. Component tests for loading, pending, empty, partial, stale, degraded,
   unauthorized, conflict, approval, failed, revoked and unavailable states.
3. Integration tests for tenant switch, role change, Plugin activation, MCP
   connection, direct connector activation, delegated capability binding, entity
   operations, Four Buttons and governed execution status.
4. Host-sandbox tests for the **IW-Spine-Network Plugin**, including declared
   tool/resource access, bounded widget state, host bridge calls and rejection of
   DOM, cookie, storage or private-app-registry access.
5. MCP compatibility tests proving the exact 19-tool **IW Spine Tools** catalog,
   ordinary text/JSON fallback, optional compatible widgets and **Open
   Workbench** hand-off.
6. End-to-end tests against Development and isolated Customer Zero Platform
   deployments using real identity, Gateway, installation, connector, sync,
   projection, governance and reconciliation paths.
7. Accessibility and responsive checks for desktop, tablet, mobile and embedded
   host surfaces.
8. Reconnect, revoke, uninstall, expired-consent and cross-tenant negative tests
   for both publication lanes.

## Stop-ship criteria

- Browser or Plugin directly calls a database, provider, credential service,
  Hermes or internal MCP Pool.
- A cross-tenant record, installation, cache entry, delegated capability or
  event becomes visible.
- A department/industry selection changes physical storage rather than
  projection configuration.
- Twin executes or writes truth without exact human approval.
- UI reports success before the Platform reports an accepted state.
- Public MCP exposes anything other than the governed exact 19-tool contract.
- Plugin and MCP packages drift in tool names, schemas, annotations, approval
  semantics or tenant behavior.
- The Plugin claims it can scrape or automatically inherit the host's app
  registry or credentials.
- A host-composed session capability is represented as a persistent IntegrateWise
  connection without explicit delegated or direct authority.
- The MCP package lacks functional text/JSON fallback or browser Workbench
  launch.
- Customer Zero activation copies data, credentials, memory, queues, caches,
  evidence or audit history into an external tenant.
- Mock, fake, seeded, deterministic-demo or simulated success appears in
  Customer Zero or Production runtime code.
- A missing Platform contract is converted into an empty or successful Product
  state instead of a truthful failure or unavailable state.
- Browser-supplied tenant, user, role or permission values are treated as
  authoritative.

## Required evidence

Release evidence records:

- build, commit and contract versions;
- publication lane and package version;
- environment and isolated tenant fixture identifiers;
- real installation/activation trace IDs;
- exact MCP tool-list verification;
- Plugin host-sandbox verification;
- direct, delegated and host-composed capability provenance;
- connector hydration and projection evidence;
- approval, execution and reconciliation receipts;
- revoke/uninstall and cross-tenant negative results;
- accessibility report and critical-state screenshots;
- unresolved waivers with owner and expiry.

Customer Zero data or credentials are never copied into an external tenant or
used as release-test fixtures.
