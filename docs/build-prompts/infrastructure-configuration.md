# Spine Workspace Infrastructure Configuration Contract

## Purpose and decision

The user has selected the final stack: customer Workbench through Lovable, Platform and other web applications through Vercel, and authoritative backend services on Cloudflare. Follow [Final stack](final-stack.md). The no-hardcoding requirement applies to implementation coupling, origins, credentials, project/environment bindings and dependency configuration; it does not leave the selected application/service vendors undecided. Use stable contracts and approved adapters within that allocation, with explicit verified cutovers where the existing deployment differs.

This rule applies to product UI, BFFs, shared services, registries, background jobs, tests and the build instructions in this folder. It does not authorize automatic provider switching or unreviewed deployment changes.

## What must be configured

| Concern | Configuration and authority boundary |
|---|---|
| Product and service origins | Environment/host registry supplies validated origins and safe return destinations |
| Service routing | Logical service/operation maps to an approved environment binding or transport adapter |
| Authentication | Trusted server configuration selects approved issuer/client/session adapters and exact validation rules |
| Canonical and operational storage | Logical data responsibility maps to the approved persistence adapter; writer ownership remains explicit |
| Queues, events and schedules | Existing deployment configuration maps logical streams to queues/consumers and approved schedules |
| Object storage, cache and search | Typed contracts resolve approved store/index/cache bindings, retention and scope |
| AI hosts, models and inference | Approved provider/model/capability registry supplies eligible versioned routes and policy |
| Managed business connectors | Versioned manifest, configured credential custodian, account bindings and registered operation adapters |
| Secrets and signing material | Protected secret manager/deployment references resolved only by the authorized runtime |
| Observability and release controls | Existing environment telemetry, build and release configuration, with scoped operator access |

Do not embed production hosts, provider account IDs, tenant IDs, credentials, model IDs or environment-specific binding assumptions in page components or business logic. Do not use browser query parameters or untrusted payloads to select privileged providers, issuers, accounts, destinations or secret references.

## What stays stable

Versioned product contracts, supported protocol semantics, schema validation, logical operation IDs and reviewed security constraints may be explicit in code. A stable API route or compiled adapter is not automatically an infrastructure hardcoding defect. Provider-specific behavior belongs in the approved adapter that owns it, with its limits and conformance tests.

Avoid a generic arbitrary-URL proxy or dynamic code loader as a shortcut to configurability. Configurable does not mean unvalidated. A selected adapter must prove it supports the required authentication, account selection, resource scope, transport, read/write, persistence and readback semantics.

## Configuration lifecycle

1. Resolve the logical service/capability and the intended environment on the server.
2. Load versioned trusted configuration using the existing owner.
3. Validate schema, approved adapter, dependencies, account/resource rules and policy compatibility.
4. Resolve secret references only inside the permitted execution boundary.
5. Bind the operation to relevant configuration/adapter versions.
6. Run or verify the operation through its typed contract.
7. Record source, version, evidence and failure reason without logging secrets.

Configuration may be resolved at deployment, process startup or request time according to the existing architecture. This instruction does not require every setting to be editable in a customer UI. Expose only customer-relevant, authorized choices. Internal infrastructure settings belong to the approved operator/configuration workflow.

## Authentication and migration

Keep the currently configured verified sign-in/session path. The source snapshot described Neon Auth and historical Descope scaffolds; those names are implementation observations. Product permissions and One Auth/One Access contracts remain independent of those vendor names.

A provider migration must explicitly handle issuer/subject identity, sessions, linked identities, membership, callbacks, client grants, security validation, cutover and rollback. Merely changing an environment variable cannot safely perform that migration. Do not accept multiple unrelated issuers as a convenience fallback.

## Storage and runtime migration

Keep canonical business truth, operational continuity, conversational state, evidence/artifacts and caches as distinct responsibilities. Their provider bindings may change through an approved migration while writer authority, tenancy, retention and consistency remain intact. Do not introduce a second writer or silently dual-write because an adapter is configurable.

For runtime relocation, verify protocol support, authenticated service calls, queue delivery, persistence, scheduling, failure semantics and deployment bindings. A currently supported managed authorization route may depend on a particular runtime identity; an alternative must prove equivalent authority rather than borrowing an operator credential.

## Routing and governed execution

Provider or route configuration is not execution permission. Resolve current principal, account, resource and consumer authority independently. A denied operation must not trigger a broader provider/account route. Configuration changes that alter an approved write's target, credentials, account, capability or behavior require the applicable re-plan and approval.

Unknown external outcomes remain unknown until reconciled. A runtime switch cannot hide an uncertain attempt or create a duplicate side effect.

## Missing configuration and user experience

Missing or unsupported configuration produces a typed unavailable/configuration-required result with an actionable owner. Do not substitute a fixture, default production tenant, embedded model, operator login or undeclared fallback provider.

Customers see relevant connection methods, capabilities, account scope and readiness. The UI should not ask them to provision cloud infrastructure for ordinary product use. Operator diagnostics may show safe configuration references and versions, never raw secrets.

## Acceptance checks

- The selected Lovable/Vercel/Cloudflare allocation works through the same typed contracts under explicitly separated test/preview and production configurations. A second infrastructure vendor is not a prerequisite. Where another approved adapter already exists, its separate conformance evidence must not be confused with a mocked transport test.
- Missing provider/endpoint/binding configuration fails explicitly and safely.
- Untrusted input cannot choose a privileged origin, issuer, service binding, account or secret.
- Environment and tenant/account scope survive configuration changes.
- Version changes invalidate stale activation or action authority where required.
- Secrets remain inside the approved server boundary and outside logs, fixtures, URLs and model context.
- Provider-specific behavior remains isolated, versioned and honestly represented in the capability matrix.
- Existing end-to-end flows continue to pass under the selected supported configuration before any migration is released.

## Relationship to the service map

The [service map](service-map.md) preserves concrete code paths and provider facts from the original prompts because implementation still needs an exact connection to the existing repository. Treat those entries as the inspected baseline. The current target allocation is the user-selected Lovable/Vercel/Cloudflare stack. Logical ownership and validated configuration govern how it is implemented; historical baseline names cannot silently change the selected allocation.


## Integration, public-tool and continuity configuration

Apply these rules to [Integration Manager](integration-manager.md), [Spine Tools MCP](spine-tools-mcp.md) and [Continuity Bridge](continuity-bridge-mcp.md). Configure host/provider adapters, registry persistence, Gateway/application origins, transport profiles, callbacks, queues/events, secret references, retention/expiry policies and supported publication profiles through trusted validated settings. Product code implements the logical lifecycle and governance contracts; existing approved infrastructure supplies identity, persistence, event delivery and secrets.

Public tool exposure is a versioned product and authority decision. It must not follow automatically from an adapter being installed, an internal handler being present, a marketplace listing or an SDK flag. Keep the 29-tool base contract, four optional RAG candidates and five private continuity operations separate. Capability semantics and authorization remain enforced when infrastructure providers change.

The inspected Spine Network client has a configurable Gateway origin with a literal production fallback. Treat that fallback as a migration/audit item under this rule: a missing local, preview or tenant configuration must produce a clear blocker instead of silently reaching production. Reconcile approved defaults with environment policy rather than scattering hardcoded endpoints across applications.

MCP/API/event/agent-protocol support requires an implemented adapter and tested authority/return path. A named transport in an architecture document is not evidence that every host supports it. Preserve one logical secured entry and durable business continuity independently of transport-session behavior. See the dedicated component prompts for pinned implementation evidence.


## Implementation under the selected runtime allocation

Lovable owns the customer Workbench build. Vercel owns the remaining web application projects and their application delivery. Cloudflare owns authoritative backend services. Record actual route/project/deployment ownership, including the Workbench hosting target, before a cutover. Keep one serving implementation for each route and preserve the current CircleCI/release policy.

The Vercel app layer may use thin rendering/session/transport adapters. Membership, effective grants, connection lifecycle, capability policy, action approval, execution, ingestion, canonical state, projections and continuity remain with the Cloudflare service owners. Configured external identity, database, model and managed authorization providers retain their explicit role; service placement alone does not migrate their data or credential authority.

For managed connectors with runtime-specific identity requirements, verify a supported Cloudflare-callable adapter path. An unsupported path remains a precise compatibility blocker; broad operator credentials or a duplicate Vercel business backend do not resolve it. Infrastructure-specific integration code is allowed inside the approved adapter, and no generic multi-cloud runtime is required for completion.


## Independent repositories and deployment configuration

Apply [Repository structure](repository-structure.md) in addition to the selected stack. Customer Workbench and Platform have independent source roots, lockfiles, project connections, environment configuration and release records. Grouped support apps and backend services may each keep a bounded internal workspace; the full product must not depend on one root checkout.

Resolve API origins and cross-application destinations through each environment's trusted configuration. Preserve current One Access authority, callback/resource audiences and Work/context references across deployments. Repository separation does not require separate databases, identity providers, tenant models or credential copies.

Publish client-safe versioned schemas/SDKs from the backend contract owner and frontend-only design artifacts from their recorded UI owner. If a builder cannot access a selected private package, use a reproducible generated snapshot from a pinned artifact until a supported package path is verified. Do not expose registry tokens in browser code or import service implementation packages as a dependency shortcut.

Replace references to old root scripts, workspace paths and package aliases with dependencies contained in the target repository or deliberate released artifacts. Clean-checkout builds are required for the two primary frontends. Preserve dependency-aware checks for grouped apps/services and the existing production promotion policy. A repository/project link alone is not evidence that callbacks, contracts or runtime bindings have migrated.
