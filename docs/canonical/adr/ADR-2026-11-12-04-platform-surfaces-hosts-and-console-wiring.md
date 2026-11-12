# ADR-2026-11-12-04: Platform surfaces, seven hosts, and wiring the Console to the platform runtime

**Status:** Accepted (direction). Nothing deployed, moved or re-routed. The three proposals in the first
draft (operator authority, `admin.*` app, `marketplace.*` alias) were confirmed by the founder on 2026-11-12.
**Date:** 2026-11-12
**Decider:** Founder, in four directives on 2026-11-12: the canonical repository instructions, the Console
wiring instructions, the seven-host map, and the parallel workstreams.
**Builds on:**
- [ADR-2026-11-12-03](ADR-2026-11-12-03-platform-repository-and-product-separation.md): this repository is the
  platform; `apps/web` and `apps/marketing` are product apps.
- [ADR-2026-11-04-01](ADR-2026-11-04-01-two-tier-frontends-over-one-gateway.md): the gateway contract is the only
  coupling between a frontend and the platform.
- [ADR-2026-11-12-01](ADR-2026-11-12-01-vercel-connect-organization-installations.md) and
  [ADR-2026-11-12-02](ADR-2026-11-12-02-connection-ownership-modes-and-registry.md): integrations and the
  connection registry.

**Evidence:** [Platform Console wiring matrix](../../operations/platform-console-wiring-matrix.md).

## Context

ADR-2026-11-12-03 settled where code lives. It did not settle which surfaces the platform has, which host
serves each, how the Console reaches platform state, or when the platform counts as complete. The wiring
matrix found:

- The customer Console (`apps/platform`) already reaches the platform only through the Gateway.
- 7 of the 14 Integration Manager capabilities are connected locally; none is live.
- Two Console reads have no runtime handler: `connectors/hosts` and `activation/readiness`.
- Schemas, mappings and the compiled configuration are bundled at build time.
- Capability invocation lives in the product app.
- The operator console (`apps/platform-console`) reads two databases directly. It also has an operator
  authority that differs from the grant the platform enforces.

## Decision

1. **Mission.** The Spine Intelligence Platform is an independently consumable platform for intelligence,
   integration, business context, governance and AI execution. SpineWorkspace is its first-party application
   and is never required for the platform to operate. In repository and architecture documents, the platform
   is named the Spine Intelligence Platform. Code identifiers keep `@spineworkspace/*`. This ADR changes no
   public marketing copy.

2. **Two boards with separate authority.**
   - **Platform Board** (customers): the operational console for the customer's own environment.
     - Overview and health; organizations and environments.
     - Integration Manager, Connector Marketplace and Activation Hub.
     - Configuration Fabric, discovery and schema, mappings and pipelines.
     - Business Context and Entity360; knowledge and continuity.
     - Capabilities and automations; Twin and agents; models and routing.
     - MCP endpoints and clients; API keys and SDKs.
     - Governance, approvals and audit; usage and billing.
   - **Control Board** (authorized operators only):
     - Tenant provisioning and isolation; runtime and infrastructure configuration.
     - Deployment visibility; connector health and execution diagnostics; agent traces.
     - Queue, retry and dead-letter operations; governance and reconciliation diagnostics.
     - Security, access and incidents; cost, capacity and observability.
   - Operator authorization is decided on the server for every operator API. Hiding navigation is not
     authorization. A customer administrator never inherits operator permissions.
   - **One operator authority (confirmed):** the existing Tenants `platform_operators` grant. It is separate
     from membership, expiring, and already enforced by the control console, reconciliation and registry
     review APIs. The identity-database user role that `apps/platform-console` reads is retired.

3. **Seven hosts, one platform.** Hosts are governed entry points, not one frontend each.

   | Host | Responsibility | Owner |
   | --- | --- | --- |
   | `auth.spineworkspace.com` | One Auth: sign-in, SSO, OIDC, sessions, federation, tenant resolution | `apps/auth` (UI), with the Gateway as issuer |
   | `onboarding.spineworkspace.com` | Organization setup, role selection, workspace provisioning, the activation journey | `apps/activation` plus activation services. Activation is a lifecycle capability, not a host |
   | `connector.spineworkspace.com` | Provider authorization, callbacks, refresh, binding state, connectivity tests, all server-side | Connector services. No second Integration Manager UI |
   | `platform.spineworkspace.com` | Platform Board | `apps/platform` (canonical) |
   | `mcp.spineworkspace.com` | Spine Network MCP: host authentication, tool discovery and invocation, tenant-scoped | MCP service (`services/mcp-connector`) |
   | `marketplace.spineworkspace.com` | Catalog of connectors, capabilities, agents, MCP servers and integrations | A host alias of the Console's marketplace route, over the same registries. No second catalog (confirmed) |
   | `admin.spineworkspace.com` | Control Board | `apps/platform-console`, rewired onto Gateway operator APIs; `/control` in `apps/platform` stays until parity (confirmed) |

   - This table is the target. It does not confirm that any host is deployed or wired; the wiring matrix
     records today's owner of each.
   - Before DNS or routing changes, each host is verified for:
     - DNS and routing, TLS, authentication and session exchange;
     - tenant isolation and environment separation;
     - API connectivity, auditability and deployment ownership.
   - Cloudflare routes, application manifests and service contracts are reconciled first.
   - The founder's earlier instruction that `apps/platform-console` is the canonical console is superseded
     by this table: `apps/platform` is the canonical Platform Board. `apps/platform-console` is reconciled as
     the Control Board candidate, not deleted or converted.

4. **One platform access contract for every Console.**
   - A Console's server-side backend-for-frontend calls authenticated platform APIs. Those APIs own tenant
     isolation, business logic and persistence.
   - No Console queries a platform database with privileged credentials. No Console introduces another
     identity system, another tenant authority, or its own database layer.
   - The shared typed client provides:
     - One Auth session exchange, and verified tenant, workspace and user context;
     - role and capability authorization, and typed requests and responses;
     - a correlation ID on every call, and standardized errors;
     - pagination and filtering, and cache invalidation after mutations;
     - execution and reconciliation status.

5. **What counts as wired.**
   - Every view has loading, empty, error, unauthorized, disconnected (or degraded) and success states.
   - A successful HTTP response does not prove wiring. A stored credential does not make a connection healthy.
   - No fabricated record, metric or connector status. No placeholder endpoint is presented as live.
   - Duplicate code is not deleted until its replacement is proven.

6. **Order of work.**
   - **P0:**
     - One Auth → Gateway → Console session.
     - Integration Manager → Activation → Configuration Fabric: the first complete journey.
     - Discovery → Entity360 → governed execution.
   - **P1:** Twin, MCP, capabilities and continuity; Control Board and observability.
   - **P2:** UI consolidation and removal of obsolete shells, only after functional parity.

7. **Completion.** The platform is complete only when an authorized external customer can do all of this
   without installing or opening the Workbench:
   - authenticate through One Auth;
   - resolve organization, tenant, workspace and permissions;
   - configure the environment in the Console;
   - discover and activate authorized integrations, and obtain governed business context;
   - invoke capabilities through APIs or MCP;
   - use Twin within role scope;
   - execute a governed action and inspect results, audit and continuity.

   The end-to-end test is: Auth → Onboarding → Marketplace → Connector activation → Platform configuration →
   Discovery → MCP or capability invocation → Governance → Readback. It is then repeated through an external
   API or MCP client. The Control Board must independently show the same tenant, activation, execution and
   audit state. One real journey is proven before scope expands.

8. **Delivery rules.**
   - Three workstreams: runtime wiring, Console UI/UX, and cross-surface hosts.
   - Shared typed contracts land before parallel UI and backend changes. Contract and design-system changes
     are small and reviewed.
   - UI and runtime work use separate branches or worktrees and never edit the same files concurrently.
   - Validated vertical slices are merged, not large unfinished UI batches.
   - Working functionality is never replaced by a visual placeholder. Nothing is marked complete without
     runtime evidence.
   - Code organization stays: `apps/` for deployable interfaces, `services/` for runtimes, `packages/` for
     libraries and contracts, `infrastructure/` for environments. Nothing moves only because a directory name
     is inconsistent.
   - Before any structural change:
     - inventory apps, services, packages, imports, routes and deployments;
     - name each capability's runtime owner;
     - identify duplicated authentication, configuration, integration and UI code;
     - record cross-boundary dependencies;
     - capture the baseline build, typecheck and tests.
   - After each migration:
     - re-run the package-resolution, architecture and Configuration Fabric checks;
     - re-check identity, tenant isolation and roles, and MCP and API compatibility;
     - re-test connector discovery and activation, and governed read → proposal → approval → execution →
       readback;
     - re-verify production bindings and rollback.

## Conflicts recorded

| Conflict | Resolution |
| --- | --- |
| ADR-2026-09-28-01: "SpineWorkspace is the single identity: brand, product and platform" | Decision 1 overrides it for repository and architecture documents. Public brand copy is unchanged until a separate decision |
| "`apps/platform-console` is canonical" against "`platform.*` is `apps/platform`" | The later seven-host directive governs (decision 3) |
| `auth.*` is the Gateway's OAuth issuer today; the target owner is `apps/auth` | The issuer's endpoints keep working on that host. *Open:* whether the UI shares the host through path routing or the issuer moves |
| `apps/platform-console` reads databases directly | Breaks decision 4. It gets no host until its reads go through Gateway operator APIs |
| Repository rule "continue the open PR" | Work continues on PR #802's head; this session's branch stacks on it |

## Amendment: Lovable is the builder tool (founder, 2026-11-12)

- The founder chose Lovable as the tool in which platform UI is built (project `801cd4e6-…`, published at
  `twinspace.spineworkspace.com`). The platform runtime does not move. It remains this repository's services
  behind the Gateway, consistent with the 5 Nov stack allocation: Workbench in Lovable, web apps on Vercel,
  services on Cloudflare.
- A Lovable build is a platform client under decision 4. It signs in only through the One Auth product
  session, calls the Gateway from server functions only, and keeps no platform state in its own backend.
  The rules and the Gateway contract it builds against are in the
  [Lovable builder contract](../../operations/lovable-builder-contract.md). The same text is set as the
  Lovable project's knowledge.
- That project already holds a parallel implementation: its own sign-in, organization and Spine record
  tables, MCP server, and a local-data Integration Manager. These are **legacy**. They are marked rather
  than deleted, and are retired only after the Gateway-backed replacement is accepted (decision 5).
- `apps/platform` keeps serving `platform.*` until a Lovable-built surface reaches verified parity. Moving
  a host is a separate, verified change (decision 3).

## Not decided here

- The owners of the two disconnected reads (`connectors/hosts`, `activation/readiness`).
- The product repository, carried over from ADR-2026-11-12-03.

## Consequences

- Each Console screen has one verifiable path to its owner. The wiring matrix is the burn-down, and its rows
  rise only with evidence.
- Operator work gains one authority and one data path; the cost is building Gateway operator APIs for what
  the operator console reads directly today.
- Hosts change only after per-host verification, so no live journey is broken by re-routing.
