# Spine Workspace Build Prompt Coverage and Sources

This map accounts for every top-level section in the five full prompts already supplied. Sections with shared rules may appear in several component documents so that each remains usable. Combined mission sections were adapted into component-specific purpose/instruction sections. All original source files remain available at their existing links.

## Changes made during consolidation

- Split customer Platform, internal Platform Console and Activation Hub into dedicated build documents.
- Split One Auth, One Access and One Access Console into dedicated build documents.
- Kept the complete Twin Workbench and MCP Marketplace requirements.
- Split Connector Marketplace UI/setup from Managed Connectors runtime while retaining their shared contracts.
- Preserved every service map and stable page/operation identifier.
- Corrected early Platform Descope assumptions using the later One Access source baseline; no provider migration is instructed.
- Applied the latest infrastructure-configuration instruction to every component. Existing provider names remain labelled source evidence.
- Removed inherited heading numbers where they no longer fit component boundaries; retained requirement identifiers, links and source provenance.


## Platform and Platform Console

Source: [SpineWorkspace_Platform_Build_Prompt.md](https://chatgpt.com/library?file_id=libfile_341c5dd804f88191b06ace386f4f2a41&account_id=personal)  
Source SHA256: `36b1a4f6ec925e4bde8666e918c1196b0a92b47d7ce39f0c7d987ae83ab1c8c0`

| Original section | Component or shared destination |
|---|---|
| 1. Mission and required outcome | [platform-console](platform-console.md), [platform](platform.md) |
| 2. Inspect the existing project before changing its structure | [platform-console](platform-console.md), [platform](platform.md) |
| 3. Product model and non-negotiable architecture | [platform-console](platform-console.md), [platform](platform.md) |
| 4. Audience and authorization model | [platform-console](platform-console.md), [platform](platform.md) |
| 5. Visual system and application shell | [platform-console](platform-console.md), [platform](platform.md) |
| 6. Navigation and routing rules | [platform-console](platform-console.md), [platform](platform.md) |
| 7. Platform Board pages | [activation-hub](activation-hub.md), [platform](platform.md) |
| 8. Platform Console pages | [activation-hub](activation-hub.md), [platform-console](platform-console.md) |
| 9. Shared interaction and component requirements | [platform-console](platform-console.md), [platform](platform.md) |
| 10. One Auth, Workbench, and channel handoffs | [platform-console](platform-console.md), [platform](platform.md) |
| 11. Typed contracts and API adapter layer | [activation-hub](activation-hub.md), [platform-console](platform-console.md), [platform](platform.md) |
| 11A. Mandatory service ownership and wiring map | [activation-hub](activation-hub.md), [platform-console](platform-console.md), [platform](platform.md), [service-map](service-map.md) |
| 12. State, freshness, and failure behavior | [activation-hub](activation-hub.md), [platform-console](platform-console.md), [platform](platform.md) |
| 13. Governed changes and verified execution | [platform-console](platform-console.md), [platform](platform.md) |
| 14. Required connected workflows | [platform-console](platform-console.md), [platform](platform.md) |
| 15. Fixtures, previews, and honest implementation status | [activation-hub](activation-hub.md), [platform-console](platform-console.md), [platform](platform.md) |
| 16. Implementation sequence | [platform-console](platform-console.md), [platform](platform.md) |
| 17. Meaningful verification and acceptance criteria | [activation-hub](activation-hub.md), [platform-console](platform-console.md), [platform](platform.md) |
| 18. Definition of done and delivery report | [platform-console](platform-console.md), [platform](platform.md) |
| Source context for this prompt | [platform-console](platform-console.md), [platform](platform.md) |

## One Auth and One Access

Source: [SpineWorkspace_One_Access_Build_Prompt.md](https://chatgpt.com/library?file_id=libfile_d1849e000ef881918f7b1fcc46e187bb&account_id=personal)  
Source SHA256: `ca8dea8a863afbe1d25b41c8be6930d8a0005de968a4f72891c063cc59b7262d`

| Original section | Component or shared destination |
|---|---|
| 1. Mission and required outcome | [one-access-console](one-access-console.md), [one-access](one-access.md), [one-auth](one-auth.md) |
| 2. Product boundaries and ownership | [one-access-console](one-access-console.md), [one-access](one-access.md), [one-auth](one-auth.md) |
| 3. Current repository baseline and provider decision | [one-access-console](one-access-console.md), [one-access](one-access.md), [one-auth](one-auth.md) |
| 4. Inspect before implementing | [one-access-console](one-access-console.md), [one-access](one-access.md), [one-auth](one-auth.md) |
| 5. Authority model and invariants | [one-access-console](one-access-console.md), [one-access](one-access.md), [one-auth](one-auth.md) |
| 6. Information architecture and visual system | [one-access-console](one-access-console.md), [one-access](one-access.md), [one-auth](one-auth.md) |
| 7. One Auth entry pages and journeys | [one-auth](one-auth.md) |
| 8. One Access self-service pages | [one-access](one-access.md) |
| 9. One Access Console pages | [one-access-console](one-access-console.md) |
| 10. Typed access contracts | [one-access-console](one-access-console.md), [one-access](one-access.md), [one-auth](one-auth.md) |
| 11. State and interaction behavior | [one-access-console](one-access-console.md), [one-access](one-access.md), [one-auth](one-auth.md) |
| 12. Mandatory service ownership and wiring map | [one-access-console](one-access-console.md), [one-access](one-access.md), [one-auth](one-auth.md), [service-map](service-map.md) |
| 13. Session, protocol and security requirements | [one-access-console](one-access-console.md), [one-access](one-access.md), [one-auth](one-auth.md) |
| 14. Handoffs and propagation into Platform and Workbench | [one-access-console](one-access-console.md), [one-access](one-access.md), [one-auth](one-auth.md) |
| 15. Required connected workflows | [one-access-console](one-access-console.md), [one-access](one-access.md), [one-auth](one-auth.md) |
| 16. Fixtures, unavailable states and compatibility cleanup | [one-access-console](one-access-console.md), [one-access](one-access.md), [one-auth](one-auth.md) |
| 17. Implementation order | [one-access-console](one-access-console.md), [one-access](one-access.md), [one-auth](one-auth.md) |
| 18. Verification and acceptance gates | [one-access-console](one-access-console.md), [one-access](one-access.md), [one-auth](one-auth.md) |
| 19. Definition of done and delivery report | [one-access-console](one-access-console.md), [one-access](one-access.md), [one-auth](one-auth.md) |
| 20. Sources and evidence scope | [one-access-console](one-access-console.md), [one-access](one-access.md), [one-auth](one-auth.md) |

## Twin Workbench

Source: [SpineWorkspace_Twin_Workbench_Build_Prompt.md](https://chatgpt.com/library?file_id=libfile_3f4a503936fc8191b4ee3b4639eac986&account_id=personal)  
Source SHA256: `7311aa78a91901aa56785891ba5e34e4e74f397f34e1e61fcaf5b82a0104a03c`

| Original section | Component or shared destination |
|---|---|
| 1. Mission and required outcome | [twin-workbench](twin-workbench.md) |
| 2. Product ownership and invariants | [twin-workbench](twin-workbench.md) |
| 3. Evidence baseline and implementation starting point | [twin-workbench](twin-workbench.md) |
| 4. Shared shell, information architecture and modes | [twin-workbench](twin-workbench.md) |
| 5. Existing 17-facet coverage matrix | [twin-workbench](twin-workbench.md) |
| 6. Business context, domains and goals | [twin-workbench](twin-workbench.md) |
| 7. Canvas Mode: durable collaborative work | [twin-workbench](twin-workbench.md) |
| 8. Bounded context and Twin reasoning | [twin-workbench](twin-workbench.md) |
| 9. Agent hierarchy, delegation and sentinels | [twin-workbench](twin-workbench.md) |
| 10. Canonical Work, plans and verified completion | [twin-workbench](twin-workbench.md) |
| 11. Memory, continuity and handoff | [twin-workbench](twin-workbench.md) |
| 12. Communications and human intervention | [twin-workbench](twin-workbench.md) |
| 13. Complete service and transport map | [service-map](service-map.md), [twin-workbench](twin-workbench.md) |
| 14. Surface-to-command implementation ledger | [service-map](service-map.md), [twin-workbench](twin-workbench.md) |
| 15. Adaptive behavior, reliability and interface quality | [twin-workbench](twin-workbench.md) |
| 16. Implementation sequence | [twin-workbench](twin-workbench.md) |
| 17. Acceptance gates and meaningful verification | [twin-workbench](twin-workbench.md) |
| 18. Required implementation deliverables | [twin-workbench](twin-workbench.md) |
| 19. Source index and evidence precedence | [twin-workbench](twin-workbench.md) |

## MCP Marketplace

Source: [SpineWorkspace_MCP_Marketplace_Plan.md](https://chatgpt.com/library?file_id=libfile_a6204fcd36fc8191b2a8521f79dab589&account_id=personal)  
Source SHA256: `8f6001631a9d5e73deb988ea85941db962fd234cbed0fc329269c6fe68d4ca88`

| Original section | Component or shared destination |
|---|---|
| 1. Product decision | [mcp-marketplace](mcp-marketplace.md) |
| 2. Product and surface ownership | [mcp-marketplace](mcp-marketplace.md) |
| 3. Scope and catalogue taxonomy | [mcp-marketplace](mcp-marketplace.md) |
| 4. What the repository already contains | [mcp-marketplace](mcp-marketplace.md) |
| 5. User journeys and screens | [mcp-marketplace](mcp-marketplace.md) |
| 6. Logical architecture and complete service mapping | [mcp-marketplace](mcp-marketplace.md), [service-map](service-map.md) |
| 7. Core records and manifest | [mcp-marketplace](mcp-marketplace.md) |
| 8. Lifecycle and readiness rules | [mcp-marketplace](mcp-marketplace.md) |
| 9. Consent, grants and managed connections | [mcp-marketplace](mcp-marketplace.md) |
| 10. Governed invocation and evidence | [mcp-marketplace](mcp-marketplace.md) |
| 11. Protocol, trust and supply-chain work | [mcp-marketplace](mcp-marketplace.md) |
| 12. External distribution of Spine Network | [mcp-marketplace](mcp-marketplace.md) |
| 13. Delivery plan and dependency order | [mcp-marketplace](mcp-marketplace.md) |
| 14. Customer-zero proof and launch gates | [mcp-marketplace](mcp-marketplace.md) |
| 15. Operations, analytics and commercial model | [mcp-marketplace](mcp-marketplace.md) |
| 16. Decisions to settle in Phase 0 | [mcp-marketplace](mcp-marketplace.md) |
| 17. Evidence and companion documents | [mcp-marketplace](mcp-marketplace.md) |

## Connector Marketplace and Managed Connectors

Source: [SpineWorkspace_Connector_Marketplace_and_Managed_Connectors_Plan.md](https://chatgpt.com/library?file_id=libfile_ca4ae600a79081918aaad833105de9a5&account_id=personal)  
Source SHA256: `b9badca9dd49068cc9676e5836ee867e899152100bf0cb068e5704b022056873`

| Original section | Component or shared destination |
|---|---|
| 1. Product decision | [connector-marketplace](connector-marketplace.md), [managed-connectors](managed-connectors.md) |
| 2. Product boundaries | [connector-marketplace](connector-marketplace.md), [managed-connectors](managed-connectors.md) |
| 3. Connection methods and the managed-connector policy | [connector-marketplace](connector-marketplace.md), [managed-connectors](managed-connectors.md) |
| 4. Four independent readiness dimensions | [activation-hub](activation-hub.md), [connector-marketplace](connector-marketplace.md), [managed-connectors](managed-connectors.md) |
| 5. Customer journeys | [connector-marketplace](connector-marketplace.md), [managed-connectors](managed-connectors.md) |
| 6. UI and navigation specification | [connector-marketplace](connector-marketplace.md) |
| 7. Definitions, accounts, intents and bindings | [connector-marketplace](connector-marketplace.md), [managed-connectors](managed-connectors.md) |
| 8. Connector definition manifest | [connector-marketplace](connector-marketplace.md), [managed-connectors](managed-connectors.md) |
| 9. Service ownership and implementation mapping | [activation-hub](activation-hub.md), [connector-marketplace](connector-marketplace.md), [managed-connectors](managed-connectors.md), [service-map](service-map.md) |
| 10. Managed provider runtime and deployment boundary | [managed-connectors](managed-connectors.md) |
| 11. Authorization and activation lifecycle | [activation-hub](activation-hub.md), [connector-marketplace](connector-marketplace.md), [managed-connectors](managed-connectors.md) |
| 12. Reads, synchronization and incoming events | [managed-connectors](managed-connectors.md) |
| 13. Governed provider actions | [managed-connectors](managed-connectors.md) |
| 14. Pause, disconnect, revocation and offboarding | [connector-marketplace](connector-marketplace.md), [managed-connectors](managed-connectors.md) |
| 15. Provider coverage and onboarding strategy | [connector-marketplace](connector-marketplace.md), [managed-connectors](managed-connectors.md) |
| 16. Repository baseline and concrete implementation gaps | [connector-marketplace](connector-marketplace.md), [managed-connectors](managed-connectors.md) |
| 17. Delivery sequence and release gates | [activation-hub](activation-hub.md), [connector-marketplace](connector-marketplace.md), [managed-connectors](managed-connectors.md) |
| 18. Acceptance gates | [activation-hub](activation-hub.md), [connector-marketplace](connector-marketplace.md), [managed-connectors](managed-connectors.md) |
| 19. Operations, usage and product measures | [connector-marketplace](connector-marketplace.md), [managed-connectors](managed-connectors.md) |
| 20. Copy-ready build brief | [managed-connectors](managed-connectors.md) |
| 21. Sources and interpretation | [connector-marketplace](connector-marketplace.md), [managed-connectors](managed-connectors.md) |


## Requested extension: Integration Manager, Spine Tools and Continuity Bridge

The original five-source coverage tables above remain intact: all 97 original top-level source sections retain their destinations. This extension adds three dedicated build prompts and cross-component handoffs. It does not claim that the new text appeared verbatim in the original five specifications.

| Added requirement | Primary build document | Coordinated changes |
|---|---|---|
| Dedicated Integration Manager control plane | [integration-manager.md](integration-manager.md) | Platform, Platform Console, both marketplaces, Managed Connectors, access, Activation Hub, shared contracts and service map |
| Host estate observations and exact account/binding reuse | [integration-manager.md](integration-manager.md) | Non-authoritative discovery separated from current grants, route eligibility, ingestion and persistence |
| Public Spine Tools semantic surface | [spine-tools-mcp.md](spine-tools-mcp.md) | 29-tool server/base-client parity; four optional RAG candidates and five internal continuity operations kept separate |
| Human approval and observation intake boundaries | [spine-tools-mcp.md](spine-tools-mcp.md) | Workbench interactive approval and queued/non-canonical host observation semantics |
| Transport-independent Continuity Bridge | [continuity-bridge-mcp.md](continuity-bridge-mcp.md) | Single logical secured entry; supported MCP/API/event/agent adapters without duplicate authority |
| Context, checkpoint, causal Work operation, execution package and UI session | [continuity-bridge-mcp.md](continuity-bridge-mcp.md) | Distinct preparation/delivery/resume/approval/execution/readback states and owning contracts |
| Complete one-host workflow before optional cross-host transfer | All three dedicated prompts | Revised implementation order and meaningful end-to-end acceptance evidence |
| Configuration instead of fixed infrastructure tools | [infrastructure-configuration.md](infrastructure-configuration.md) | Trusted logical bindings, approved adapters, current client-origin fallback audit and explicit missing configuration |

The extended set, including the subsequent final-stack decision below, contains thirteen component specifications and seven shared/index documents, for twenty Markdown files. The ZIP retains the `docs/build-prompts/` layout. The original document identities are preserved when saving this revision.

### Evidence and precedence for the extension

The latest user request identifies Integration Manager as missing and asks how Spine Tools MCP and Continuity Bridge MCP affect the platform. The existing source baseline was rechecked at commit `94e93a1e124790dd3226dec4278fc0b074cb1b54`. No live authenticated host flow, provider action, production deployment or package publication was performed for this documentation work.

- [Earlier host-continuity architecture discussion](https://chatgpt.com/library?file_id=libfile_33570ed528bc81918912a981ded3d00a&account_id=personal): the product objective includes each host completing useful Work within its own authorized environment; the single-host proof precedes optional cross-host transfer.
- [Ratified Spine Tools/Bridge ADR](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/docs/canonical/adr/ADR-2026-10-08-04-iw-spine-tools-and-iw-continuity-bridge.md): semantic surface versus transport-independent continuity, shared authority and distinct canonicalization paths. Its historical tool-count snapshot is superseded by the inspected exported arrays for current parity.
- [Management service](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/integration-management-mcp/src/index.ts) and [Worker](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/integration-management-mcp/src/worker.ts): actual route inventory, metadata boundaries and ingress/durability audit items.
- [Public/internal handlers](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/mcp-connector/src/continuity-bridge.ts) and [client exports](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/spine-network/src/index.ts): current tool parity, candidate flag, approval continuation and observation intake behavior.
- [Context boundary](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/mcp-connector/src/context-boundary.ts), [cross-host contracts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/contracts/src/platform/cross-host-continuity.ts), [execution handoff](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/types/src/handoff.ts) and [Workbench handoff](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/twin-handoff.ts): existing object distinctions and realistic implementation limits.
- [MCP architecture, version 2025-11-25](https://modelcontextprotocol.io/specification/2025-11-25/architecture) and [current architecture documentation](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture): host/server boundaries and protocol-version differences. Protocol state is separate from durable business continuity.

The historical Integration Manager MDX page contains superseded implementation assumptions and is explicitly marked historical. It is cited only for lineage in the dedicated prompt. Current user instructions, the shared contracts, the canonical ADR and verified current source take precedence over those historical claims.


## Final stack allocation — 5 November 2026

The user's latest instruction assigns customer Workbench to Lovable, Platform and other web application surfaces to Vercel, and authoritative backend services to Cloudflare. [final-stack.md](final-stack.md) records the decision, its precedence, the surface/service matrix, cross-layer request/return contracts, configuration rules and acceptance gates.

All thirteen component prompts now identify their assigned application/build owner and Cloudflare service boundary. The index, shared contracts, infrastructure configuration and service map are aligned. The current infrastructure vendors are selected while origins, credentials and environment bindings remain configurable. The previous optional second-provider test has been replaced with verification of the selected stack and separated environment configurations.

The original five-source section coverage and the Integration Manager/Spine Tools/Bridge extension remain intact. This new decision is sourced to the current conversation, not to a claimed repository change or live deployment. Exact project routing and the Lovable Workbench production host remain recorded deployment configuration; native client packaging and existing managed infrastructure dependencies are not silently migrated by the web/service allocation.

The pack now contains twenty Markdown documents under `docs/build-prompts/`, including the repository decision below. The existing file identities and ZIP identity are preserved for this revision.


## Separate repository/project decision — 5 November 2026

The latest user instruction requires customer Workbench and Platform to be separate projects/repositories, with smaller applications allowed to share source. [repository-structure.md](repository-structure.md) translates that into four primary boundaries: Workbench, Platform, supporting apps and Cloudflare services. Repository names are proposed targets; no repository creation, source extraction or deployment is claimed.

All thirteen component prompts now identify canonical frontend/backend source ownership. Integration Manager, customer marketplaces and Activation Hub are Platform modules; access screens and operator consoles belong to supporting apps. Their backend authority remains in the services repository. The final stack, shared contracts, configuration rules and service map are updated without removing the original source-section coverage.

The new specification includes standalone dependency closure, versioned API/client/design artifacts, clean-checkout builds, source-to-target migration inventory, per-repository CI/release ownership, callback/authority continuity and end-to-end acceptance. No extra shared-code repository or repository per Worker is required initially.

Current vendor integration guidance was checked against [Lovable Git integration](https://docs.lovable.dev/integrations/github), [Vercel projects](https://vercel.com/docs/projects) and [Vercel grouped application builds](https://vercel.com/docs/monorepos). The technical integration facts are cited in the repository specification; target grouping is an architectural decision from this conversation.


## Customer Platform completeness expansion — 5 November 2026

The original Platform source sections above remain accounted for. The master [Platform prompt](platform.md) now expands its fourteen broad page groups into 42 page contracts, with detailed control/owner/lifecycle/failure/evidence requirements and a [machine-readable target manifest](platform-page-manifest.json). Shared interaction, API, state, governance, workflow, verification and source requirements remain in the main prompt. Old paths and group IDs are retained as provenance/compatibility inputs where appropriate.

| Legacy group | Expanded canonical pages |
|---|---|
| B01 Overview | PL01, PL02 |
| B02 Organization & Access | PL03, PL04, PL05, PL06, PL07, PL38, PL39, PL40 |
| B03 Connected Environment | PL09, PL10, PL11, PL12, PL13, PL15, PL24, PL41 |
| B04 Configuration | PL08, PL17, PL33 |
| B05 Activation Hub | PL14 |
| B06 Capabilities & Extensions | PL12, PL13, PL15, PL16, PL17, PL18, PL19, PL20, PL23 |
| B07 Business Context | PL03, PL04, PL22, PL23, PL24, PL25, PL30, PL39 |
| B08 Knowledge & Memory | PL26, PL27, PL28, PL38 |
| B09 Automation & Pipelines | PL18, PL28, PL29, PL30, PL31 |
| B10 Governance | PL06, PL32, PL33, PL34 |
| B11 Adaptation | PL20, PL21 |
| B12 Health & Usage | PL02, PL20, PL25, PL31, PL34, PL35, PL36 |
| B13 Billing & Settings | PL08, PL36, PL37, PL38, PL42 |
| B14 Developer Access | PL07, PL10, PL13, PL15, PL28, PL40, PL41, PL42 |

Integration Manager IM01–IM12 is mapped to canonical Platform records in the main document and its dedicated component prompt. [platform-completeness.md](platform-completeness.md) records the specification gaps and closure criteria. The supplied standalone [01-platform-board(1).md](https://chatgpt.com/library?file_id=libfile_e8a91961448c8191a25847f0d7f853cc&account_id=personal) is a comparison source; it remains unchanged. Its old shared-frontend and fixed-domain wording is superseded by the current repository/domain decisions.

No current runtime completeness is claimed by this source-coverage update. Every actual route, writer, binding, permission and outcome must be verified during implementation.

The exact four-project build list, including each UI module and its backend owner, is maintained in [repository-structure.md](repository-structure.md).
