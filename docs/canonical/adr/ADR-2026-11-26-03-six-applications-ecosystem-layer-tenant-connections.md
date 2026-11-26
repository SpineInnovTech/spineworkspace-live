# ADR-2026-11-26-03: Six applications, the repository's ecosystem layer, and tenant-scoped connections

**Status:** Accepted
**Date:** 2026-11-26
**Decider:** Founder. Directions given on 2026-11-26:

- the six-application table;
- the SpineWorkspace ecosystem configuration pack;
- "the repo should have the connectors and MCP marketplace, host connectors, packages, integrations, MCP servers,
  MCP registries, everything the codebase needs to execute, and the secret manager";
- "connectors and MCPs accessible and deployed per tenant or org and not per user";
- the founder's answers, the same day, to the open questions: application moves, organization-wide mailbox and
  calendar, licensing, the private registry, the npm namespace, Perplexity, the secret manager, Descope and stray
  Workers.

**Amends:**

- [ADR-2026-11-26-02](ADR-2026-11-26-02-development-hosting-authority-three-planes.md) decision 4 (which app is the
  Platform console);
- [ADR-2026-11-12-02](ADR-2026-11-12-02-connection-ownership-modes-and-registry.md) decision 2 (connection subject).

**Keeps:**

- ADR-2026-11-26-02 decisions 1–3 and 5–8: three concerns, three planes, Cloudflare hosting, one Workbench runtime,
  deploy markers, the Admin bar, prove one application first;
- ADR-2026-11-12-02 decisions 1 and 3–5: ownership mode, credential references, no role on a connection, honest status.

**Evidence:** [`docs/operations/ecosystem-inventory.md`](../../operations/ecosystem-inventory.md), measured on `main`
at `55cc8117`.

## Context

The repository already holds most of the pieces, but in parallel copies:

- three AI host lists;
- three `server.json` files;
- skills in three places;
- a provider registry and a secrets registry that no longer cover what the code uses;
- connection routes that let each user connect a provider on their own.

The founder asked for one repository that carries the whole ecosystem, and for connectors and MCP servers that belong to
the organization rather than to the individual.

## Decision

1. **Six applications.**

   | Application      | Host                          | Responsibility                                                                                            | Work order |
   | ---------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------- | ---------- |
   | `apps/platform`  | `platform.spineworkspace.com` | Customer Intelligence Platform: configuration, activation, connections, host connections, tenant MCP Pool | Session 1  |
   | `apps/web`       | `app.spineworkspace.com`      | Human Workbench, onboarding and the 13 business domains                                                   | Session 1  |
   | `apps/admin`     | `admin.spineworkspace.com`    | Infrastructure management, publication and operational control                                            | Session 2  |
   | `apps/monitor`   | `monitor.spineworkspace.com`  | Architecture, wiring, flows and runtime evidence; read-only                                               | Session 2  |
   | `apps/marketing` | `spineworkspace.com`          | Product website                                                                                           | Preserve   |
   | `apps/docs`      | `docs.spineworkspace.com`     | Product and developer documentation (Mintlify)                                                            | Preserve   |
   - **`apps/platform` is the customer Platform console.** This replaces ADR-2026-11-26-02 decision 4, under which the
     Lovable app was the console.
   - **The release freeze on `apps/platform` stays until it matches the live Lovable console.** Both deploy to the
     Worker `spineworkspace-platform`. Releasing `apps/platform` today would replace the live site with an older one.
   - **Lovable stops deploying to that Worker** once parity is shown and the freeze is lifted.
   - **`apps/admin` is built from `apps/platform-console`** and the legacy Control Board routes in `apps/platform`.
   - **`apps/monitor` is built from the architecture and estate pages** in `apps/platform`.
   - **The corporate website stays in its own repository.**
   - **Each production hostname has exactly one release authority.** Lovable and this repository never independently
     overwrite the same production application.
   - **Existing deployments are reconciled before anything moves.** No application is moved, renamed or retired until
     that is done. The out-of-plan apps are listed in the inventory with a proposed destination, for decision then.

2. **The repository carries the whole ecosystem, each part with one canonical home.** Existing registries are extended,
   never duplicated.

   | Part                                                  | Canonical home                                                                                                                                          |
   | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | Connectors and MCP Marketplace, external and internal | `packages/connectors` (`marketplace`) served by the Gateway; curation in `config/connectors/`                                                           |
   | Host connectors                                       | `config/hosts/host-adapters.json` (the only host list); the Spine Network MCP in `services/mcp-connector`                                               |
   | Packages                                              | `packages/*`, with the public allowlist in `config/packages/public-packages.json`                                                                       |
   | Integrations for every external tool the code uses    | `config/providers/provider-registry.json`, extended with transports, credential references, consumers and health checks                                 |
   | MCP servers for every tool call                       | `config/capabilities/mcp-global.json`, the global catalog                                                                                               |
   | MCP registries                                        | the global catalog above; the tenant MCP Pool (`services/mcp-pool`) for each tenant; one public `server.json` (`packages/spine-network`)                |
   | What the codebase needs to execute                    | the engineering profile, the rendered agent configurations and one skills location                                                                      |
   | Secret manager                                        | Infisical (`.infisical.json`), with `infrastructure/secrets/registry.yaml` naming every credential, where it lives and who uses it; values never in Git |

   A validation gate fails when the code uses an external service, credential or MCP server that these homes do not
   declare.

3. **Connectors and MCP servers are organization-scoped by default.**
   - An authorized administrator activates a connector or MCP server once for the organization: the tenant, optionally
     narrowed to a workspace.
   - The credential is an organization credential, held by the secret manager or the broker. The connection records only
     a reference to it.
   - Every organization gets its own:
     - connector bindings;
     - isolated tenant MCP Pool;
     - enabled tools and capabilities;
     - credential references and policies;
     - synchronization configuration;
     - usage quotas and audit records.
   - The implementations are shared infrastructure. No Worker or MCP server is provisioned per user.
   - Members inherit the organization's capabilities through One Auth, role, workspace, domain, account scope and the
     provider's own permissions.
   - Every call is still authorized against the caller's identity, membership, capability and operation (ADR-2026-11-12-02
     decision 4).
   - **User-delegated OAuth is used only where it is required.** The default `subject` of a platform-managed connection
     is `organization`.
   - The existing user-subject routes are reconciled to this rule. Each is kept only where user delegation is required,
     and otherwise becomes an organization activation:
     - the Marketplace's `personal-managed` and `personal-key` routes;
     - the per-user HubSpot authorization;
     - Account Success's per-user connector.
   - Connections that live inside a customer's own AI host follow that host's model. Spine stores only the delegation
     reference and authorizes its own capabilities per tenant.
   - **Mailbox and calendar.**
     - The organization activates Google Workspace or Microsoft 365 once.
     - Each user's access follows the actual mailbox, calendar, record and provider permissions. Calendar access uses
       calendar-specific permissions.
     - Organization activation never grants access to every employee's private communications.

4. **Package boundaries.**
   - **Public, Apache-2.0, after a source and dependency licence review:**
     - `@spineworkspace/sdk`, `@spineworkspace/contracts` and `@spineworkspace/connector-contracts`;
     - `@spineworkspace/gateway-sdk`, folded into the SDK if it duplicates it;
     - `@spineworkspace/projection-contracts`, after a security review;
     - `iw-spine-network`, which keeps its existing npm identity.
   - **Private or workspace-only, proprietary:** `@spineworkspace/design-system`, `@spineworkspace/spine-schema` and
     every other package.
   - **Private packages reach external projects only through an authenticated private registry.**
   - **Namespace:** `@spineworkspace`, subject to verifying ownership on npm.
   - **The publish script enforces this.** It refuses anything outside the allowlist, and any public package without a
     licence.
   - **Package boundaries are not npm publications.** Infrastructure, identity, secret-manager, MCP-registry,
     observability, topology, deployment, release, security and evidence modules are reconciled against existing
     packages, using subpath exports where possible. Privileged implementations stay private or workspace-only.

5. **Distribution.**
   - **Spine Network is the one external plugin,** over one remote MCP endpoint: `https://mcp.spineworkspace.com/mcp`.
   - **Developer and Integration bundles are optional.** The Operations bundle is private.
   - **There are no plugins per business domain or per host.**
   - **Every target is tracked through the same states:** defined → built → published or deployed → discoverable →
     installed → authorized → verified.

6. **Engineering MCP.** Perplexity loads on demand in engineering sessions. Its product capability stays discoverable
   through the global catalog.

7. **Domains.** The 13 `BUSINESS_DOMAINS` in `packages/workbench-config` are the domain registry. The configuration
   pack's descriptive names (for example `executive-strategy`) are labels. The existing IDs stay, because routes and
   projections depend on them.

8. **Done means proven.** An integration, connector or MCP server counts as working only with level-6 evidence: an
   authorized operation, end to end, with its trace. Configuration, reachability, an HTTP 401 or a test count is not
   enough.

9. **One secret manager.**
   - Infisical, Cloudflare Worker secrets, CI credentials and provider authorizations are consolidated behind one
     server-side secret-resolution path.
   - Credential scopes stay separate: engineering, platform, runtime, organization and delegated-user.
   - Git holds only references and approved metadata.
   - No credential reaches frontend packages, customer AI hosts or unauthorized coding agents.

10. **Reconcile, never clean up blindly.**
    - Legacy Descope is migrated to One Auth under control, not removed blindly.
    - A stray Worker's ownership, traffic and consumers are established before it is removed.
    - Workers are not deleted, credentials rotated, databases migrated or dependencies upgraded in bulk merely to tidy
      an inventory.

## Consequences

This record ships with the ecosystem and infrastructure inventories, Perplexity on demand and the publication
allowlist. The rest proceeds as consolidation and verification, not new infrastructure, in priority order:

- **P0:**
  - triage the dependency vulnerabilities GitHub reports (52 critical);
  - one working validation and deployment pipeline;
  - Infisical access;
  - one release authority for `platform.spineworkspace.com`;
  - the `hub-controller-api` readiness dependency.
- **P1:**
  - the Admin hostname under version control;
  - disaster-recovery backup proof;
  - stray and undeployed Workers;
  - One Auth in place of Descope;
  - the Bitbucket mirror;
  - verification of the external services that have not been checked live.
- **Throughout:**
  - machine-readable inventories derived from the existing definitions and live discovery, for Admin and Monitor;
  - provider and secret coverage with a validation gate;
  - organization-scoped connections;
  - one host list and one `server.json`.

Live proof needs credentials this repository does not hold:

- an Infisical machine identity;
- a Cloudflare token with Workers Builds permission;
- the `@spineworkspace` npm organization.

## Not decided here

- The destination of `apps/desktop`, `apps/mobile`, `apps/vercel-connect` and `apps/vercel-gateway`, after the
  deployment reconciliation.
- The fate of the six UI packages that no code imports.
- The private registry to use.
- The order in which the remaining Lovable applications adopt the published packages.
