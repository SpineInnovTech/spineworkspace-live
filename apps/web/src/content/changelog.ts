export type ChangelogCategory = "feature" | "improvement" | "fix" | "security";

export type ChangelogEntry = {
  /** ISO date of the release, or the closing date of the period it covers. */
  date: string;
  /** Optional release label shown beside the date. */
  version?: string;
  /** Optional period covered when the entry summarises a run of work. */
  period?: string;
  title: string;
  category: ChangelogCategory;
  /** One-paragraph narrative shown above the bullet list. */
  description?: string;
  items: string[];
};

export const CATEGORY_LABELS: Record<ChangelogCategory, string> = {
  feature: "Features",
  improvement: "Improvements",
  fix: "Fixes",
  security: "Security",
};

export const changelog: ChangelogEntry[] = [
  {
    date: "2026-07-29",
    version: "Unreleased",
    period: "2026-07-22 → 2026-07-29",
    title: "Single auth node, publishable packages, and the canonical Spine schema",
    category: "feature",
    description:
      "Identity converges on one provider, the Spine gets a canonical schema with a seeded connector catalog, and the platform gains publishable packages plus a staged, manually released deployment lane.",
    items: [
      "Clerk is the canonical browser identity; Descope remains a development fallback and is disabled in production.",
      "Canonical Spine schema defined — 114 tables, 39 indexes, and seed data, with a Customer Zero account-intelligence domain of 16 tables, 32 indexes, and 3 views.",
      "Connector catalog completed at 64 connectors with real brand assets, seeded into the database and served through the Gateway; Vercel joins as a first-class connector.",
      "IW Spine Network published as an MCP server for external AI tools, renamed from spine-mcp to lock the naming hierarchy.",
      "Marketplace acquisition contract, workspace discovery types, and activation/connection endpoints aligned to the canonical Spine contract.",
      "Governance hardening migrations plus a governance-state scaffold; MCP pool filtering enforces allowed tenants and users.",
      "Frozen integration contracts shipped as @integratewise/contracts, alongside the public SDK and Spine schema packages and a platform/service catalogue API.",
      "Releases move to staged core worker lanes with manual production dispatch.",
    ],
  },
  {
    date: "2026-07-21",
    version: "1.0.0-alpha",
    title: "Architecture freeze — one composition layer",
    category: "feature",
    description:
      "The composition layer is frozen. A single Projection Engine produces the shared workbench, the Gateway stops assembling entities, and CI enforces the boundaries.",
    items: [
      "Projection Engine becomes the sole composition layer, assembling entities, relationships, capabilities, governance, knowledge, signals, and readiness.",
      "SharedWorkbench contract frozen at v1 with TypeScript types and a JSON schema.",
      "Seven architecture decision records published, covering composition, canonical writes, derived intelligence, and governance placement.",
      "CI architecture boundary checks enforce that no package other than the Projection Engine produces a shared workbench.",
      "Gateway reduced to auth, routing, and response formatting.",
    ],
  },
  {
    date: "2026-07-20",
    period: "2026-07-15 → 2026-07-20",
    title: "Schema AI, scheduled tasks, and the activation pipeline",
    category: "feature",
    description:
      "Discovery and the capability registry gain a platform layer between them, scheduling becomes a governed capability, and activation is extracted from onboarding into its own pipeline.",
    items: [
      "Schema AI service added as the platform layer between discovery and the capability registry.",
      "Task management gains scheduling, cron parsing, watches, templates, dead-letter APIs, and MCP pool registration.",
      "Marketplace and connector activation pipeline extracted from onboarding into a standalone surface.",
      "Cloudflare Pages deployment contract established for the web app; docs and portfolio surfaces published.",
      "Human-in-the-loop orchestrator completed in the Gateway, with capability routing wired through ADK middleware.",
    ],
  },
  {
    date: "2026-07-14",
    period: "2026-07-08 → 2026-07-14",
    title: "Connection hub, marketplace activation, and the operational workbench",
    category: "feature",
    description:
      "Connections consolidate behind one hub, the marketplace becomes the way work gets activated, and the workbench settles into a single surface with entity lenses.",
    items: [
      "Descope connection hub wired end to end — provider management MCP, OAuth contract, callback handling, and authoritative connection resource IDs.",
      "Enterprise Activation Hub makes integration outcome-led rather than connector-led, replacing sales and demo calls to action.",
      "Operational workbench consolidated to one surface with many entity lenses, plus a leads workbench with local-first writes.",
      "Signals extracted into a standalone service with observe() and replay().",
      "Docs routes published with curated content; marketing and workbench surfaces moved to slug-based routing.",
    ],
  },
  {
    date: "2026-07-07",
    version: "0.1.0-core",
    period: "2026-07-01 → 2026-07-07",
    title: "Platform boundary, capability fabric, and the Customer Zero flow",
    category: "feature",
    description:
      "The frontend gets an explicit platform boundary, capabilities become plane-aware, and Customer Zero runs the full signup → enable → hydrate journey.",
    items: [
      "Platform boundary layer and capability-fabric router added to the web app; role-to-capability mappings shipped for 12 roles.",
      "Customer Zero activation flow completed — signup, enablement, hydration, Entity 360 schema, and a resolving ingestion pipeline.",
      "Plane-aware capability fabric with an AI marketplace and provider definitions for connected models.",
      "Auth migrated from Clerk to Stack Auth and then to Descope behind a project-ID flag.",
      "Marketing site rebuilt as the canonical surface for integratewise.ai with SEO assets and analytics wiring.",
    ],
  },
  {
    date: "2026-06-30",
    period: "2026-06-16 → 2026-06-30",
    title: "De-Supabase, governed handoff, and the projection facade",
    category: "feature",
    description:
      "The platform moves to a Cloudflare-native data path, work handed to the Twin becomes a governed package with outcomes and timeouts, and projections are wired behind a facade.",
    items: [
      "Active services migrated to a D1-primary data path; Supabase bindings and packages removed from the product path.",
      "Canonical handoff package schema with a state machine, outcome ingestion API, timeout durable object, and promotion of outcomes into memory.",
      "Projection facade layer wired across services, with context gating and capability-oriented resolution replacing service-oriented reads.",
      "@integratewise/sdk and @integratewise/ui extracted as packages; Nango Connect wired end to end for tenant connections.",
      "Google and GitHub social login shipped through the Gateway, with tenant-scoped RBAC in D1.",
      "Memory writeback hardened with retries, structured logging, and a dead-letter queue.",
    ],
  },
  {
    date: "2026-06-15",
    period: "2026-06-01 → 2026-06-15",
    title: "Cloudflare-native runtime, native Twin, and the memory loop",
    category: "feature",
    description:
      "The runtime moves to the edge: Gateway-owned auth and projections, a tenant-isolated agent runtime, a native Twin surface, and a memory loop that indexes what the platform learns.",
    items: [
      "Gateway owns auth (signup, login, session) and serves projection endpoints for morning context, Entity 360, governance, and inbox.",
      "Tenant-isolated agent runtime with JWT verification, durable objects, streaming chat, and model fallback.",
      "Native Twin surface replaces the embedded external chat, and Twin answers ground in the Spine projection rather than calling source systems.",
      "GitHub connector maps to canonical Spine entities, with an engineering projection read path served from the Spine.",
      "Memory loop indexes via AI Search, with a bulk indexer and encrypted vault writes through the pipeline.",
      "Multi-environment deployment (dev, test, prod) with observability enabled across services.",
    ],
  },
  {
    date: "2026-05-31",
    period: "2026-05-01 → 2026-05-31",
    title: "Execution layer, memory substrate, and resilience",
    category: "feature",
    description:
      "Hermes lands as the execution layer, memory becomes a substrate rather than a side effect, and the Gateway learns to degrade gracefully.",
    items: [
      "Hermes execution worker deployed with a synthesis pipeline, knowledge model, and outcome queue consumer.",
      "Memory substrate shipped — conversational and organisation memory schemas, continuity service, and memory routes on the pipeline worker.",
      "Gateway resilience layer with retries, circuit breaking, model switching, and health probes.",
      "Signal analysis rewritten in TypeScript, removing the Python client from the product path.",
      "Personal and work shells introduced with shared cognition overlays and a locked sidebar structure.",
    ],
  },
  {
    date: "2026-04-30",
    period: "2026-04-01 → 2026-04-30",
    title: "Entity 360, human-in-the-loop actions, and real data everywhere",
    category: "feature",
    description:
      "The workbench stops showing sample data. Entity 360 becomes the unified read surface, actions route through an approval queue, and connector coverage expands.",
    items: [
      "Entity 360 API established as the unified data surface, with identity resolution and duplicate resolution review flows.",
      "Human-in-the-loop approval queue wired into work surfaces, with action templates, execution status, and write-back to source systems.",
      "Entity-scoped Twin chat grounded in Entity 360 context.",
      "Schema-driven sync replaces placeholder connector wiring; six India and Dubai market connectors added.",
      "Billing wired end to end from signup through checkout to entitlements.",
      "Hardcoded and demo data removed across domain views; dead UI files cleaned up.",
    ],
  },
  {
    date: "2026-03-31",
    period: "2026-03-01 → 2026-03-31",
    title: "Spine pipeline, outcome learning, and the onboarding rebuild",
    category: "feature",
    description:
      "The cognitive loop closes: signals become entities, outcomes feed back into adjustments, and onboarding is rebuilt around schema protection.",
    items: [
      "Signal pipeline hardened with canonical ID extraction and contract-drift tests.",
      "Outcome learning and automated adjustment loop shipped with supporting migrations.",
      "Approval enforcement and governance gates added to the triage flow.",
      "Onboarding redesigned as a progressive flow wired to the workspace and Spine layers.",
      "Customer success and support connector set implemented; unified Entity 360 replaces per-domain lookups.",
      "Design system consolidated on brand tokens across landing, workspace, and shell surfaces.",
    ],
  },
  {
    date: "2026-02-28",
    period: "2026-02-12 → 2026-02-28",
    title: "Foundation — monorepo, RBAC shell, and canonical Spine types",
    category: "feature",
    description:
      "The platform starts here: one repository, a role-aware shell, and the first canonical description of the Spine.",
    items: [
      "Monorepo consolidated — web app, packages, services, and documentation in a single repository with shared TypeScript configuration and CI.",
      "Role-based unified shell with domain injection across departmental shells and role-aware navigation.",
      "RBAC middleware, permission checking, and a user context API wired through the backend.",
      "Canonical Spine entity types and the first architecture diagram published.",
      "Secrets removed from history and ignore rules established.",
    ],
  },
  {
    date: "2026-01-31",
    period: "2026-01-01 → 2026-01-31",
    title: "The first workspace — loaders, flows, and lenses",
    category: "feature",
    description:
      "Before the platform repository existed, the workspace took shape: an edge-first multi-tenant application with an AI loader, a webhook flow system, and the first governed admin surfaces.",
    items: [
      "Edge-first multi-tenant workspace with three-lens routing, a canonical page set, and the supporting database schema.",
      "AI Loader shipped in two stages with Spine contracts, governance, operational health, and file ingestion.",
      "Two-Loop architecture — Context-to-Truth and Tool-to-Truth — implemented end to end.",
      "Flow system with an AI relay, embeddings service, triage centre and bot, Slack app, and 30+ webhook endpoints behind a tool registry.",
      "Technical Account Management cockpit, admin console with governance controls, billing, and bring-your-own-model support.",
      "Repositories consolidated into one Turborepo monorepo; namespace migrated to @integratewise/*.",
    ],
  },
  {
    date: "2025-12-31",
    period: "2025-12-02 → 2025-12-31",
    title: "Origins — the marketing site and the first OS build",
    category: "feature",
    description:
      "IntegrateWise starts as a public site and a first workspace application, with the brand promise that still frames the platform: normalize once, render anywhere.",
    items: [
      "IntegrateWise marketing site launched — platform, agents, services, solutions, pricing, resources, about, and contact — deployed continuously to Cloudflare Pages.",
      "IntegrateWise OS application added alongside it, with a customer success landing experience and demo access.",
      "Canonical backend established with auth, webhooks, and operational runbooks.",
      "Brand system normalised — semantic colour tokens and the tagline “Normalize once. Render anywhere.”",
      "First security audit completed, closing data-leak paths and adding webhook signature verification.",
    ],
  },
];
