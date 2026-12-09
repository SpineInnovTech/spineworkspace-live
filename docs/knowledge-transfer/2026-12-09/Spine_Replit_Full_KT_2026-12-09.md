# Full Knowledge Transfer to Replit
## Spine Platform and Spine Workspace

**Prepared for:** Nirmal Prince, Founder, Spine InnovTech  
**Handover date:** 9 December 2026, Asia/Kolkata  
**Purpose:** Transfer product, architecture, implementation context and the continuation sequence to the existing Replit project.  
**Verification boundary:** This package consolidates saved specifications, supplied conversation decisions and historical implementation reports. It is not a current Git audit, production audit, source-code export, database backup or deployment.

---

## 0. How to use this handover

Read this document before making architectural changes. Read Replit_First_Session_Runbook.md next, then use Acceptance_Matrix.csv to record proof. Domain_Screen_Inventory.csv contains all 296 domain-specific target screens extracted from the December 3 inventory. Shared_Surface_Inventory.csv contains the source table rows for shared applications and common Workbench surfaces. Screen_Target_Reference_2026-12-03.md preserves the complete source inventory, including target journeys and states.

REPLIT_START_HERE.md is the continuation prompt. The supplied replit.md is a concise project-context proposal: merge it into an existing root replit.md after reading that file and the repository instructions. Preserve useful existing instructions. The full KT belongs under documentation, not entirely in the root context file. Replit's official documentation says root replit.md is read by Agent and recommends keeping it concise because very large context files may not be fully processed. [W01]

The package describes intended behavior and reported work separately:

| Label | Meaning |
| --- | --- |
| DECISION | A product or architecture requirement from the supplied user decisions. |
| TARGET | A specification, screen or package design; implementation is not established. |
| REPORTED | A previous session says it implemented, tested or pushed something. Verify its commit and actual current state. |
| OBSERVED IN THIS KT | A source document was retrieved, its inventory extracted, or Replit project metadata was returned. |
| PROPOSED METHOD | Engineering guidance for continuing work; it is not an existing endpoint, schema or implemented feature. |
| UNVERIFIED | Current code, runtime, deployment or external-account behavior was not checked. |

For desired behavior, the latest explicit user direction overrides older specifications. For actual deployed behavior, current code, configuration and runtime evidence determine the answer. A conflict between intended behavior and deployed behavior is a migration or implementation gap; it is not permission to rewrite the platform blindly.

The current request authorizes the knowledge transfer. Any continuation prompt is provided for the selected project. This package by itself does not establish approval to publish, move production infrastructure, rotate credentials, or perform a consequential provider write.

---

## 1. What the business is building

### 1.1 Company and the two product brands

The company is **Spine InnovTech Private Limited**, displayed as **Spine InnovTech**.

The two customer-facing product names are:

1. **Spine Platform** — the independently consumable platform that connects authorized business systems, organizes business context, derives intelligence, preserves continuity and governs action.
2. **Spine Workspace** — the optional first-party workspace and unified business control center powered by Spine Platform.

“Workbench” describes an experience within Spine Workspace. “Spine Intelligence Platform” occurs in older documents as a descriptive or former name, but the latest supplied branding correction uses **Spine Platform** as the primary brand. Do not introduce an extra master-brand product. Spine Fabric, Twin, Spine Network MCP, Marketplace and governance/Hermes are layers or capabilities, not additional standalone product brands. Existing technical identifiers such as SpineWorkspace, @spineworkspace and IntegrateWise namespaces may remain for compatibility. [U01]

### 1.2 The problem and value

Organizations already have CRM, support, billing, collaboration, project and operational applications. They also have AI assistants and agents. Business context, commitments, decisions, metrics and unfinished work are scattered across these systems.

Spine Platform assembles authorized context across that estate, preserves provenance and continuity, and makes the same business understanding and governed capabilities available where the customer chooses to work. Original business applications remain authoritative for their respective source records. Spine owns the governed representation, derived context and continuity needed across those records. “Source systems remain authoritative” does not mean Spine stores nothing. [S03]

Spine Workspace lets people see goals, performance, signals, priorities, evidence, proposals, approvals and actual outcomes in one environment. The platform must also provide this value without requiring adoption of the Workspace.

The established message is: **Context you own. AI you rent. Approval in between.** Another accepted expression is: **AI builds the context. Humans stay in control.** [U01]

### 1.3 Three customer adoption paths

| Path | Customer experience | Platform obligation |
| --- | --- | --- |
| First-party Workspace | Human Workbench, AI Workbench and Platform capabilities in a unified working environment. | Shared identity, authorized context, decisions, execution evidence and continuity. |
| Embedded customer interface | Existing CRM screens, portals, internal tools, dashboards or custom applications consume APIs and SDKs. | Equivalent business contracts and governance without a mandatory Workspace dependency. |
| Headless or AI-host use | Supported AI hosts, agents and automation consume APIs/MCP and capability contracts. | Authorized discovery, context, proposals, approval, execution and continuity through supported mechanisms. |

A tenant may combine all three. An API that returns data while approvals can only be completed in a mandatory Workbench does not fully prove independent headless adoption. [S03; S04]

### 1.4 Initial workflows and generality

Account Success and Technical Account Success/Technical Account Management are the initial customer workflows. The newer screen inventory also prioritizes Business Operations for implementation. These are starting points, not hardcoded restrictions on the platform. Use the same domain, authority, projection, capability, Twin and governance contracts across the other domains. [U01; S01]

---

## 2. Decisions that must survive the transfer

| Area | Required behavior |
| --- | --- |
| Platform independence | Customers can use Spine Platform through authorized APIs, MCP and their own interfaces without adopting Spine Workspace. |
| Product experience | Spine Workspace contains first-class Human Workbench, AI Workbench and Platform experiences; Fabric can have its own shared context-management destination. |
| Shared infrastructure | Identity integration, connectors, activation, tenant MCP Pools, capability resolution, Fabric, governance and continuity belong to the shared Platform. |
| Tenant ownership | Each organization has an isolated logical MCP Pool, bindings, credentials references, policy, quotas and audit. |
| User delegation | A provider's user-specific OAuth or host consent remains user-scoped where required, without duplicating the whole tenant integration stack. |
| Twin | Exactly one Twin capability, dynamically adapted to the user's authorized context. |
| Authority | Tenant, membership, roles, workspaces, account scope and capabilities are resolved and enforced server-side. |
| Business account | Domain context is anchored to an authorized Account ID where applicable; this is separate from tenant and provider-account identity. |
| Truth and writes | AI proposes. Canonical promotion and provider writes follow their governed paths. |
| Approval | External effects require exact-plan authorization. The first proof uses explicit human approval. An already accepted scoped, revocable automation policy can apply only within its recorded approval constraints; this KT introduces no exemption. |
| Completion | Provider acknowledgement is followed by readback, reconciliation and truthful outcome reporting. |
| Continuity | Work, evidence, decisions, outcomes and pending steps survive sessions and supported host changes under renewed authorization. |
| External acceptance | New external customers must onboard using their own authorized identities/connections without founder bindings or internal credentials. |
| Reuse | Domain repositories consume shared contracts, SDKs, shell and experience packages. Avoid copied authority and orchestration implementations. |
| Visual fidelity | Preserve accepted designs, detailed Workbench experiences and authentic screenshots. Do not regenerate an existing design simply to fit a new builder. |
| Delivery | Organize repository/application boundaries, make surfaces available, complete shared capabilities, then expand domain packaging and coverage. |
| Working style | Prefer one complete proof, small coherent changes, explicit evidence and bounded diagnosis. Do not substitute breadth or repeated rewrites for the working loop. |

**Authentication exception requiring reconciliation:** The latest explicit user correction available in the conversation says One Auth = Clerk. A saved December 2 implementation report instead says “Neon Auth (Clerk superseded).” This is a real source conflict. Preserve Clerk as the supplied user target, but inspect current ADRs, source and accepted provider configuration before changing authentication. Do not claim that Clerk is currently deployed or that the Neon path has already been retired. Section 8 specifies the evidence needed. [U01; S02]

---

## 3. Logical architecture and ownership

The platform is broader than a frontend, a connector catalogue or a chat surface.

```mermaid
flowchart TD
  A["Spine Workspace"] --> G["Gateway and authority context"]
  B["Customer applications"] --> G
  C["AI hosts and MCP clients"] --> G
  G --> P["Authorized projections and context"]
  G --> T["Twin and capability resolution"]
  I["Authorized integrations"] --> N["Ingestion and normalization"]
  N --> F["Spine Fabric"]
  F --> P
  P --> T
  T --> H["Plan, approval and Hermes"]
  H --> X["Provider execution"]
  X --> R["Readback and reconciliation"]
  R --> F
  F --> K["Work and continuity"]
  K --> P
```

This diagram describes logical responsibility, not a confirmed deployment topology.

| Component | Responsibility | Must not become |
| --- | --- | --- |
| One Auth | Human identity entry, session and onboarding integration. | Independent login systems per domain app. |
| One Access / authorization | Membership, resource scope, permissions, delegation and effective access. | A client-controlled role or tenant selector. |
| Configuration Manager | Tenant/environment configuration, references, versions and policy inputs. | Secrets embedded in frontend code or arbitrary runtime bypass flags. |
| Integration Manager | Host/provider connections, consumers, lifecycle, mappings, sync and readiness. | A duplicate connector implementation in every Workbench. |
| Activation Manager / Bridge | Dependency checks, desired/observed state, schema/capability readiness and resumable activation. | A boolean set to ready after a callback. |
| Gateway | Authenticated, tenant-aware ingress and canonical API/operation contracts. | An unrestricted database proxy. |
| Loader / Normalizer / Triage | Authorized ingestion, normalization, validation, conflict handling and candidate preparation. | A path for untrusted AI output to become truth automatically. |
| Spine Fabric | Governed entities, relationships, evidence, events, context, knowledge, memory and continuity. | A replacement source application or an unscoped vector bucket. |
| Projection Engine | Compose interface-independent, role/domain/account-aware context and available actions. | Separate conflicting calculations in each frontend. |
| Capability Fabric | Resolve what operation can run, with which eligible provider route and constraints. | Permission granted by merely listing a tool. |
| Twin and orchestration | Observe context, reason, prepare work, coordinate permitted capabilities and propose actions. | A self-authorizing actor or thirteen separate intelligence platforms. |
| Governance / Hermes | Verify plan and authority, coordinate approved effects, collect receipts and reconcile outcomes. | Success reporting based only on an HTTP response. |
| Spine Network MCP | One governed remote entry point for supported host/client access. | Unrestricted internal operational tools exposed to every customer. |
| Platform Admin | Internal operational control, fleet health, diagnostics and authorized support. | Automatic access to all tenant business content. |

ADK, orchestration frameworks, schema agents, adaptive autotuning, discovery and triage agents are recorded architecture areas. Their concrete implementations and package contracts must be read from the current repository. The retrieved sources do not prove a particular ADK vendor, algorithm or running service. [S04; S05; U01]

---

## 4. Repositories, Replit projects and source boundaries

### 4.1 Known repository pointers

| Repository or project | Recorded role | Verification needed |
| --- | --- | --- |
| SpineInnovTech/spineworkspace-live | Shared Platform backend, infrastructure, contracts, SDK and Platform-owned frontend surfaces. | Actual remote URL, branch, HEAD, instructions, package graph and release branch. |
| NirmalPrinceJ/spine-marketplace | Public marketplace/catalogue source, including domain packs, skills and workflows. | Current ownership, catalogue IDs, package versions and D13 coverage. |
| Domain Workbench repositories | Independent customer business experiences, initially Account Success and Business Operations. | Actual repository names, SDK dependencies, authentication and app-shell integration. |
| Corporate site repository | Spine InnovTech company site, separate from the product monorepo. | Exact current repository and domain bindings. |
| Lovable project 84b4bcca-75aa-4ab2-ad20-642533432e09 | Recent builder context with an existing product implementation. | What source/version is synced, what belongs to that project and what must transfer. |

The exact Marketplace URL supplied in history is https://github.com/NirmalPrinceJ/spine-marketplace. The recent Lovable URL is https://lovable.dev/projects/84b4bcca-75aa-4ab2-ad20-642533432e09. These are references, not evidence that code was imported during this KT. [U02]

The Platform repository is headless with respect to customer adoption of a Workbench. This does not mean it must contain backend code only. The later user clarification preserves separately bounded, independently servable Platform-owned frontends. Do not move the company site into apps/corporate or absorb apps/web merely because the other frontends are coordinated in one design project. [U01]

### 4.2 Replit project metadata observed in this KT

The connected Replit search returned these existing applications:

| Title | Exact returned URL | What this proves |
| --- | --- | --- |
| spineworkspace-live (1) | https://replit.com/@Spineinnovtech/spineworkspace-live-1 | A matching editable Replit app exists; metadata says it was updated on 9 December 2026. |
| spineworkspace-live | https://replit.com/@Spineinnovtech/spineworkspace-live | A second matching editable app exists. |
| spinemarketing | https://replit.com/@Spineinnovtech/spinemarketing | A separate marketing app exists. |

Project metadata does not identify the current Git HEAD, canonical branch, deployed version or completed features. The two Platform project names require an exact destination choice before writing the KT into an app. This package is complete independently of that choice. [R01]

### 4.3 Import and environment interpretation

Replit supports continuing from existing repository code. Its import documentation distinguishes imported repository files from secret values and platform-specific services that do not run there by default. Accordingly, a Replit import is not evidence that Cloudflare bindings, Neon configuration, provider grants, deployment settings or production data moved with the source. [W02]

Inspect the selected app's actual remotes before importing again. Preserve the established package manager and lockfile. Do not manufacture a new single-app codebase to make a complex repository appear runnable.

---

## 5. Application map and customer/operator boundaries

The December 3 target inventory expands the earlier five-app coordination into **seven shared applications**, plus independent domain Human Workbenches. These are application boundaries and experiences; they do not create seven standalone product brands. [S01]

| Application | Target path | Audience and purpose |
| --- | --- | --- |
| Marketing | apps/marketing | Public product discovery, solutions, marketplace, pricing, proof and conversion. |
| One Auth | apps/one-auth | Shared identity entry and onboarding. |
| Platform Console | apps/platform | Customer integration, activation, configuration, capabilities, tenant MCP Pool, governance and administration. |
| Spine Fabric | apps/spine-fabric | Authorized logical context, schema, records, files, knowledge, memory and continuity management. |
| Agentic Home / AI Workbench | apps/agentic-home | First-class Twin experience, objectives, context, proposals, tools and verified outcomes. |
| Platform Admin | apps/admin | Internal Spine InnovTech operators; fleet, releases, tenants, diagnostics and support controls. |
| Documentation | apps/docs | Public and restricted docs, contracts, onboarding, operations and developer guidance. |
| Human Workbench | Independent domain repositories | Domain applications and Canvas experiences consuming shared Platform services and packages. |

Earlier instructions mention apps/ai-home. Verify the actual canonical folder and aliases before renaming or creating anything. apps/web was excluded from the earlier five-app Figma consolidation; preserve that boundary while identifying its current role. A December 2 report already describes apps/agentic-home and apps/spine-fabric work, but only code inspection can establish their present state. [U01; S02]

Inside Spine Workspace, Human Workbench, AI Workbench and Platform must be first-class destinations in the same working environment. The newer shell specification also exposes Fabric as a shared destination. This can be implemented through coordinated independently served apps and shared packages, provided identity, context, authority, navigation and continuity remain coherent. An external navigation link alone is insufficient to establish the integrated customer experience. [U01; S01]

The D13 Platform & Administration domain is the customer's IT/business domain. It is not equivalent to internal apps/admin. Customer administrator, domain IT operator and Spine platform operator are distinct authorities.

---

## 6. Canonical domains and target screen scope

The current target uses D01–D13. It contains twelve business-oriented domains plus the Platform & Administration domain. Do not create a fourteenth domain to satisfy older wording such as “13 domains plus Platform.”

The count below is an extraction of target screen specifications, not an implementation or deployment count. The source marked none of these domain screens complete in its inventory. That is an inventory status at the time of that document, not a claim that all current code is absent. [S01]

| ID | Domain | Target domain screens |
| --- | --- | ---: |
| D01 | Executive & Strategy | 19 |
| D02 | Sales & Pipeline | 23 |
| D03 | Revenue Operations | 21 |
| D04 | Account Success & Technical Account Management | 37 |
| D05 | Customer Support | 20 |
| D06 | Marketing & Demand Generation | 21 |
| D07 | Finance & Billing | 22 |
| D08 | Operations & Process / Business Operations | 27 |
| D09 | Product & Adoption | 21 |
| D10 | Engineering & Delivery | 23 |
| D11 | People & Talent | 19 |
| D12 | Legal & Compliance | 21 |
| D13 | Platform & Administration | 22 |
| **Total** | **All domain-specific target screens** | **296** |

Domain_Screen_Inventory.csv contains every individual screen name. Shared shell, authentication, Platform, Fabric, Agentic Home, Admin, Docs and common Workbench screens are additional to these 296.

The December 2 report says DOMAIN_APPS in @spineworkspace/workbench-config was reused as the domain authority, with D-codes, readable slugs, a Marketplace alias table and a resolver. Treat that as an implementation pointer. Inspect it before adding a new taxonomy. Technical Account Success is a workflow/alias within the agreed domain model unless the current accepted registry explicitly says otherwise. [S02]

Domain composition should declare navigation, routes, role policies, entity and projection references, metrics, objectives, capabilities, skills, workflows, application views, Canvas templates and tests. It should consume common runtime contracts. Business model and industry are inputs to composition: a services business should not inherit every KPI definition from a product business. [S03; S05]

---

## 7. Human Workbench, shell and design rules

### 7.1 Shared working environment

The target shell includes workspace and organization switching, authorized domain selection, Account context, global search, a command palette, notifications, approvals, activity, a universal inbox, profile/preferences, help, session states, connection status and contextual inspectors.

Scope switching between personal, team and organization contexts is an authorization change, not merely a filter label. Clear or invalidate stale data on tenant/workspace/account changes so a previous scope does not remain visible while a new request loads. Use the established server contract for denied scopes. [U01; S01]

The earlier Home blueprint includes Priority Work, Recent Activity, Quick Actions, Key Context, Goals Progress and Spine Insights, plus context freshness/projection status. Treat these as accepted design requirements to reconcile with the newer detailed frames rather than grounds to replace the whole UI.

### 7.2 Two operating modes

**Application Mode** provides task-oriented views such as tables, details, forms, boards, calendar, timeline, charts, graphs and operational dashboards.

**Canvas Mode** is a document-first, block-based collaborative working surface: pages/subpages, rich text, connected tables/views, live governed context blocks, comments, mentions, formulas, embedded media, tasks, proposals, approvals and capability buttons.

Both modes operate on the same authorized business context and capabilities. A connected table or button is not allowed to bypass the Platform because it appears inside a document. User-authored documents and external business-record mutations should have appropriately distinct persistence and governance paths. [S01; U01]

Existing requests include editable Canvas content, JSONB-backed blocks, object storage for assets and document/image embeddings. These remain requirements or reported workstreams unless the current implementation proves them. Do not claim collaboration, conflict resolution or persistence is complete from a static Canvas preview.

### 7.3 Common navigation

Preserve the agreed coverage for Home; My Work; Inbox; Tasks; My Queue; Approvals; Notifications; Recent Work; Favorites; Communications including email/calendar/meetings/chat/calls; Personal notes/knowledge/brainstorming; Activity; domain Work; Platform; profile, customization, settings and subscription.

A domain-specific navigation list supplements these shared functions. It does not grant access to other domains. Founder or business-operations broad access must derive from explicit roles, not the user's email or an internal hardcoded exception.

### 7.4 UI fidelity and honest states

Use the current shared design tokens and accepted Figma/UX Pilot frames. The earlier brand palette is ice blue, blue and white. A December 2 implementation report refers to Inter and a workspace canvas of #F5F7FA. Those values are reported design evidence, not permission to globally restyle unrelated apps. [U01; S02]

Every functional surface needs applicable loading, populated, empty, no-results, unauthenticated, denied, session-expired, tenant-required, consent-required, disconnected, synchronizing, stale, degraded, read-only, validation-failed, approval-required, execution-pending, execution-failed, unavailable and unentitled states.

“Local Sandbox,” “Live Gateway,” and “Verified completion” must mean different things. Do not use “Live Synced with Spine Fabric” merely because an endpoint returned 200; require the actual record/freshness evidence specified by the implementation. Sample data remains visibly labelled. [S01; U01]

The saved Human Workbench capture is explicitly a preview with sample data. Its sample accounts, ARR and health values are UX references, not customer metrics or live platform proof. [S06]

---

## 8. One Auth, One Access and effective authority

### 8.1 Authentication source conflict

The supplied latest user correction identifies **Clerk** as customer-facing One Auth, centralized through apps/one-auth, with recorded domains auth.spineworkspace.com and clerk.spineworkspace.com. Earlier history used Descope and Neon Auth.

However, the saved December 2 implementation report says UX Pilot notes were corrected to Neon Auth and describes a future Account Success migration to Neon Auth. This document does not establish which assertion is the latest accepted implementation decision. [U01; S02]

Replit must inspect:

1. Current authentication ADRs and their accepted/superseded status.
2. The active One Auth app, routes, SDK imports and environment variable names.
3. Gateway issuer, audience, key-discovery and compatibility validation.
4. Actual identity-to-tenant membership mapping and session transport.
5. Current callback/redirect origin configuration and logout/session behavior.
6. Any active migration plan and proof for the customer-facing provider.

Record the difference between **user-requested target**, **current source** and **current deployment**. Keep the intended shared identity architecture intact while resolving the provider. Do not add parallel customer logins, automatically delete an accepted issuer, or treat this KT as approval for an identity migration.

“Continue with ChatGPT” is a requested journey, not proof that a supported identity-federation mechanism exists. Distinguish host connection after sign-in from authenticating a human via host identity. Verify supported mechanisms before promising it. [U01]

### 8.2 Effective authorization context

Conceptually, authorization considers actor/user, tenant/organization, workspace, membership, role, domain/department, business Account scope, environment, capabilities, entitlements, provider/connector binding, grants and policy revision. These are concepts to map onto existing contracts, not a newly defined JWT schema.

Three identifiers must remain distinct:

- **Tenant/organization:** the customer isolation and ownership boundary.
- **Business Account:** the customer/account context within that tenant.
- **Provider account/connection:** the actual external identity and authorized resources used by an integration.

An onboarding role selection describes intent; it does not create privileged authority. A browser-supplied tenant header, role, Account ID or on-behalf-of field must be validated against server-side membership and policy. Service identity also does not imply unrestricted access to customer context. [S04; U01]

Twin, Human Workbench, AI Workbench, Platform Console, APIs, MCP and external embeds use the same effective authority contract. Delegation narrows a specific operation; Twin must not inherit an approver's general role.

### 8.3 Onboarding

The target onboarding coverage includes identity/session states; invitation acceptance; create/join organization; organization profile and business model; industry; user role/responsibilities; domain and account/portfolio scope; workspace/team membership; plan/entitlements; One Access setup; frontend pairing; adaptive schema initialization; connectors and hosts; tenant MCP Pool; capability/domain activation; context readiness; preferences; Twin initialization; and a ready state. [S01]

Implement the necessary functional path first, using existing supported contracts. Do not make every possible screen a prerequisite for proving one external customer's permitted journey. A minimal successful path still must avoid founder preseeded bindings and internal credentials.

---

## 9. Integration Manager, Integration Console and activation

Integration Manager is a shared Platform capability. Integration Console is the customer's operating surface over it. Internal diagnostics provide separately authorized views of the same underlying records. [S04]

| Concern | Required operating information |
| --- | --- |
| IM01 Overview | Connected accounts/hosts, usable capabilities, freshness, blockers and affected Work. |
| IM02 Hosts | Supported discovery method, observed versus declared inventory, manifest version and visibility limits. |
| IM03 Connections/accounts | Exact external identity, owner, credential custodian, environment and lifecycle. |
| IM04 Bindings/consumers | Authorized consumers, resource scope, grant expiry and reuse/dependency impact. |
| IM05 Capabilities/routes | Contract compatibility, eligible/rejected routes, selected account and readback support. |
| IM06 Data mappings | Source fields, normalized entities, mapping/transform version, validation and downstream dependencies. |
| IM07 Sync/events | Streams, schedules, cursor/checkpoint, freshness, attempts, deduplication and quarantine. |
| IM08 Activation/dependencies | Desired and observed state, checked configuration revision and resumable next step. |
| IM09 Health/recovery | Account mismatch, expired consent, rate limits, provider failure and recovery evidence. |
| IM10 Continuity | Permitted Work/checkpoints, source/target bindings, expiry, receipts and resume eligibility. |
| IM11 Usage/impact | Measured consumption and dependencies affected by a proposed change. |
| IM12 Audit/changes | Actor, scope, operation, configuration difference, grant decision and evidence. |

Supported controls should map to actual contracts: inspect estate; observe supported assets; connect/reuse; authorize a consumer; validate a route; preview/apply mapping; start/pause/resume sync; bounded replay; activate dependencies; resume eligible work; revoke/disconnect; recover/reconcile.

Every enabled action requires an owning handler, authorization decision, durable transition and visible outcome. A UI success notification alone does not satisfy implementation.

Distinguish reconnecting the same account, replacing it, expanding consent, revoking one consumer and disconnecting a shared tenant connection. Show affected dependencies where consequential. Local disabling and remote provider revocation are separate outcomes. [S04]

### 9.1 Independent readiness dimensions

| Dimension | Evidence needed |
| --- | --- |
| Connection | Correct provider identity/binding and reachable supported connection. |
| Discovery | Observed eligible inventory, version and discovery scope. |
| Authorization | Current consent, membership, grants and allowed resources. |
| Execution | A compatible authorized route and an implemented handler. |
| Ingestion | A real source read/event can enter the expected processing path. |
| Persistence | Accepted context is durably written through canonical ownership. |
| Continuity | Work/checkpoints can be recovered beyond the current interaction. |
| Verification | The provider effect can be read back and reconciled. |

Activation must evaluate dependencies and these actual states. Session-only host access does not authorize unattended background ingestion. A durable approved grant must support any unattended work. A heartbeat, callback or tools/list success does not make all readiness dimensions green.

### 9.2 Discovery and host limitations

Prefer the existing supported host-managed connector and MCP contracts. Do not create a new OAuth broker because a host connection is not configured. The Platform may need deterministic direct SDK/API integrations for supported use cases, but that does not authorize duplicating an already managed connection.

An AI host exposing a tool to the user does not automatically give a remote server permission or technical ability to call that tool later. Record mediation requirements, session duration and background-use eligibility explicitly. [S04; S05]

---

## 10. Tenant MCP Pools and canonical registries

The tenant organization owns the logical pool: enabled servers/tools/capabilities, connection bindings, credential references, policy, quota and audit. Shared runtime infrastructure and a global catalogue can be reused. Dedicated runtimes are a deployment option where required, not the default definition of isolation. [U01]

A user receives only the permitted subset of tenant capabilities after workspace, role, account and resource checks. User-scoped consent can bind a user-specific provider identity into the tenant model without provisioning a separate tenant platform for every user.

Keep these concepts separate:

| Concept | Meaning |
| --- | --- |
| Global definition/catalogue | What a provider, MCP server, tool, capability, skill or workflow is. |
| Tenant installation | What the organization has enabled and under what version/entitlement. |
| Connection instance | Which external identity/resources are authorized and who holds credentials. |
| Consumer binding | Which user, host, app, workspace or capability may use that instance. |
| Effective discovery | What this caller may see at this moment. |
| Execution authorization | What this caller may cause for a specific operation and plan. |

A public catalogue entry is not an authorization grant. Static versioned manifests belong with source; runtime installations, grants, policy, revocation, quota and audit belong with their owning services. Reuse canonical IDs across application, package, domain, provider, connector, integration, host, MCP, capability and publication views. [S05]

For external MCP metadata, preserve provenance and validate the supported transport, schemas, capability mapping and approved network destinations before enabling use. Customer discovery must not leak other tenants' bindings, internal operational tools or infrastructure credentials.

Spine Network MCP remains the unified public entry point. Optional developer/integration distributions can reuse that platform. Internal operations remain operator-scoped. Do not create a separate domain MCP backend or thirteen independent public domain plugins. Historical counts such as 29 tools, 92 server definitions or 191 apps are verification anchors, not current inventory. [S05; U01]

---

## 11. Data flows, normalization and adaptive schema

### 11.1 Three source flows

| Flow | Typical inputs | Required treatment |
| --- | --- | --- |
| A — structured | CRM, billing, support, product usage, operational records. | Entity identity, normalization, relationships, events and source provenance. |
| B — unstructured | Mail, documents, meetings, notes, chat, media and commitments. | Permission-aware extraction, evidence linking, knowledge retrieval and controlled retention. |
| C — AI/runtime | Conversations, proposed work, decisions, execution results and checkpoints. | Separate cognitive candidates from authoritative business outcomes; preserve continuity and authority. |

The recorded eight-stage normalization sequence is **Analyze → Classify → Filter → Refine → Extract → Validate → Sanity → Normalize**. Verify the current pipeline implementation and naming rather than adding another independent processor. [U01]

### 11.2 Three write paths

1. **Deterministic source ingestion:** authorized provider evidence is normalized and committed by canonical writers.
2. **Cognitive-memory promotion:** AI observations and candidate knowledge remain candidates until the required validation/promotion process accepts them.
3. **External effects:** a proposal proceeds through plan, approval, provider execution, readback and reconciliation.

Do not impose human approval on every deterministic source read merely because external writes are governed. Conversely, do not let a model output bypass governance by labelling it ingestion. [S04]

The earlier architecture uses Loader as the canonical outer ingestion/write entry. Later user direction allows supported host read paths for speed. Preserve the validated host-to-loader handoff and canonical promotion boundary; do not read that flexibility as direct AI/database write authorization. [U01]

### 11.3 Adaptive schema

The stable base model carries organizational entities, relationships, events, signals, lineage and continuity. Domain, role, industry, connector and tenant configuration adapt projections and available semantics. They should not create uncontrolled per-user schema forks.

Schema evolution requires inspectable proposals, validation, migration/compatibility review and approval where the existing policy requires it. Deactivating a connector should remove unsafe available capabilities and mark dependent data stale or partial, while retaining history according to policy. It should not automatically destroy canonical historical records.

This is architectural guidance from the existing model, not a claim about the current schema agent implementation. Inspect actual schema contracts, migration authority and entity resolution rules before coding.

### 11.4 Provenance and data quality

Context should retain enough evidence to identify source system, source record/version, ingestion time, observed/as-of time, tenant/account scope, mapping version, permissions, lineage and conflicts. Store only what policy and the workflow justify.

Different source metrics must not be averaged into a falsely verified figure. Show the definition, time window, source discrepancy and reconciliation status. Missing data, stale data and zero values are different states. [S03; S07]

---

## 12. Spine Fabric, storage and knowledge

Spine Fabric is the governed business-context and continuity layer. Its customer UI operates through authorized logical APIs; physical database administration belongs behind Platform Admin. [S01]

Its target coverage spans Fabric overview/readiness; adaptive schema and schema evolution; entity/relationship stores; JSONB collections; Book of Records; context bundles; projection/event stores; logical object storage and files; documents/media; vector indexes and embedding jobs; semantic/hybrid retrieval; living knowledge; organization, personal and agentic memory; continuity; triage; quality; lineage; reconciliation; logical usage; retention/export/deletion policies; and settings.

### 12.1 Physical-store assumptions requiring verification

| Store role | Historical description | Current treatment |
| --- | --- | --- |
| Governed business truth/context | Neon Postgres, sometimes described as the Fortress. | Verify current schema, owning writer and migrations. |
| Operational state, buffers and continuity | Cloudflare D1/KV/R2. | Verify which service owns which table, namespace, object class and consistency requirement. |
| Conversation/memory storage | Earlier diagrams name CouchDB. | December 2 report says the storage ADR maps the design to D1. Do not add CouchDB without current ADR evidence. |
| Cache | Earlier diagrams name Redis. | December 2 report says the storage ADR maps the design to KV. Do not assume Redis is an active dependency. |
| Object/file/media assets | R2 or approved object storage appears in requirements. | Verify access policy, upload path, metadata, retention and lineage. |
| Embeddings/vector retrieval | Requested knowledge and document/image ingestion. | Verify engine, indexes, tenancy, models, deletion propagation and actual retrieval contracts. |
| Existing Account Success Supabase | Reported legacy Lovable implementation. | Treat as a migration dependency to inspect; not a new platform truth authority or agent-access path. |

The earlier “no agent access to Supabase” constraint remains relevant. Do not solve integration by giving an AI direct access to a legacy database. No physical store is declared operational merely because it appears in a design frame. [U01; S02]

### 12.2 Retrieval and memory scope

Knowledge retrieval must respect source authorization and current tenant/workspace/account scope. A shared embedding index must not become a cross-tenant disclosure path. Retrieval results should retain usable evidence and freshness, and deletion/revocation behavior must be defined by the owning service.

Organization memory, personal memory, agentic memory, cache and canonical truth have different scopes and promotion semantics. Persistent memory should not be inferred from a browser's local state. Principal-scoped conversation/history APIs need proper pagination and ownership; a recent tenant-wide result window is not a substitute. [S04]

A November continuation source mentions a restriction on spine.memory_* reads. That is a repository-policy reconciliation item: inspect whether it remains active or has been superseded. This KT neither removes it nor invents a new database access path.

---

## 13. Projection, goals, KPIs and business intelligence

Spine Platform should expose the same authorized business projections to the Workspace, customer-owned UIs and AI hosts. A frontend should not independently reconstruct canonical cross-application metrics in a way that diverges from other surfaces. [S03]

The required business questions are: where are we going; how are we performing; what is happening; what needs attention; what should we decide; and what work is underway or verified.

A useful KPI/signal contract needs a definition, contributing sources, business-model applicability, scope, time window, freshness, calculation/version information, quality/conflict state and evidence. The exact current schema must be discovered; these are implementation criteria, not invented API fields.

The earlier projection transport was described as an op: canvas request composing profile, view payload and active context. Verify whether that contract is still canonical. Do not hardcode an assumed operation name or add parallel endpoints before inspecting deployed OpenAPI, SDK methods and the existing projection service. [U01]

Human Workbench tables, Canvas context blocks, Twin preparation, API responses and external embeds should agree for the same authorized scope and snapshot. Differences due to freshness must be explicit rather than silently presented as the same state.

An illustrative initial decision combines renewal date, usage/adoption, unresolved support issues, billing context and stakeholder engagement. The outcome is a sourced risk or opportunity, an evidence-backed proposed intervention, a human decision, permitted actions and verified results. This is a workflow example, not a customer success claim. [S03]

---

## 14. Twin, AI Workbench and orchestration

There is one **Twin**, dynamically role-aware. Do not create “Founder Twin,” “Sales Twin” or separate domain intelligence platforms. Twin adapts to role, responsibilities, domain, industry, permissions, authorized context, skills, tools, workflows, models, hosts and approval authority. [U01]

Twin Home is a first-class destination. Inline suggestions, proposals and contextual right-rail inspection remain useful, but cannot replace the full AI Workbench experience.

The target AI Workbench covers current objectives, signals and recommended actions; conversations and history; model/tool/context selection; sources and attachments; agents and runs; connected hosts; authorized tools/MCP capabilities; plugins, skills and workflows; research; business context; knowledge/memory/continuity; proposal inbox; plans; approvals; execution; verification; objectives; and preferences. All use the same shared runtime and governance. [S01]

OODA is a recorded reasoning pattern: observe the scoped context, orient against business state and responsibilities, decide what to propose, and act only through authorized capability execution. Orchestration may involve discovery, schema, triage, coworker or autotuning agents, but they share authority and evidence rules.

Read the actual ADK/orchestrator code before selecting a new framework or model router. AI-host support must be verified per host and capability. A marketing logo or catalogue entry does not establish functioning discovery, auth, execution or resume.

---

## 15. Governance, Hermes and verified execution

The intended lifecycle is:

**Prepare proposal → freeze executable plan → obtain exact-plan approval → verify authority and plan integrity → dispatch through the eligible provider route → collect receipt → read back → reconcile → promote verified outcome/context.** [U01; S04]

The implementation must bind approval to the actual plan, intended effect, actor authority, tenant/workspace/account, selected provider identity, applicable scopes and validity conditions. Use the existing schema and hashing rules. A changed approved plan requires the appropriate new approval; it cannot inherit the old approval merely by keeping the same UI card.

The December 3 architecture clarification permits execution under individually approved actions or explicitly authorized automation boundaries. Where current accepted contracts actually implement such delegation, use only the existing scoped, revocable policy and record how it authorizes this specific plan. A provider OAuth grant, host connection or durable sync consent is not approval for arbitrary external writes. If no applicable accepted delegation contract is established, obtain explicit human approval. This KT introduces neither a delegation framework nor an approval exemption; the first proof uses human approval of the frozen plan. [S03]

Recheck authority at dispatch. A previously valid proposal does not override a later revoked grant or changed resource scope. A proposer does not automatically have approval authority. An approved operation grants the specific effect, not unrestricted access to the approver's role.

Preserve meaningful execution states such as awaiting approval, rejected, expired, dispatching, provider acknowledged, unknown outcome, readback pending, mismatch, reconciled and verified, as supported by the actual state machine. These names are conceptual until mapped to current code.

Unknown outcomes deserve special care. If a provider write may have succeeded before a timeout, reconcile before repeating it. Do not retry through another account/provider route blindly. Use existing idempotency and receipt mechanisms to prevent duplicate effects.

A human-readable result should say what was requested, who authorized it, which provider/account was used, what actually changed, what failed or was refused, how it was verified and what remains pending. Never substitute a force-verified control for evidence. [S04]

---

## 16. Continuity, Spine Network MCP and IW-continuity

Continuity should preserve enough work state for a subsequent authorized person, session or host to continue: objective, relevant evidence, decisions, proposed/frozen plans, pending approvals, executed steps, receipts, reconciliation state, unresolved blockers and next permitted work.

A continuation token or checkpoint must not act as permanent authorization. On resume, validate the current actor, tenant/workspace/account, source and target bindings, grant validity, record access and pending-action eligibility. Preserve the fact that a completed effect has already occurred so resumption cannot repeat it accidentally. [S04; S05]

The requested Spine Network MCP and IW-continuity workstreams should be reconciled with existing tool IDs, packages, manifests and tests. Historical tool names such as get_my_continuity, get_work and get_goals are search pointers until current discovery proves them.

Host-first entry and web-first entry must resolve the same tenant-owned context. The target host set in conversation includes ChatGPT, Claude, Gemini, Cursor and Devin, with developer clients such as Codex/OpenCode appearing in configuration discussions. Support is capability-specific; verify it instead of promising universal host parity.

Distinguish runtime deployment, MCP registry publication, host marketplace listing, host installation/consent and authorized end-to-end operation. These are separate milestones. [S05]

---

## 17. Marketplace, skills, workflows and domain packages

Marketplace is the distribution and discovery surface over canonical capability and package definitions. It should describe what is available, preview, planned, installed, entitled or verified.

Include connectors, MCP servers, provider definitions, plugins, skills, workflows, accelerators and domain packages where current catalogue contracts support them. Each should reference canonical IDs and versions, supported environments, required permissions, dependencies, compatible operations and truthful availability.

A domain package combines its Human Workbench with shared AI Workbench, Fabric and Platform experiences. This is composition and entitlement, not a clone of the platform runtime.

Skills should define repeatable preparation/reasoning work, required context, allowed capabilities, output/evidence and boundaries. Workflows should define steps, transitions, dependencies, authorization/approval points, retries, failures, completion evidence and continuity. Reuse the current manifest schemas rather than inventing new parallel ones. [S01; S05]

The December 2 report states that the Marketplace had 12 Workbench packs, 48 skills and 32 workflows, with D13's Platform & Administration pack absent. These are dated reported counts. Verify the current repository and add only the genuine missing items. [S02]

Marketing should link the public catalogue and explain customer outcomes without exposing implementation jargon in ordinary user flows. The corporate site introduces the company and routes visitors to the products; the product site carries products, platform capabilities, solutions, proof, docs, marketplace and pricing. Current pricing/entitlement values must be verified. Older hybrid-pricing ideas are strategy history, not approved current prices. [U01]

---

## 18. SDKs, shared packages and publication

The December 2 implementation report records these decisions:

- Source packages use @spineworkspace namespaces while publication mapping deliberately uses @integratewise.
- config/packages/public-packages.json is a reported publication mapping/allowlist reference.
- SDK and contracts remain public according to the allowed package policy.
- Proprietary design-system, app-shell and experience packages publish privately.
- Six experience-package boundaries were created: platform-ui, spine-fabric-ui, agentic-home-ui, workbench-ui, governance-ui and marketplace-ui.
- Those six were reported as empty boundaries at that point; existence is not completed reusable behavior.
- Platform Admin code, application route trees and direct app imports must stay out of shared customer experience packages.
- The design system should not become an SDK/networking layer. [S02]

Verify package scope ownership, private package access, licenses, exports, built JavaScript, types/assets and consumer compatibility before publication. Preserve existing names and aliases until a deliberate migration is established.

Move reusable implementations into a shared owner and update consumers; avoid copying a second instance. First extract the capability that the next real consumer requires while honoring the recorded decision to establish all six package boundaries.

Use clean package-install/import verification for externally consumed packages. A workspace-local import that succeeds against TypeScript source does not prove the published tarball works. Verify framework-neutral entry points for Vite/React consumers and isolate framework-specific code where necessary. Preserve the current package manager, dependency graph and lockfile.

npm publication, a Git push, an app build, a runtime deployment and a consumer upgrade are different outcomes. Report them separately. Do not publish proprietary packages publicly to work around a private-registry access problem. [S02; S05]

---

## 19. Customer administration, internal operations and observability

Customer Platform administration covers organization/workspace identity, members, invitations, roles, domain/account scopes, connection ownership/consumers, security/session management, entitlements, supported billing and effective permissions.

Personal access management should let a user inspect their own memberships, sessions, hosts and consents without granting tenant-administrator authority.

Internal Platform Admin covers tenant lifecycle metadata, service estate, infrastructure bindings, Cloudflare Workers/queues/schedules, deployments, storage infrastructure health, global connector/MCP operations, application and publication registries, schema operations, intelligence/memory pipeline health, Hermes diagnostics, audit, incidents, operational readiness, cost/metering and support. [S01; S04]

Operator access defaults to the authorized metadata needed for operations. Customer-content access requires a separate purpose-bound, scoped and expiring support grant under the established policy. Selecting a tenant in an operator UI is not permission to read its business content.

Observability should correlate identity and scope, ingress, capability selection, normalization, context/projection, proposal, approval, provider dispatch, readback and reconciliation. Separate build dependency graphs, configured binding graphs and observed runtime traces. A configured edge is not proof of traffic or successful execution.

Engineering readiness and customer runtime readiness are separate profiles. A developer's working GitHub or infrastructure connector does not prove an external customer's provider connection.

---

## 20. Latest specific route and design reconciliation queue

The most recent supplied implementation summary reports decisions captured in commit **d95f34841** and a pending route/frame queue. Its repository/branch/current landing status was not verified in this KT. Inspect the current checkout before repeating the changes. [U02]

| Route or frame | Recorded instruction |
| --- | --- |
| /context/bundles | Add/wire route; map CTX-001 as the context-bundle frame where specified. |
| /context/files | Add/wire route; map CTX-002 as the files frame where specified. |
| /context/fabric | Add/wire route; PLT-SFS-001 → Screen 16. |
| /agentic/playground | Add/wire route; PLT-AIH-002. |
| /agentic/prompts | Add/wire route; AIH-003. |
| /organization/application-registry | Add/wire route; APP-001. |
| /govern/evidence | Add/wire route; EVD-001. |
| /developers/playground | Repoint to Screen 32. |
| /context/continuity | Preserve Screen 19 mapping. |
| Living Context | Screen 14 needs its own frame; do not use a misapplied marker as coverage. |

Reconcile navigation, route registration, ux-pilot-screen-index.json, coverage maps, acceptance matrices and reconciliation blockers as a single coherent change. Distinguish route aliases in the current Console from ownership in a standalone Fabric app.

A December 2 report says Console-to-Fabric redirects were held until a real Fabric destination existed. Do not turn a target application boundary into broken production navigation.

---

## 21. Implementation status and search anchors

Every row in this table is **REPORTED** unless explicitly marked as an observation from document retrieval. These are pointers for source inspection, not a claim of current main, dev, production or Replit status.

| Area | Dated report / anchor | What remains to verify |
| --- | --- | --- |
| Shared app shell | December 2 report; commit 4f19dcfe, PR #897; first consumer Agentic Home. | Current inclusion, signed-in integration, all consumers and actual deployment. |
| Domain/package decisions | dfa1aa45 and 0378bcff; ADR-2026-12-02-03-package-based-domain-composition.md. | Accepted ADR, current registry/resolver and real package contents. |
| Fabric scaffold | 3d26695b; apps/spine-fabric, 28 modules reported, 27 module routes plus Home described. | Current route count, real data bindings, design ports, serving host and redirect readiness. |
| UX Pilot route decisions | d95f34841. | Whether the exact queue in section 20 landed and passed current gates. |
| Marketplace/catalogue/binding phases | 49281753a; phases 0–3 reported, 60 Console paths/122 OpenAPI operations mentioned. | Current coverage, deployed contract compatibility and the actual remaining phases. |
| Agent Executions | b060292f2; receipts/verification replacing placeholder reported. | Correct source, authorization and actual Hermes evidence at runtime. |
| SDK Manager | Same recent report is truncated. | Inspect the real diff; do not invent its missing details. |
| Account Success legacy | December 2 report says Lovable auth/Supabase, no shared published packages yet, migration held by demo freeze. | Whether freeze still applies and what migration has since landed. |
| Deployment blockers | December 2 report mentions Vercel account blocked and Netlify checks failing. | Current provider status; do not assume these blockers still exist or apply to all services. |
| Lovable preview/Gateway | User authorized built-version preview and SPINE_GATEWAY_URL=https://gateway.spineworkspace.com. | Authorization is established in that context; successful application/readback was not supplied here. |
| S6/S7 and Customer Zero | Earlier reports say selected proof gates passed. | Those historical proofs do not establish fresh external-customer acceptance today. |
| Worker/connector/tool counts | Earlier snapshots include 58 Workers and sample connector counts. | Export current inventories; never use these as live totals. |

Do not reset to an old commit or recreate a branch just because it is named above. Inspect ancestry, diff, current instructions and the active remote.

---

## 22. Replit environment and configuration runbook

This section is a **PROPOSED METHOD** for continuing an existing project.

1. Identify the exact Replit app, current repository/remotes, branch, HEAD, dirty files and applicable instructions.
2. Read package manager/toolchain declarations and scripts before installing or running commands.
3. Inventory apps, packages, services, infrastructure and current API contracts.
4. Identify what runs locally in Replit and what must remain in its intended Cloudflare/Neon/service environment.
5. Start one existing surface using the repository's supported workflow. Resolve the actual build/run error before changing frameworks.
6. Inspect preview origin, identity callback/redirect policy, Gateway CORS/session transport and any SSE/WebSocket requirements.
7. Configure only the needed environment variables through supported secret/configuration management. Record names and purpose, never values.
8. Establish explicit local/sandbox versus live-provider modes. Keep fixtures identifiable.
9. Confirm deployed contract/version markers before blaming a frontend for a backend operation that is not released.
10. Keep production hosting and release governance intact unless the user explicitly changes that architecture.

Suggested configuration inventory categories, not guaranteed existing variable names:

| Category | Inspect |
| --- | --- |
| Gateway | Existing base-URL variable, environment, origin validation and operation version. |
| One Auth | Provider choice, public versus server-only keys, issuer/audience, redirects and membership integration. |
| App origins | Workspace, Platform, Fabric, Agentic Home, One Auth and Docs URLs from the canonical surface registry. |
| Datastores | Existing service-only bindings/references; browser bundles must not receive privileged database credentials. |
| Providers/hosts | Credential custodian, consumer grant, approved scopes and session/durable eligibility. |
| Shared packages | Read access to allowed private packages and currently pinned versions. |
| Observability | Safe version markers, correlation IDs, trace/log destinations and retention policy. |
| Release | Existing CI variables and provider permissions for the specific approved deployment target. |

SPINE_GATEWAY_URL is a known name from the Lovable history, not a guarantee that every app uses it. Read current configuration rather than creating a near-duplicate variable.

The recorded implementation preference is TypeScript/JavaScript product code, with an earlier Python exception limited to search/keyword jobs. Do not introduce a new Python product service merely to accommodate Replit. Artifact preparation or local analysis tooling does not change the product runtime decision. [U01]

Replit's Secrets documentation describes environment-variable handling; apply it to the selected app's actual runtime. A public publishable key and a server secret have different exposure rules. Importing source does not import secret values or prove third-party services are configured. [W02; W03]

The existing instruction to avoid unnecessary secret rotation before one working end-to-end proof should be preserved. Do not rotate or expose secrets as part of documentation transfer. Investigate config names and metadata without printing values. [U01]

---

## 23. First complete proof

Use a controlled external test organization A, an authorized user A1, a restricted user A2 and an unrelated organization B. Choose one existing supported provider and a small permitted test record. Start with D04 Account Success/TAM, then prove reuse in D08 or another agreed domain.

The first full proof is:

1. A new external user signs up through the resolved One Auth implementation.
2. The user creates or joins the correct organization/workspace with server-verified membership.
3. Authorized domain, account scope and entitlements resolve.
4. The tenant initializes or resolves its own MCP Pool.
5. The user/organization authorizes its own supported host/provider connection.
6. An eligible capability is discovered and a real permitted source record is read.
7. The record enters supported normalization/persistence with provenance.
8. The same authorized context and a meaningful business signal appear in the intended projection.
9. Twin prepares a useful permitted proposal from that context.
10. An authorized human reviews and approves the exact frozen plan.
11. Hermes executes the permitted provider effect using the correct account and grant.
12. Provider readback and reconciliation establish the actual outcome.
13. Context and continuity update, including any unresolved steps.
14. A later session or supported second host resumes without repeating the completed effect.
15. An API/customer-interface or MCP path proves independent Platform use without mandatory Workspace adoption.
16. Tenant B and restricted user A2 fail the appropriate unauthorized operations.

The full Acceptance_Matrix.csv expands these gates, including revoked grants, account switching, unknown outcomes, package reuse and operator separation. Each result should identify environment, source/deployment versions, timestamp, sanitized correlation/evidence IDs, expected behavior and actual observation.

This KT contains no newly executed provider write and no claim that these gates passed.

---

## 24. Continuation order and checkpoints

### Phase 0 — Establish the current truth

Read repository instructions, reconcile branches/remotes, inspect the seven target apps and existing domain consumers, locate contracts and accepted ADRs, and produce a compact evidence register. Resolve the auth/storage/CI conflicts against actual current decisions. Preserve user work.

**Checkpoint:** exact project/repository map; known implementation state; bounded blockers; first working local surface.

### Phase 1 — Make the application boundaries usable

Finish missing source organization and entry points within the agreed architecture. Confirm independent serving where intended and coherent navigation/context across customer surfaces. Complete the specific route/design reconciliation queue only where it remains outstanding.

**Checkpoint:** reachable/buildable apps, honest session states, current route ownership and design coverage.

### Phase 2 — Prove identity, tenant pool and one integration

Complete the fresh external-customer path, server authority, tenant MCP Pool, provider consent and real read. Verify scope/tenant failures.

**Checkpoint:** authentic provider evidence with no founder/internal credential dependency.

### Phase 3 — Close the context-to-outcome loop

Bind ingestion, Fabric, projection, KPI/signal, Twin, exact-plan approval, provider execution, readback, reconciliation and continuity.

**Checkpoint:** one complete, traceable external-customer workflow.

### Phase 4 — Prove independent consumption and reuse

Verify API/customer-UI and supported MCP consumption, shared approvals, second tenant, second user and another domain/host as applicable. Replace duplicated consumer code with the agreed versioned shared packages.

**Checkpoint:** the same business contracts and authority work across surfaces and domains.

### Phase 5 — Expand coverage and release deliberately

Complete the remaining shared application modules, domain screens, package details, Marketplace coverage, evidence/docs and operations. Promote through the accepted CI/release process with rollback/version evidence.

**Checkpoint:** each released surface/capability has code, binding, authorized runtime and deployment evidence.

This sequence preserves the user's instruction to organize apps first and prove one end-to-end flow before broad optimization. It does not postpone necessary tenant isolation, authority or governed execution until the end.

---

## 25. CI/CD, environments and publication

The latest explicit build preference in the supplied history is CircleCI. A November 26 document proposes Cloudflare Workers Builds as a primary candidate. Neither source proves the current active pipeline. Inspect the accepted CI ADR and actual configuration before replacing systems. [U01; S05]

Historical release direction included scheduled production promotion at 02:30 Asia/Kolkata during stabilization, moving toward weekly releases, with affected-service builds, a hotfix path, observability and rollback. This is historical policy intent, not a verified active schedule. Do not create a new schedule or enable production-on-push based on this document alone.

Keep source sync, validation, build, preview, staging, production promotion and mirror reconciliation distinct. Determine whether GitHub or Bitbucket is currently authoritative: an older document names GitHub canonical/Bitbucket mirror, while newer reports mention Bitbucket pushes and promotion questions.

For a release, record source commit/branch, build and release identifiers, contract/package versions, artifact digest where available, provider/deployment version, timestamps and evidence. Distinguish runtime deployment from npm publication, registry submission, host marketplace listing and user/admin installation. [S05]

A working Replit preview is not proof that production has changed. A green CI result is not proof of an external user's end-to-end operation. Retain the current deployment owner and approval policy; prepare concrete changes and verification before any required final promotion approval.

---

## 26. Open decisions and verification register

| Item | Known input | Required next action |
| --- | --- | --- |
| Replit destination | Two editable Platform app copies found. | Use the explicitly selected project; inspect its connected source. |
| Current main/dev/staging | Prior concerns about main lag and two remotes. | Inspect current refs, commits, open changes and release mapping. |
| Human auth provider | Latest user target Clerk; December 2 report says Neon supersedes. | Reconcile latest accepted ADR, source and deployment before migration. |
| Auth compatibility | Older Neon/Descope paths in history. | Identify current accepted issuers and documented retirement/migration status. |
| Storage roles | Older CouchDB/Redis diagrams; later D1/KV mapping reported. | Read current storage ADR and service bindings. |
| App naming | ai-home and agentic-home occur in history. | Confirm canonical path and alias handling; avoid duplicate apps. |
| Fabric serving/redirects | Scaffold reported; redirect held pending destination. | Verify host/binding/deploy and each existing route owner. |
| Shared packages | Public/private mapping and six empty boundaries reported. | Inspect implementation, built artifacts, registry access and consumer adoption. |
| Domain catalogue | D01–D13 target; D13 pack historically absent. | Export current registry and Marketplace mapping. |
| One Auth / host discovery | Historical integration/discovery concerns. | Trace exact fresh-user failure boundary; distinguish consent, discovery, ingestion and execution. |
| Backend release | Earlier wiring report says a Gateway release needed. | Compare deployed OpenAPI/version to current frontend bindings. |
| CI owner | CircleCI user instruction versus Workers Builds proposal. | Verify accepted pipeline and deployment policy. |
| Customer proof | Older S6/S7 evidence and founder tests. | Run fresh external acceptance; do not reuse historical success as current proof. |
| Provider/platform blockers | Historical credit and deployment failures. | Inspect current error and complete independent work; do not assume stale blockers persist. |
| Host identity | Continue with ChatGPT requested. | Verify actual supported identity/connection mechanism. |
| Adaptive agents/RAG | Requested workstreams with incomplete current evidence. | Inspect current owners/contracts, then classify implemented, partial or absent. |

Complete useful independent work before asking the user a genuinely unresolved decision. Explain the specific conflict, alternatives and effect. Do not repeatedly ask for approvals already granted in the applicable task, and do not use an old prompt's approval language to manufacture a new blanket gate.

---

## 27. Definition of done and reporting

A feature is complete only to the level actually evidenced. Use the established ladder where useful:

**L0 identified → L1 implemented → L2 contracted → L3 wired → L4 reachable → L5 authorized operation → L6 end-to-end evidence.** [S05]

For each meaningful increment report:

- What changed and why.
- The actual owning app/service/package.
- Exact source commit/branch and any review reference.
- Relevant build/typecheck/test results and their scope.
- Authenticated runtime evidence where available.
- External provider read/write/readback evidence where applicable.
- Deployment/publication/host-install status separately.
- Precise remaining blockers and the next step.

Do not report “all done” from screen counts, stub routes, sample data, passing tests that never touch the real contract, a founder-only session, or a provider acknowledgement without reconciliation.

The complete product includes operating context, work, human authority, AI execution and continuity across customer-chosen surfaces. The first vertical proof is the milestone that enables orderly expansion; it is not a claim that all 296 domain screens and shared modules are complete.

---

## 28. Source register

These references make the handover traceable. The package carries the actionable synthesis and full screen inventory so Replit does not depend on access to a ChatGPT account.

| Ref | Source | Authority and use |
| --- | --- | --- |
| U01 | Supplied user memory and recent explicit corrections, including October 23, November 26/30, December 2/3/6. | Latest naming, independent Platform, optional Workspace, one Twin, tenant pools, app boundaries, external acceptance and build preference. Conversation context, not a runtime audit. |
| U02 | Supplied latest implementation/continuation excerpts. | d95f34841 route queue; 49281753a phase report; b060292f2 execution report; Lovable project and setting authorizations. Truncated where noted. |
| S01 | Pasted text(20261203-000910).txt, saved December 3. | Master target inventory: seven shared apps, 13 domains, 296 domain screens, shared surfaces, journeys and states. |
| S02 | Pasted text(20261202-104543).txt, saved December 2. | Historical shell/package/domain/Fabric implementation report; auth/storage contradictions; no publication/deployment claimed in that report. |
| S03 | Pasted text(1).txt, saved December 3 at 13:48 UTC. | Three customer adoption paths, cross-application context/KPIs, human decisions and headless acceptance. |
| S04 | Spine_Platform_Console_Continuation_Prompt.md, saved November 9. | Integration Manager IM01–IM12, readiness, authority, customer/operator separation, continuity and implementation evidence. Later external-user and app/naming corrections apply. |
| S05 | SpineWorkspace_Canonical_Ecosystem.md, saved November 26. | Proposed ecosystem/package/registry/runtime baseline; explicitly not a live audit. Later package, app and branding corrections apply. |
| S06 | Spine Workspace Human Workbench.txt, saved December 2. | Captured restored UI with explicit sample-data label; reference experience only. |
| S07 | spine-customer-facing-website-copy.md and spine-marketing-frame-aligned-copy.md, saved December 6. | Positioning and illustrative proof UX. Product names in those drafts are superseded by the later supplied branding correction. |
| R01 | Connected Replit app search in this KT, December 9. | Exact editable app names and URLs only; no code/deploy verification. |
| W01 | Replit replit.md documentation, accessed December 9. | Root project context behavior and concise-context guidance. |
| W02 | Replit import-from-provider documentation, accessed December 9. | Existing-source import and limits of what is carried across. |
| W03 | Replit Secrets documentation, accessed December 9. | Secret/environment configuration reference. |

### Source links

- S01: https://chatgpt.com/library?file_id=libfile_9d7ce3791f1c8191a188f2c2e4c0c3ed&account_id=personal
- S02: https://chatgpt.com/library?file_id=libfile_a29b181f38408191be163fd24b1b37f1&account_id=personal
- S03: https://chatgpt.com/library?file_id=libfile_fde3_f-94e2c9d34a948191823ac9aacd20d3a4_e39c2b2b293881918b060bf66649c665&account_id=personal
- S04: https://chatgpt.com/library?file_id=libfile_f606700d43348191a0fa0e403c42967f&account_id=personal
- S05: https://chatgpt.com/library?file_id=libfile_981ba66d8b5c819188e78cbd8e2d940c&account_id=personal
- S06: https://chatgpt.com/library?file_id=libfile_fde3_f-50ce4c4b67c08191b023989a133dce9a_e39c2b2b293881918b060bf66649c665&account_id=personal
- S07a: https://chatgpt.com/library?file_id=libfile_fde3_f-09241f8118a48191966dcb3382911df0_e39c2b2b293881918b060bf66649c665&account_id=personal
- S07b: https://chatgpt.com/library?file_id=libfile_fde3_f-2fd12de3e2308191aef2a94b09d77cac_e39c2b2b293881918b060bf66649c665&account_id=personal
- W01: https://docs.replit.com/features/project-setup/replit-dot-md
- W02: https://docs.replit.com/build/import-from-providers
- W03: https://docs.replit.com/core-concepts/project-editor/app-setup/secrets

**End of knowledge transfer.** Continue by reading the first-session runbook and populating current evidence, while preserving the product and authority decisions above.

