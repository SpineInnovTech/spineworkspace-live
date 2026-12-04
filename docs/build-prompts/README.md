# Spine Workspace Component Build Documents

## What this set contains

This folder preserves all five complete build specifications already supplied and adds dedicated Integration Manager, Spine Tools MCP and Continuity Bridge specifications. It now contains thirteen component build documents and eight shared/index documents: twenty-one Markdown files, plus one machine-readable Platform page/operation manifest. The documents contain the full applicable requirements, UI/page coverage, contracts, service ownership, workflows, implementation order, acceptance gates and copy-ready implementation instructions.

The final stack decision is applied throughout: customer Workbench through Lovable; Platform and other web application surfaces through Vercel; authoritative backend services on Cloudflare. Implementation still uses validated configuration for origins, credentials, environment bindings and approved dependencies. Read [Final stack](final-stack.md) first; it supersedes earlier builder/runtime allocations.

## Start here

1. Read the [four-project ownership list and repository structure](repository-structure.md), [Final stack](final-stack.md) and [Shared platform contracts](shared-platform-contracts.md).
2. Read [Infrastructure configuration](infrastructure-configuration.md).
3. Select the component document below and its relevant [service mappings](service-map.md).
4. Give those documents to the builder as one task context. Reconcile the existing checkout and deployment bindings before implementing.
5. Complete one bounded end-to-end proof early, then close every in-scope page/operation acceptance gate. The first proof does not establish full Platform completion.

## Component documents

| Component | Document | Scope |
|---|---|---|
| Platform | [platform.md](platform.md) | Full customer Platform catalogue: 42 page contracts across nine groups, explicit actions/owners/lifecycle/evidence, separate project ownership |
| Platform Console | [platform-console.md](platform-console.md) | Internal operations, tenant-safe diagnostics, runtime, registries, releases, incidents and capacity |
| One Auth | [one-auth.md](one-auth.md) | Sign-in, signup, recovery, membership selection, host consent and secure continuation |
| One Access | [one-access.md](one-access.md) | Personal identity, memberships, roles, sessions, hosts, grants, consent and access history |
| One Access Console | [one-access-console.md](one-access-console.md) | Operator access policy, clients, grants, publication audience, revocation and diagnostics |
| Twin Workbench | [twin-workbench.md](twin-workbench.md) | Shared Human/Twin Application and Canvas modes, business context, Work, proposals, execution and continuity |
| MCP Marketplace | [mcp-marketplace.md](mcp-marketplace.md) | Catalogue, installations, protocol readiness, governed invocation and Spine Network distribution |
| Connector Marketplace | [connector-marketplace.md](connector-marketplace.md) | Business-provider discovery, account reuse, setup, Connected Tray and readiness |
| Managed Connectors | [managed-connectors.md](managed-connectors.md) | Account bindings, authorization runtime, reads, sync, events, governed actions and revocation |
| Activation Hub | [activation-hub.md](activation-hub.md) | Resumable desired-to-active verification and useful first context |
| Integration Manager | [integration-manager.md](integration-manager.md) | Shared connected-estate control plane: hosts, accounts, bindings, eligible-route coordination, sync, activation and recovery |
| Spine Tools MCP | [spine-tools-mcp.md](spine-tools-mcp.md) | Permission-filtered public semantic tools for context, Work, knowledge and governed action preparation |
| Continuity Bridge | [continuity-bridge-mcp.md](continuity-bridge-mcp.md) | Transport-independent scoped context exchange, Work continuity, handoff and outcome return; MCP is one adapter |

## Shared documents

| Document | Purpose |
|---|---|
| [repository-structure.md](repository-structure.md) | Separate Workbench and Platform repositories, grouped supporting apps, backend source, versioned contracts and migration gates |
| [final-stack.md](final-stack.md) | Final Lovable/Vercel/Cloudflare allocation, frontend/service boundaries, cross-layer delivery and acceptance |
| [shared-platform-contracts.md](shared-platform-contracts.md) | Architecture, isolation, shared Twin/Workbench, governance, memory, delivery and precedence |
| [infrastructure-configuration.md](infrastructure-configuration.md) | Provider-independent logical contracts, trusted configuration, approved adapters and migration boundaries |
| [service-map.md](service-map.md) | Every previously supplied detailed service/route/state/return-path map |
| [coverage-map.md](coverage-map.md) | Complete original-section-to-document mapping and source provenance |
| [platform-completeness.md](platform-completeness.md) | Audit findings, complete Platform scope, B/IM crosswalks and full-release coverage gates |
| [platform-page-manifest.json](platform-page-manifest.json) | 42-page target operation ledger; actual handlers/writers/bindings and runtime proof remain explicit implementation work |

## How the split works

Customer and operator surfaces have different ownership and permissions. Platform Console and One Access Console remain distinct even when they share an operator identity. Connector Marketplace owns discovery/setup; Integration Manager coordinates the shared connection lifecycle and connected estate; Managed Connectors owns the approved account-bound runtime. Spine Tools is the public semantic capability surface. Continuity Bridge exchanges scoped context and outcome evidence across sessions and authorized targets. Activation Hub reports achieved readiness using the existing service owners.

Shared requirements can appear in more than one component document so a builder can understand the relevant boundary. Their authority remains the shared contract and the actual owning service. Do not create a second registry, identity system, canonical store, approval record or Twin because a component document mentions that dependency.

Stable page and operation identifiers from the source specifications are preserved. Logical UI routes are target routes unless the source explicitly identifies an observed handler. Source inventory, environment configuration and live-runtime verification are separate evidence classes.

## Recommended implementation dependency order

Establish shared authority, infrastructure configuration and the exact service map first. Complete One Auth/One Access entry and tenant resolution, then Integration Manager bindings and Platform configuration/activation. Prove one host using permitted Spine context and its real eligible native or managed capabilities. Complete one exact-plan human approval, execution, provider readback and reconciliation, then resume the same Work after interruption. Expand marketplace/provider coverage and operator recovery next. Add cross-host transfer after target authorization and a supported delivery adapter are proven. This dependency order allows parallel UI work once contracts and owners are agreed.

## Source baseline and scope

This is a documentation consolidation of the earlier prompts plus the requested Integration Manager/Spine Tools/Continuity Bridge correction, with the configuration instruction applied throughout. The three new specifications were checked against repository commit 94e93a1e124790dd3226dec4278fc0b074cb1b54 and the ratified Spine Tools/Bridge ADR. The pinned baseline matches the earlier prompts. Implementation and deployment status must be revalidated during a build; documentation presence does not certify that a feature is live.

Keep this folder as the master build-prompt pack. Each target repository receives its relevant component prompts and the shared decisions/contracts; the pack does not require all source code to live in one repository. The companion ZIP preserves the `docs/build-prompts/` layout. Full original specifications and every section's destination are linked from [Coverage and sources](coverage-map.md).


## How to use the three new specifications

Give a builder the shared contracts and infrastructure configuration first, then the relevant component prompt and its service-map rows. The Integration Manager prompt includes twelve customer page areas and twelve mapped operations. The Spine Tools prompt records the 29-tool base contract and its approval/intake restrictions. The Bridge prompt separates context projection, delivery, checkpoints, execution packages and Workbench UI handoffs.

One logical secured entry does not require another public MCP server for every component. Internal management dispatch, private MCP Pool routing and the five internal continuity operations remain behind their approved authority boundaries. Protocol connectivity does not imply visibility into a host's other tools or conversations.


## Final stack decision

The customer Workbench, including Application Mode, Canvas Mode and the one role-aware Twin experience, belongs to the Lovable workstream. Platform, Platform Console, access screens, Integration Manager, marketplaces and Activation Hub belong to the Vercel application workstream. Authoritative Gateway, access, integration, context, projection, Twin orchestration, governance, execution, MCP and continuity operations belong to Cloudflare services.

Keep the approved identity provider, data stores, model providers and managed credential custodians explicitly configured. Selecting Cloudflare for service runtime does not itself migrate those dependencies. Record the exact Workbench production hosting target in the deployment manifest. This documentation update establishes the target allocation; it does not certify migration or deployment.


## Repository and project allocation

Use four primary source boundaries: `spineworkspace-workbench` for the standalone Lovable customer Workbench, `spineworkspace-platform` for the standalone Vercel customer Platform, `spineworkspace-support-apps` for the smaller Vercel access/console/docs applications, and `spineworkspace-services` for the Cloudflare backend. These are proposed target names; the existing backend/source repository may be retained during extraction.

Integration Manager, customer marketplaces and Activation Hub are Platform modules. Auth/access and operator consoles can share supporting-app source while retaining their app/permission boundaries. The two primary frontends must build from independent checkouts and consume versioned frontend-safe contracts. No product-wide workspace dependency should reconnect their builds.

The dedicated repository specification includes source-to-target mapping, shared artifact ownership, Lovable/Vercel project integration constraints, independent CI/release rules and migration acceptance. The source repositories have not been split by this documentation update.


## Platform completeness revision

The master Platform prompt now defines PL01–PL42 in nine grouped navigation areas. B01–B14 remain broad compatibility/coverage identifiers; IM01–IM12 map to canonical Platform records. Dedicated model/agent/package/signal, schema/mapping/quality, retrieval/memory/continuity, operating-model metrics, lifecycle and developer controls are included. Each page defines actions, authority, owner families, lifecycle return, failure behavior and acceptance evidence.

Use the full Platform document with its JSON ledger and service map. The new audit distinguishes documentation coverage from source/environment/runtime verification. All actual operation mappings must be resolved in the build. A partial implementation must list its exclusions; the first vertical proof cannot stand in for full catalogue completion.
