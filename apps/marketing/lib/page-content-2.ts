/**
 * Structured verbatim copy — part 2: remaining product pages, connect pages,
 * and resource pages. Source: approved product-site content edition (17 Oct
 * 2026). Brand = "Spine Workspace" per the approved public-copy update (18 Oct 2026). No fabricated proof.
 */

import type { SitePage } from "./page-content";

const SIGNUP = "https://app.spineworkspace.com/signup";

export const PRODUCT_PAGES_2: Record<string, SitePage> = {
  platform: {
    slug: "platform",
    seoTitle: "Spine Platform | Control the Connected Workspace",
    metaDescription:
      "Administer tenants, workspaces, connections, MCP networks, capabilities, governance, and environment health through the Spine Platform control plane.",
    eyebrow: "The operating control plane",
    title: "Give connected work a place to be governed.",
    lead: "Workbench is where people do the work. Spine Fabric holds governed business context. Spine Runtime handles authorized execution. Spine Platform is where the environment behind that work is configured, observed, and controlled.",
    blocks: [
      { kind: "h2", text: "The controls behind a connected workspace" },
      { kind: "defs", items: [
        { term: "Tenants and workspaces", body: "Establish operating boundaries, organization context, environments, roles, and membership-related configuration." },
        { term: "Connection management", body: "Inspect discovered providers and connection projections; review connectivity, health, ownership, and activation state." },
        { term: "MCP Network", body: "Manage the relevant MCP server and tool estate, client access, routes, and supported network capabilities." },
        { term: "Capability catalog", body: "Understand which business intents, resource types, and operations are available, enabled, restricted, or awaiting configuration." },
        { term: "Governance", body: "Configure policy boundaries and inspect decisions, requested approvals, and execution constraints." },
        { term: "Environment operations", body: "Review service readiness, runtime profiles, operational signals, and available telemetry. A missing signal stays unknown." },
      ] },
      { kind: "h2", text: "Platform controls and Platform Console are different" },
      { kind: "prose", text: "Spine Platform is the control surface for configuration and operational actions. Spine Platform Console is the privileged estate view for authorized founders and platform operators—organizations, users, service health, alerts, approvals, and change records. The console consumes actual authority APIs where available; it must not manufacture counts or claim infrastructure health without telemetry." },
      { kind: "h2", text: "Built for shared control, not permission shortcuts" },
      { kind: "prose", text: "Administrative access is a responsibility, not a way around tenant isolation or source-system permissions. A projected connector does not make Spine the owner of the host's credential or authority." },
    ],
    primaryCta: { label: "Explore platform capabilities", href: "/features" },
    secondaryCta: { label: "Talk about enterprise controls", href: "/contact" },
  },

  "one-access": {
    slug: "one-access",
    seoTitle: "One Auth and One Access | Spine Workspace",
    metaDescription:
      "Unify entry through identity, organization and workspace resolution, consent, host binding, grants, and permission-aware capabilities.",
    eyebrow: "Identity and access for people and AI hosts",
    title: "One entry. The right workspace. The right authority.",
    lead: "Changing an AI host, opening the Workbench, or moving from a personal view into team work should not mean rebuilding your business identity. One Auth establishes the authenticated person and the organization/workspace they are acting in.",
    blocks: [
      { kind: "h2", text: "An identity journey that understands work" },
      { kind: "defs", items: [
        { term: "Sign up and sign in", body: "Enter through supported authentication methods without inventing a new identity per tool." },
        { term: "Tenant and workspace resolution", body: "Determine which organization, workspace, and environment the session belongs to." },
        { term: "Consent and grants", body: "See when a connected client requests access and which scopes may be granted or withdrawn." },
        { term: "Sessions and clients", body: "Understand authorized sessions and applications, subject to the connected identity service and current product configuration." },
        { term: "Host-aware access", body: "Associate an external host with the authenticated workspace while preserving host-specific limitations." },
      ] },
      { kind: "h2", text: "One Access Console" },
      { kind: "prose", text: "For authorized operators, a specialized console organizes host inventory, capability-by-host matrices, grants, discovery state, publications, and activity. A matrix makes differences legible: connected, shared, available, approval required, missing authentication, denied, expired, revoked, unsupported, and configuration required are not interchangeable." },
      { kind: "h2", text: "Discovery does not grant execution" },
      { kind: "prose", text: "Being able to see that a tool exists is different from having permission to read a resource or perform a mutation. One Access helps make those boundaries explicit." },
    ],
    primaryCta: { label: "Get started with One Auth", href: SIGNUP },
    secondaryCta: { label: "Understand host authorization", href: "/connect/hosts" },
  },

  activation: {
    slug: "activation",
    seoTitle: "Workspace Activation | Get Started With Spine Workspace",
    metaDescription:
      "Configure organization context, goals, roles, host discovery, connector permissions, and workspace readiness before moving into daily work.",
    eyebrow: "Your first workspace journey",
    title: "Start working. Let context grow as connections become ready.",
    lead: "The first experience should not be a blank dashboard or an intimidating integration project. Activation helps your workspace understand who you are, what the organization does, what matters, and which sources are ready.",
    blocks: [
      { kind: "h2", text: "A guided setup with visible progress" },
      { kind: "steps", items: [
        "Welcome: See the activation journey and preserve the initiating host and destination.",
        "Identity and organization: Confirm the right person and business context.",
        "Organization profile: Add industry, size, functions, products or services, and working terminology.",
        "Goals and KPIs: Identify priorities that make initial context useful.",
        "Workspace setup: Confirm environment, membership, and role boundaries.",
        "Host and source discovery: Inspect what the selected host actually exposes.",
        "Connector selection: Choose or inherit suitable authorized connections where supported.",
        "Readiness: Validate identity, binding, available schema, and the state of data processing.",
        "Invite teammates: Add colleagues and initial access when ready.",
        "Complete: Enter your workspace and continue work.",
      ] },
      { kind: "prose", text: "Some optional steps can happen later. The aim is first useful work, not forcing every possible integration on day one." },
      { kind: "h2", text: "A truthful readiness view" },
      { kind: "prose", text: "A connected host may be ready while a source sync is pending. A source may be authorized while no business context has been projected. Activation distinguishes these states so users know what can be relied upon." },
    ],
    primaryCta: { label: "Create your workspace", href: SIGNUP },
    secondaryCta: { label: "How connection readiness works", href: "/connect/hosts" },
  },

  connector: {
    slug: "connector",
    seoTitle: "Connector Management | Spine Workspace",
    metaDescription:
      "Discover, authorize, test, monitor, and manage supported host-native and workspace connections with clear capability and health states.",
    eyebrow: "The connection lifecycle",
    title: "Connections should be reusable, visible, and accountable.",
    lead: "Every new agent or workspace view should not require a new copy of the same integration. Where an authorized host already provides a connector, Spine can use that capability path and preserve the business context around it.",
    blocks: [
      { kind: "h2", text: "Find the right capability" },
      { kind: "prose", text: "Explore categories such as CRM, communications, productivity, support, finance, storage, data, developer tools, and MCP. Filter by provider, operation, connection type, and actual availability." },
      { kind: "h2", text: "Know where authority lives" },
      { kind: "defs", items: [
        { term: "Host-native", body: "An existing host connection exposes supported resources or tools; the host retains underlying connection authority." },
        { term: "Workspace-authorized", body: "A supported direct connection can be configured through the applicable approved OAuth or credential flow." },
        { term: "MCP", body: "A compatible server exposes tools under its own protocol and authorization requirements." },
      ] },
      { kind: "h2", text: "The lifecycle matters" },
      { kind: "prose", text: "Discover → Review → Authorize → Test → Use → Monitor → Refresh or Revoke. Each transition has a meaningful state. \u201CAvailable\u201D is not \u201CConnected.\u201D \u201CConnected\u201D is not \u201CSynced.\u201D \u201CSynced\u201D is not permission to execute every operation." },
      { kind: "h2", text: "Provider-agnostic by contract" },
      { kind: "prose", text: "Spine can describe a business intent such as updating an account or fetching customer context while the selected adapter maps the operation to provider-specific resource types and traits. The provider's actual support and authorization still determine the result." },
    ],
    primaryCta: { label: "Explore connections", href: "/connect/integrations" },
    secondaryCta: { label: "Connect an AI host", href: "/connect/hosts" },
  },

  canvas: {
    slug: "canvas",
    seoTitle: "Work Canvas | Connected Context in Spine Workbench",
    metaDescription:
      "Compose work, notes, evidence, decisions, and linked business context around the operational views in Spine Workbench.",
    eyebrow: "A context canvas alongside the source-backed view",
    title: "Keep the work structured. Give its context room to grow.",
    lead: "A table tells you the status of a task. A document explains the decision. A signal shows what changed. Work Canvas is designed to hold those connected pieces beside the operational view—without declaring the document to be the authority for every underlying field.",
    blocks: [
      { kind: "h2", text: "Two complementary modes" },
      { kind: "defs", items: [
        { term: "View — operational truth", body: "Tables, boards, dashboards, and approved action states derived from authorized business projections." },
        { term: "Canvas — connected context", body: "Narrative blocks, related entities, initiatives, decisions, signals, and spatial links that explain the work around those records." },
      ] },
      { kind: "h2", text: "Build understanding in place" },
      { kind: "prose", text: "Link a customer decision to a commitment. Carry source evidence into a review. Organize an initiative around the people, records, and actions it depends upon. Invite Twin to help assemble context where the corresponding functionality is available." },
      { kind: "h2", text: "Source-aware by design" },
      { kind: "prose", text: "No contextual block should quietly become a fabricated business fact. Where a relationship is not available, the Canvas can remain empty or explicitly indicate that further hydration is needed." },
    ],
    primaryCta: { label: "Explore Work Canvas", href: SIGNUP },
    secondaryCta: { label: "Explore Workbench", href: "/product/workbench" },
  },

  "context-and-memory": {
    slug: "context-and-memory",
    seoTitle: "Context and Continuity | Spine Workspace",
    metaDescription:
      "Keep business entities, decisions, knowledge, source lineage, reconciliation, and organizational memory distinct and governed.",
    eyebrow: "Memory with provenance",
    title: "Remember the business decision, not just the conversation.",
    lead: "Useful organizational memory is not a pile of transcripts. It is a record of relevant facts, commitments, decisions, source evidence, and observed outcomes that a future person or authorized AI counterpart can understand.",
    blocks: [
      { kind: "h2", text: "Context has different responsibilities" },
      { kind: "defs", items: [
        { term: "Personal knowledge", body: "Working notes, ideas, references, and material under the owner's scope." },
        { term: "Work continuity", body: "The state of a task, initiative, proposal, delegation, or outcome that can be revisited." },
        { term: "Organizational knowledge", body: "Promoted, approved knowledge meant to be shared under the organization's policy." },
        { term: "Business records", body: "Linked canonical entities and their relationships to authoritative sources." },
      ] },
      { kind: "h2", text: "Book of Records" },
      { kind: "prose", text: "Follow decisions, snapshots, episodes, learnings, lineage, reconciliation, and compliance-related evidence through a source-aware work surface. A missing lineage graph should say \u201Cnot available,\u201D not display invented edges." },
      { kind: "h2", text: "Knowledge has a promotion lifecycle" },
      { kind: "prose", text: "Capturing an idea does not make it an organization-wide truth. Review and promotion preserve the difference between candidate context and approved shared knowledge." },
      { kind: "h2", text: "Conflicts should stay visible" },
      { kind: "prose", text: "If a CRM field, invoice, and meeting note disagree, retain provenance and raise the conflict for resolution. Continuity is strengthened by knowing what is uncertain." },
    ],
    primaryCta: { label: "Explore the Book of Records", href: SIGNUP },
    secondaryCta: { label: "Understand Spine Fabric", href: "/product/fabric" },
  },

  approvals: {
    slug: "approvals",
    seoTitle: "Approvals and Governed Actions | Spine Workspace",
    metaDescription:
      "Review proposed actions, inspect evidence and scope, approve consequential changes, and track observed and reconciled outcomes.",
    eyebrow: "Human authority in the workflow",
    title: "From suggestion to action, with a clear line between them.",
    lead: "An AI recommendation can be helpful. It is not an authorization to change a system. Spine separates the preparation of work from approval, execution, and verified result.",
    blocks: [
      { kind: "h2", text: "A proposal you can evaluate" },
      { kind: "prose", text: "See the intended operation, affected account or entity, source context, requested scope, risk signals, and who initiated the request. Understand what will happen before granting authority." },
      { kind: "h2", text: "A meaningful decision" },
      { kind: "defs", items: [
        { term: "Approve", body: "Authorize the exact action under its applicable policy and scope." },
        { term: "Deny", body: "Stop the action and preserve the decision state." },
        { term: "Request changes", body: "Return the proposal for clarification or missing evidence where supported." },
      ] },
      { kind: "h2", text: "Follow the outcome" },
      { kind: "prose", text: "The system distinguishes a proposal, approval, submitted command, provider response, verified readback, and reconciled context update. If the result is uncertain, it stays unresolved rather than being presented as success." },
      { kind: "h2", text: "Governance is not confined to one app" },
      { kind: "prose", text: "The same authorization boundaries apply when an action originates from Workbench, Twin, or a permitted external MCP host. Delegation does not justify crossing tenant or resource boundaries." },
    ],
    primaryCta: { label: "Explore approvals", href: SIGNUP },
    secondaryCta: { label: "Explore Spine Runtime", href: "/product/runtime" },
  },

  agents: {
    slug: "agents",
    seoTitle: "Twin Goals and Agent Coordination | Spine Workspace",
    metaDescription:
      "Give Spine Twin business goals, connected entity context, reviewable plans, delegated work, and human-approved execution boundaries.",
    eyebrow: "Context-aware AI coordination",
    title: "Give AI a business objective. Keep the human decision.",
    lead: "Spine Twin is designed around an intention grounded in work: a customer renewal, an operational exception, a delivery commitment, or a decision requiring evidence.",
    blocks: [
      { kind: "h2", text: "Goals attached to real context" },
      { kind: "prose", text: "Set a goal, reference the affected entity or work item, attach permitted context, and see the plan that supports it. A goal is more useful when its owner, priority, progress, and dependencies remain visible." },
      { kind: "h2", text: "Specialized assistance, one human interaction" },
      { kind: "prose", text: "Context assembly, schema understanding, triage, domain analysis, and execution orchestration can contribute to the same work. Users should not need to operate a separate agent chat for every internal function." },
      { kind: "h2", text: "Trace the work" },
      { kind: "prose", text: "Inspect plan steps, status changes, delegated responsibilities, outputs, pending approvals, and execution receipts. The plan and its evidence should be separate from confident-sounding narrative." },
      { kind: "h2", text: "The authority ceiling stays in place" },
      { kind: "prose", text: "The Twin may prepare and coordinate within its permission envelope; it cannot create a new authorization merely by delegating a step to another agent." },
    ],
    primaryCta: { label: "Meet Spine Twin", href: "/product/twin" },
    secondaryCta: { label: "Understand governed execution", href: "/product/runtime" },
  },

  "mobile-desktop": {
    slug: "mobile-desktop",
    seoTitle: "Spine Workspace Across Devices | Mobile and Desktop",
    metaDescription:
      "Explore Spine Workspace's mobile and desktop direction for attention, notifications, approvals, and contextual work beyond the browser.",
    eyebrow: "Continuity across work surfaces",
    title: "Business context should not depend on an open browser tab.",
    lead: "The working environment changes throughout the day. A critical approval may arrive while you are away from your desk. A task started on the web may need attention from a desktop or mobile companion.",
    blocks: [
      { kind: "h2", text: "Mobile companion" },
      { kind: "prose", text: "The product codebase includes an Expo-based mobile surface with attention, signal, playbook, and settings views. The product direction includes quick review and governed approval experiences. Release availability and real device capabilities must be confirmed before any app-store download CTA is published." },
      { kind: "h2", text: "Desktop companion" },
      { kind: "prose", text: "The product codebase includes an Electron desktop shell intended to support native notifications and workspace continuity. Background processing, system-tray behavior, and OS-specific integrations should be advertised only after packaging and platform verification." },
      { kind: "h2", text: "The same boundaries follow the user" },
      { kind: "prose", text: "Moving to a different device should not expand permissions or erase the source of an action. Identity, workspace, role, and capability authority remain the foundation." },
      { kind: "note", text: "Companion availability is qualified until genuine Android, iOS, macOS, Windows, or Linux release artifacts exist and the corresponding flows pass UAT." },
    ],
    primaryCta: { label: "Explore the web Workbench", href: "/product/workbench" },
    secondaryCta: { label: "Ask about companion availability", href: "/contact" },
  },
};

export const CONNECT_RESOURCE_PAGES: Record<string, SitePage> = {
  "connect/hosts": {
    slug: "connect/hosts",
    seoTitle: "Connect AI Hosts | Spine Workspace",
    metaDescription:
      "Link supported AI hosts to your Spine Workspace with One Auth, Spine Network MCP, and governed access to permitted business context.",
    title: "Your host is where you work. Spine is where context continues.",
    lead: "Your AI host may already connect to documents, messages, tools, and MCP servers. Spine Workspace can complement that environment by creating a governed bridge to linked business context and continuity.",
    blocks: [
      { kind: "h2", text: "What \u201Chost connected\u201D actually means" },
      { kind: "defs", items: [
        { term: "Host identified", body: "The connected host and authenticated user are associated with the correct workspace." },
        { term: "Capabilities discovered", body: "The host exposes a defined set of apps, tools, or MCP capabilities that can be inspected and used within scope." },
        { term: "Permissions resolved", body: "The user, tenant, host, resource, and operation are evaluated before context or actions are made available." },
        { term: "Context flowing", body: "Permitted signals or records have been accepted and processed into an appropriate Spine Fabric state—not merely submitted to a queue." },
        { term: "Work verified", body: "Actions have a recorded outcome and, where supported, readback or reconciliation evidence." },
      ] },
      { kind: "h2", text: "Connect in four steps" },
      { kind: "steps", items: [
        "Open your host's custom MCP connection experience, if available.",
        "Add the configured Spine Network MCP endpoint or select the published listing when available.",
        "Authenticate with One Auth and choose the correct workspace.",
        "Review available capabilities and verify the connection in the host and Workbench.",
      ] },
      { kind: "h2", text: "What the connection view should show" },
      { kind: "prose", text: "Host · Connected account · Workspace · Last verified connection · Available capabilities · Permitted scopes · Sync or processing state · Needs attention." },
      { kind: "note", text: "A connected badge should never be used as proof that every downstream source has been ingested or synchronized." },
    ],
    primaryCta: { label: "Connect your host", href: SIGNUP },
    secondaryCta: { label: "Read the connection guide", href: "/product/network-mcp" },
  },

  "connect/integrations": {
    slug: "connect/integrations",
    seoTitle: "Apps and Integrations | Spine Workspace",
    metaDescription:
      "Work with authorized business apps, tools, and host-native connectors while keeping source systems authoritative.",
    title: "Keep your tools. Connect the work between them.",
    lead: "The goal is not to rebuild your software stack inside another application. Spine Workspace relates the permitted records, signals, and capabilities that already live across it.",
    blocks: [
      { kind: "h2", text: "A connection is not a data copy" },
      { kind: "prose", text: "Where supported, Spine can work through the host's existing connector. Other integrations may use an approved workspace-level connection or capability adapter. The integration model depends on the provider, host, tenant policy, and authorized scopes." },
      { kind: "h2", text: "Common categories of work" },
      { kind: "bullets", items: [
        "Customer and revenue: accounts, contacts, opportunities, customer commitments, and related activities.",
        "Communications: email, chat, meetings, calendars, and shared updates.",
        "Delivery and support: tickets, projects, tasks, incidents, and follow-ups.",
        "Knowledge: documents, notes, decisions, and source-linked references.",
        "Operations and finance: approved operational records and workflows.",
        "Developer environments: issues, code-related activity, release coordination, and permitted tools.",
      ] },
      { kind: "h2", text: "Different providers, common business capabilities" },
      { kind: "prose", text: "Spine's capability model describes business intent independently of a vendor-specific endpoint. Provider adapters map that intent to the operations and resource traits actually supported by a connection. Not every provider supports every resource or action." },
      { kind: "note", text: "Integration listings state Available, Limited availability, or Planned only after checking the deployed connector and the intended host. No logos or promises that imply an untested commercial integration." },
    ],
    primaryCta: { label: "Explore supported connections", href: "/marketplace" },
    secondaryCta: { label: "Request an integration", href: "/contact" },
  },

  marketplace: {
    slug: "marketplace",
    seoTitle: "Spine Marketplace | Hosts, Capabilities and Extensions",
    metaDescription:
      "Discover supported Spine Workspace connections, MCP capabilities, and extensions with clear activation and authorization boundaries.",
    title: "Extend your workspace without losing the context.",
    lead: "Spine Marketplace is the home for supported connections, host entry points, capability extensions, and ecosystem integrations. Each listing should make clear what it does, what it needs, and which workspaces can activate it.",
    blocks: [
      { kind: "h2", text: "Designed for deliberate activation" },
      { kind: "prose", text: "Discover a capability. Understand its resource access and scope. Connect it through the appropriate host or workspace flow. Activate only what the authenticated user and organization permit." },
      { kind: "h2", text: "For users" },
      { kind: "prose", text: "Find the connections and capabilities relevant to your work, with clear status and setup guidance." },
      { kind: "h2", text: "For builders" },
      { kind: "prose", text: "Extend Spine through well-defined capabilities and provider mappings, while respecting the same tenant and execution boundaries." },
      { kind: "h2", text: "A marketplace is not an unrestricted tool pool" },
      { kind: "prose", text: "Availability does not grant authority. Every activation and execution path remains subject to identity, binding, and policy." },
    ],
    primaryCta: { label: "Browse available connections", href: "/connect/integrations" },
    secondaryCta: { label: "Explore developer resources", href: "/developers" },
  },

  security: {
    slug: "security",
    seoTitle: "Security and Governance | Spine Workspace",
    metaDescription:
      "Learn how Spine Workspace approaches identity, tenant boundaries, scoped capabilities, human approvals, and observable execution.",
    title: "Business context is useful only when it is governed.",
    lead: "Connecting information and AI actions introduces responsibility. Spine Workspace is designed around explicit identity, scoped authority, source provenance, and accountable execution.",
    blocks: [
      { kind: "h3", text: "Identity and workspace boundaries" },
      { kind: "prose", text: "One Auth establishes the user and workspace context. The applicable role, tenant membership, host relationship, and policies constrain what can be discovered and used." },
      { kind: "h3", text: "Access is contextual" },
      { kind: "prose", text: "A connected tool does not grant unlimited access. Resource permissions, provider scopes, connection bindings, and capability policies matter independently." },
      { kind: "h3", text: "Human control over consequential actions" },
      { kind: "prose", text: "Where policy requires it, a mutating operation needs deliberate approval before dispatch. A proposal is not an execution command; a tool result is not necessarily a verified outcome." },
      { kind: "h3", text: "Provenance and reconciliation" },
      { kind: "prose", text: "Connected facts should retain source references and lineage. Executed work should be correlated with its request, observed result, and applicable continuity record." },
      { kind: "h3", text: "Separation between organizations" },
      { kind: "prose", text: "Tenant and workspace boundaries are part of the authorization model. Cross-tenant context or execution must not be available through a host connection or delegated tool call." },
      { kind: "h3", text: "Clear operational states" },
      { kind: "prose", text: "The interface should distinguish connection health, processing, verified synchronization, permission denial, stale information, and unresolved actions. Security is weakened when status badges promise more than the system has confirmed." },
      { kind: "note", text: "No certification logos, formal compliance statements, guaranteed residency, or universal encryption claims are made here without documented verification. Contact the team for deployment-specific answers." },
    ],
    primaryCta: { label: "Talk about security", href: "/contact" },
    secondaryCta: { label: "Explore governed execution", href: "/product/runtime" },
  },

  developers: {
    slug: "developers",
    seoTitle: "Developers | Spine Network MCP and Capability Architecture",
    metaDescription:
      "Build around governed business capabilities, host connections, resource models, and contextual projections with Spine Workspace.",
    title: "Build capabilities around business intent, not vendor lock-in.",
    lead: "Spine Workspace is designed to separate a business operation from the provider endpoint that happens to implement it.",
    blocks: [
      { kind: "h3", text: "Describe the intent" },
      { kind: "prose", text: "An operation such as crm.account.update expresses a business capability. A provider adapter maps that capability to a supported resource and operation through explicit configuration, resource types, and traits." },
      { kind: "h3", text: "Respect what the connection can do" },
      { kind: "prose", text: "Discovery identifies supported schemas, objects, events, and operations. Capability availability comes from actual bindings and permissions, not a hard-coded assumption that all CRMs behave alike." },
      { kind: "h3", text: "Make host integration governed" },
      { kind: "prose", text: "Spine Network MCP exposes selected context and capabilities to compatible hosts. Identity, tenant, scope, and authorization must be established before sensitive operations are available." },
      { kind: "h3", text: "Preserve the action trail" },
      { kind: "prose", text: "Request a capability, receive an authorization decision, execute through the approved path, observe the provider, and reconcile the result. Treat a provider response separately from a verified business-state change." },
      { kind: "h2", text: "Developer resources" },
      { kind: "defs", items: [
        { term: "Getting started", body: "Supported host and connection prerequisites." },
        { term: "Authentication", body: "One Auth and workspace binding concepts." },
        { term: "Capabilities", body: "Intent, schemas, resource types, traits, and provider mappings." },
        { term: "MCP", body: "Available tools, invocation patterns, and host compatibility." },
        { term: "Governance", body: "Approval, denial, replay protection, and reconciliation states." },
        { term: "Examples", body: "Account context retrieval and an approved update with readback." },
      ] },
      { kind: "note", text: "API examples, endpoint URLs, packages, and SDK installation commands are published only after the released contract is verified." },
    ],
    primaryCta: { label: "Read the documentation", href: "https://docs.spineworkspace.com/" },
    secondaryCta: { label: "Explore Spine Network MCP", href: "/product/network-mcp" },
  },

  pricing: {
    slug: "pricing",
    seoTitle: "Pricing and Access | Spine Workspace",
    metaDescription:
      "Explore Spine Workspace access for individuals, teams, and organizations, with supported connections and governed capabilities.",
    title: "Start with context. Grow with your team.",
    lead: "Every organization has a different combination of hosts, users, data sources, governance needs, and operating workflows. Choose the access model that fits the way your work is connected.",
    blocks: [
      { kind: "cards", items: [
        { title: "Explore Spine Workspace", body: "For an individual or an initial team evaluating role-aware Workbench, an authorized host connection, and connected business context." },
        { title: "Team and organization deployment", body: "For teams that need shared workspaces, role-aware context, approvals, administrative controls, and defined capability access." },
        { title: "Enterprise requirements", body: "For organizations evaluating federated identity, more complex policy boundaries, deployment considerations, and integration needs." },
      ] },
      { kind: "h2", text: "Pricing FAQ" },
      { kind: "defs", items: [
        { term: "How much does Spine Workspace cost?", body: "Published prices and included quotas will appear here when commercial plans are finalized. Until then, contact the team for current access and deployment options." },
        { term: "Does Spine Workspace include subscriptions to my AI host or business apps?", body: "No. Host, provider, and model charges are governed by their own commercial terms and your configuration." },
        { term: "Does every plan include every connector?", body: "Availability depends on host support, adapter readiness, workspace configuration, and your permissions. Plan entitlements are published only after they are finalized." },
      ] },
    ],
    primaryCta: { label: "Get started", href: SIGNUP },
    secondaryCta: { label: "Talk to the team", href: "/contact" },
  },

  "get-started": {
    slug: "get-started",
    seoTitle: "Get Started | Spine Workspace",
    metaDescription:
      "Start Spine Workspace from the product website or connect Spine Network MCP from a compatible AI host.",
    title: "Your workspace starts where your work already is.",
    lead: "Choose the path that fits how you want to begin. Both paths lead to an authenticated, authorized Spine Workspace.",
    blocks: [
      { kind: "h2", text: "Option 1: Start from the product website" },
      { kind: "prose", text: "Best for: People and teams setting up their first workspace." },
      { kind: "steps", items: [
        "Create an account or sign in with a supported One Auth method.",
        "Choose or join the right organization and workspace.",
        "Set up your role and relevant working context.",
        "Connect a supported host or authorized data environment.",
        "Open Workbench and follow the connection and context status.",
      ] },
      { kind: "h2", text: "Option 2: Start inside an AI host" },
      { kind: "prose", text: "Best for: Users of a compatible AI host with custom MCP support." },
      { kind: "steps", items: [
        "Add Spine Network MCP through the host's supported connection flow.",
        "Authenticate through One Auth.",
        "Confirm workspace, host association, and permitted scopes.",
        "Inspect which Spine capabilities the host can use.",
        "Continue in the host, or open the same authorized workspace in Workbench.",
      ] },
      { kind: "h2", text: "What if my host is not supported yet?" },
      { kind: "prose", text: "You can still explore workspace access where available. Ask the team about the host you use and its connector capabilities. A host not supporting MCP or required permissions cannot be treated as connected." },
    ],
    primaryCta: { label: "Create your workspace", href: SIGNUP },
    secondaryCta: { label: "Ask about host support", href: "/contact" },
  },

  features: {
    slug: "features",
    seoTitle: "Features | Explore Spine Workspace",
    metaDescription:
      "Browse Spine Workspace capabilities across daily work, domain views, One Auth, Activation, Connector, Platform, Twin, Fabric, MCP, and governed action.",
    title: "More than one feature. An entire workspace for connected business work.",
    lead: "The feature directory organizes the different ways Spine Workspace supports individuals, teams, administrators, and AI hosts. Availability depends on the current environment, connected sources, permissions, and product release.",
    blocks: [
      { kind: "cards", items: [
        { title: "Daily work", body: "My Work · Today · Inbox · Tasks · My Queue · Approvals · Notifications · Recent Work · Favorites · Bookmarks · Activity · Workspace search · Profile and settings · Templates." },
        { title: "Communications and collaboration", body: "Email · Calendar · Meetings · Chat · Calls · Shared documents · Activity feeds · Notes · Knowledge · Brainstorming · Source-linked account conversations." },
        { title: "Business-context views", body: "Account 360 · Account Master · Account Health · At Risk · Success Plans · Risk Register · Engagement Log · Account Team · Relationships · Business Context · Company Growth · Initiatives · Value Streams · Objectives · Stakeholder Outcomes · Decision Log." },
        { title: "Revenue and customer lifecycle", body: "Accounts · Contacts · Deals · Pipeline · Client Detail · Quotes · Contracts · Activities · Enablement · Performance · Capacity · Commissions · Territories · Quotas · Forecasting · Pending Review." },
        { title: "Operations, finance, and sourcing", body: "Business Operations Cockpit · Strategic Hub · Operations Center · Business Intelligence · Metrics · Data Sources · Invoices · Invoice Approvals · Expenses · Banking · Budgets · Revenue · Subscriptions · Tax · Procurement Catalog · Purchase Orders · Vendors · Contracts · Spend · Spend Insights · Renewals." },
        { title: "Product, engineering, marketing, and support", body: "Roadmap · Features · Projects · Sprints · Bugs · Code Reviews · Architecture · Deployments · Releases · Incidents · Customer Feedback · Campaigns · Attribution · Audiences · Content · Email Studio · Forms · Launches · Marketing Calendar · Tickets · Escalations · SLAs · Satisfaction · Support Knowledge." },
        { title: "Knowledge, continuity, and Canvas", body: "Connected entity context · Relationships · Provenance · Lineage · Records · Snapshots · Episodes · Decisions · Reconciliation · Learnings · Context Canvas · Personal Knowledge · Organization Memory promotion · Work continuity." },
        { title: "Twin and agentic work", body: "Context assembly · Goal setting · Entity anchoring · Plan steps · Agent participation · Triage · Recommendations · Proposals · Human review · Execution timeline · Artifact inspection · Observed outcomes." },
        { title: "Identity, activation, and connections", body: "Sign in and sign up · Consent · Sessions · Client grants · Organizations and workspaces · Role resolution · Org profile · Goals and KPIs · Host discovery · Connector selection · Readiness checks · Invite teammates · Connection health · Capability matrices · Host authorizations." },
        { title: "Platform and governance", body: "Tenant controls · Workspace controls · Connector registry · MCP server and tool catalog · Capability catalog · Runtime profiles · Governance policies · Approval queues · API access management · Service health · Audit and change records · Platform Console · One Access Console." },
        { title: "AI-host interoperability", body: "Spine Network MCP · Host connection · Tool discovery · Available capability inspection · Authorized business-context fetch · Provider-independent capability intent · Governed dispatch · Observation and reconciliation · Cross-surface continuity." },
      ] },
      { kind: "note", text: "This directory describes the product architecture and coded work surfaces. A view name alone does not prove live data, provider coverage, a functional action, commercial plan inclusion, or availability to every tenant." },
    ],
    primaryCta: { label: "Get started", href: SIGNUP },
    secondaryCta: { label: "Explore product architecture", href: "/product" },
  },
};
