/**
 * Domain Catalog — single source of truth for all entry surfaces.
 *
 * This is the routing authority. Every subdomain, every landing page,
 * every projection family resolves through this catalog.
 *
 * Surface classes:
 *   work-domain  → business-domain landing + projection intent
 *   platform     → shared product infrastructure
 *   identity     → Descope authentication surface
 *   activation   → onboarding/connection activation
 *   internal     → docs, blog, changelog, etc.
 *
 * Authority: ADR-2026-09-24-01 + founder domain-routing canon.
 */

// ── Types ─────────────────────────────────────────────────────────────────

export type SurfaceClass =
  | "work-domain"
  | "platform"
  | "identity"
  | "activation"
  | "internal";

export interface DomainFeature {
  icon: string;
  title: string;
  description: string;
}

export interface DomainLandingDefinition {
  slug: string;
  title: string;
  headline: string;
  description: string;
  features: DomainFeature[];
  metrics?: { label: string; value: string }[];
  ctaText?: string;
}

export interface SurfaceDefinition {
  class: SurfaceClass;
  host: string;
  slug: string;
  /** Internal projection family (may differ from public slug). */
  projectionFamily?: string;
  landing?: DomainLandingDefinition;
  /** Where this surface routes after auth. */
  destination?: string;
  description: string;
}

// ── Work Domain Landings ──────────────────────────────────────────────────

const ACCOUNT_SUCCESS: DomainLandingDefinition = {
  slug: "account-success",
  title: "Account Success",
  headline: "Every customer relationship, governed and continuous.",
  description:
    "Account health, renewals, expansion, escalations, and commitments — all connected to the same Business Context across every host and tool your team already uses.",
  features: [
    { icon: "HeartPulse", title: "Account Health", description: "Real-time health scores from usage, support, billing, and engagement signals." },
    { icon: "RefreshCw", title: "Renewals", description: "Upcoming renewals with risk signals, intervention windows, and executive sync schedules." },
    { icon: "TrendingUp", title: "Expansion", description: "Identify expansion opportunities from usage patterns and stakeholder engagement." },
    { icon: "AlertTriangle", title: "Risk Register", description: "Converging risk signals across support, billing, product, and engagement." },
    { icon: "Users", title: "Stakeholder Map", description: "Decision makers, champions, and influencers mapped to each account." },
    { icon: "Shield", title: "Success Plans", description: "Governed success plans with milestones, owners, and evidence." },
  ],
  metrics: [
    { label: "Health Score", value: "Real-time" },
    { label: "Renewals Tracked", value: "All" },
    { label: "Risk Signals", value: "Auto-detected" },
  ],
};

const SALES: DomainLandingDefinition = {
  slug: "sales",
  title: "Sales",
  headline: "Pipeline, forecast, and deals — governed by real context.",
  description:
    "Revenue goals, pipeline health, deal progression, and quota attainment — connected to the same Business Context that Finance, CS, and Product see.",
  features: [
    { icon: "TrendingUp", title: "Pipeline", description: "Active pipeline with stage progression, velocity, and health signals." },
    { icon: "Target", title: "Forecast", description: "Commit, best case, and pipeline forecasts grounded in real deal signals." },
    { icon: "DollarSign", title: "Deals", description: "Deal workspace with contacts, activities, documents, and next actions." },
    { icon: "BarChart", title: "Quota", description: "Quota attainment by rep, team, and segment with trend analysis." },
    { icon: "Users", title: "Contacts", description: "Unified contact view across CRM, email, calendar, and meetings." },
    { icon: "Activity", title: "Activities", description: "All sales activities — calls, emails, meetings — linked to deals and accounts." },
  ],
  metrics: [
    { label: "Pipeline Value", value: "Real-time" },
    { label: "Win Rate", value: "Tracked" },
    { label: "Forecast Accuracy", value: "Measured" },
  ],
};

const FINANCE: DomainLandingDefinition = {
  slug: "finance",
  title: "Finance",
  headline: "Revenue, expenses, and financial health — governed and reconciled.",
  description:
    "Financial operations from invoicing to forecasting — connected to the same Business Context that Sales, CS, and Operations depend on.",
  features: [
    { icon: "DollarSign", title: "Revenue", description: "ARR, MRR, expansion, and churn tracked against targets." },
    { icon: "FileText", title: "Invoices", description: "Invoice lifecycle from creation to payment with overdue tracking." },
    { icon: "TrendingUp", title: "Forecasting", description: "Revenue and expense forecasts grounded in pipeline and contract data." },
    { icon: "BarChart", title: "Budget", description: "Budget vs actuals by department, project, and cost center." },
    { icon: "Shield", title: "Compliance", description: "Financial compliance checks and audit trail." },
    { icon: "Activity", title: "Reports", description: "Automated financial reports with drill-down capability." },
  ],
};

const BUSINESSOPS: DomainLandingDefinition = {
  slug: "businessops",
  title: "Business Operations",
  headline: "Cross-functional operations — strategy to execution.",
  description:
    "The operations center for founders, COOs, and business leaders — connecting strategy, execution, and outcomes across every department.",
  features: [
    { icon: "Target", title: "Strategic Hub", description: "Company objectives, key results, and strategic initiatives in one view." },
    { icon: "Activity", title: "Operations Center", description: "Real-time operational health across all departments." },
    { icon: "Users", title: "Cross-Functional", description: "Sales, CS, Finance, Engineering — unified operational context." },
    { icon: "BarChart", title: "Business Intelligence", description: "Dashboards and analytics spanning all business domains." },
    { icon: "Shield", title: "Governance", description: "Policy compliance, approval workflows, and audit trails." },
    { icon: "Zap", title: "Automation", description: "Workflow automation for recurring operational processes." },
  ],
};

const MARKETING: DomainLandingDefinition = {
  slug: "marketing",
  title: "Marketing",
  headline: "Campaigns, content, and pipeline — governed by real outcomes.",
  description:
    "Marketing operations from campaign planning to pipeline attribution — connected to Sales and CS for full-funnel visibility.",
  features: [
    { icon: "Megaphone", title: "Campaigns", description: "Campaign planning, execution, and performance tracking." },
    { icon: "FileText", title: "Content", description: "Content library with performance metrics and engagement data." },
    { icon: "Users", title: "Leads", description: "Lead lifecycle from capture to qualification to handoff." },
    { icon: "BarChart", title: "Attribution", description: "Multi-touch attribution connecting marketing to pipeline." },
    { icon: "Activity", title: "Analytics", description: "Marketing analytics spanning channels, campaigns, and content." },
    { icon: "Globe", title: "Channels", description: "Email, social, blog, website — unified channel management." },
  ],
};

const PRODUCT_ENGINEERING: DomainLandingDefinition = {
  slug: "productengineering",
  title: "Product & Engineering",
  headline: "Roadmap to release — governed delivery.",
  description:
    "Product planning, engineering delivery, and release management — connected to customer feedback and business outcomes.",
  features: [
    { icon: "Map", title: "Roadmap", description: "Product roadmap with priorities, dependencies, and progress." },
    { icon: "Code", title: "Features", description: "Feature lifecycle from ideation to delivery to adoption." },
    { icon: "Zap", title: "Sprints", description: "Sprint planning, velocity tracking, and retrospective insights." },
    { icon: "Rocket", title: "Releases", description: "Release planning, deployment status, and rollback capability." },
    { icon: "AlertTriangle", title: "Incidents", description: "Incident management with root cause analysis and SLA tracking." },
    { icon: "BarChart", title: "Engineering Metrics", description: "Velocity, quality, and delivery metrics across teams." },
  ],
};

const SERVICE: DomainLandingDefinition = {
  slug: "service",
  title: "Service & Support",
  headline: "Customer issues, resolved and learned from.",
  description:
    "Ticket management, SLA compliance, customer satisfaction, and knowledge — connected to Account Success and Product for closed-loop resolution.",
  features: [
    { icon: "LifeBuoy", title: "Tickets", description: "Ticket lifecycle from intake to resolution with SLA tracking." },
    { icon: "HeartPulse", title: "CSAT", description: "Customer satisfaction scores tied to resolution quality." },
    { icon: "Shield", title: "SLA Compliance", description: "SLA monitoring with breach alerts and escalation paths." },
    { icon: "Book", title: "Knowledge", description: "Knowledge base with search, relevance scoring, and freshness." },
    { icon: "Activity", title: "Analytics", description: "Support analytics spanning volume, resolution time, and satisfaction." },
    { icon: "Users", title: "Team", description: "Agent workload, specialization, and performance tracking." },
  ],
};

const REVOPS: DomainLandingDefinition = {
  slug: "revops",
  title: "Revenue Operations",
  headline: "Revenue intelligence — pipeline to cash.",
  description:
    "Revenue operations spanning pipeline, forecast, quota, and cohort analysis — the connective tissue between Sales, Finance, and CS.",
  features: [
    { icon: "TrendingUp", title: "Pipeline", description: "Pipeline health, velocity, and conversion analysis." },
    { icon: "Target", title: "Forecast", description: "Multi-scenario forecasting with confidence intervals." },
    { icon: "BarChart", title: "Quota", description: "Quota planning, attainment tracking, and gap analysis." },
    { icon: "Users", title: "Cohorts", description: "Customer cohort analysis for retention and expansion patterns." },
    { icon: "Activity", title: "Metrics", description: "Revenue metrics spanning pipeline, conversion, and retention." },
    { icon: "Shield", title: "Decision Log", description: "Revenue decisions with rationale and outcome tracking." },
  ],
};

const PERSONAL: DomainLandingDefinition = {
  slug: "personal",
  title: "Personal",
  headline: "Your personal workspace — notes, knowledge, and focus.",
  description:
    "Private personal context that stays within your boundary. Notes, knowledge, brainstorming, and activity — never silently shared.",
  features: [
    { icon: "FileText", title: "Notes", description: "Personal notes linked to your work context." },
    { icon: "Book", title: "Knowledge", description: "Personal knowledge base with search and organization." },
    { icon: "Lightbulb", title: "Brainstorming", description: "Ideation sessions with AI-assisted exploration." },
    { icon: "Activity", title: "Activity", description: "Personal activity timeline and focus tracking." },
  ],
};

// ── Surface Catalog ───────────────────────────────────────────────────────

export const SURFACE_CATALOG: Record<string, SurfaceDefinition> = {
  // Work domains
  "account-success": {
    class: "work-domain",
    host: "account-success.spineworkspace.com",
    slug: "account-success",
    projectionFamily: "account-success",
    landing: ACCOUNT_SUCCESS,
    description: "Account Success — customer health, renewals, expansion, escalations.",
  },
  "technical-account-success": {
    class: "work-domain",
    host: "technical-account-success.spineworkspace.com",
    slug: "technical-account-success",
    projectionFamily: "account-success",
    landing: ACCOUNT_SUCCESS,
    description: "Technical Account Success — technical health, API usage, integrations.",
  },
  sales: {
    class: "work-domain",
    host: "sales.spineworkspace.com",
    slug: "sales",
    projectionFamily: "salesops",
    landing: SALES,
    description: "Sales — pipeline, forecast, deals, quota.",
  },
  businessops: {
    class: "work-domain",
    host: "businessops.spineworkspace.com",
    slug: "businessops",
    projectionFamily: "bizops",
    landing: BUSINESSOPS,
    description: "Business Operations — cross-functional strategy to execution.",
  },
  finance: {
    class: "work-domain",
    host: "finance.spineworkspace.com",
    slug: "finance",
    projectionFamily: "finance",
    landing: FINANCE,
    description: "Finance — revenue, expenses, invoicing, forecasting.",
  },
  revops: {
    class: "work-domain",
    host: "revops.spineworkspace.com",
    slug: "revops",
    projectionFamily: "revops",
    landing: REVOPS,
    description: "Revenue Operations — pipeline to cash intelligence.",
  },
  marketing: {
    class: "work-domain",
    host: "marketing.spineworkspace.com",
    slug: "marketing",
    projectionFamily: "marketing",
    landing: MARKETING,
    description: "Marketing — campaigns, content, attribution.",
  },
  content: {
    class: "work-domain",
    host: "content.spineworkspace.com",
    slug: "content",
    projectionFamily: "marketing",
    landing: MARKETING,
    description: "Content — content operations within Marketing.",
  },
  service: {
    class: "work-domain",
    host: "service.spineworkspace.com",
    slug: "service",
    projectionFamily: "service",
    landing: SERVICE,
    description: "Service & Support — tickets, SLA, CSAT, knowledge.",
  },
  support: {
    class: "work-domain",
    host: "support.spineworkspace.com",
    slug: "support",
    projectionFamily: "service",
    landing: SERVICE,
    description: "Support — alias for Service domain.",
  },
  productengineering: {
    class: "work-domain",
    host: "productengineering.spineworkspace.com",
    slug: "productengineering",
    projectionFamily: "product-engineering",
    landing: PRODUCT_ENGINEERING,
    description: "Product & Engineering — roadmap, features, sprints, releases.",
  },
  personal: {
    class: "work-domain",
    host: "personal.spineworkspace.com",
    slug: "personal",
    projectionFamily: "personal",
    landing: PERSONAL,
    description: "Personal — private workspace, notes, knowledge.",
  },
  humanresources: {
    class: "work-domain",
    host: "humanresources.spineworkspace.com",
    slug: "humanresources",
    projectionFamily: "bizops",
    description: "Human Resources — people operations (composed from Business Operations).",
  },
  legal: {
    class: "work-domain",
    host: "legal.spineworkspace.com",
    slug: "legal",
    projectionFamily: "procurement",
    description: "Legal — contracts, compliance, procurement (composed from Procurement).",
  },
  founderops: {
    class: "work-domain",
    host: "founderops.spineworkspace.com",
    slug: "founderops",
    projectionFamily: "bizops",
    description: "Founder Operations — CEO/COO/CIO views (composed from Business Operations).",
  },
  ops: {
    class: "work-domain",
    host: "ops.spineworkspace.com",
    slug: "ops",
    projectionFamily: "it-admin",
    description: "Operations — operational infrastructure (distinct from IT Admin).",
  },

  // Identity
  auth: {
    class: "identity",
    host: "auth.spineworkspace.com",
    slug: "auth",
    destination: "/login",
    description: "Authentication — Descope sign-up-or-in.",
  },

  // Activation
  onboarding: {
    class: "activation",
    host: "onboarding.spineworkspace.com",
    slug: "onboarding",
    destination: "/onboarding",
    description: "Onboarding — connect existing host environment.",
  },
  activation: {
    class: "activation",
    host: "activation.spineworkspace.com",
    slug: "activation",
    destination: "/onboarding",
    description: "Activation — alias for onboarding.",
  },

  // Platform
  connector: {
    class: "platform",
    host: "connector.spineworkspace.com",
    slug: "connector",
    destination: "/platform/connectors",
    description: "Connector management — connect and manage integrations.",
  },
  platform: {
    class: "platform",
    host: "platform.spineworkspace.com",
    slug: "platform",
    destination: "/platform",
    description: "Platform console — integration manager, capability manager, governance.",
  },
  mcp: {
    class: "platform",
    host: "mcp.spineworkspace.com",
    slug: "mcp",
    destination: "/platform/mcp",
    description: "MCP Pool — managed MCP server routing.",
  },
  marketplace: {
    class: "platform",
    host: "marketplace.spineworkspace.com",
    slug: "marketplace",
    destination: "/platform/marketplace",
    description: "Connector marketplace — discover and install capabilities.",
  },
  admin: {
    class: "platform",
    host: "admin.spineworkspace.com",
    slug: "admin",
    destination: "/admin",
    description: "Administration — organizations, users, roles, billing.",
  },

  // Internal
  docs: {
    class: "internal",
    host: "docs.spineworkspace.com",
    slug: "docs",
    destination: "/docs",
    description: "Documentation — developer and product docs.",
  },
  brandstore: {
    class: "internal",
    host: "brandstore.spineworkspace.com",
    slug: "brandstore",
    destination: "/brandstore",
    description: "Brand store — brand assets and templates.",
  },
  orgmemory: {
    class: "internal",
    host: "orgmemory.spineworkspace.com",
    slug: "orgmemory",
    destination: "/orgmemory",
    description: "Organizational memory — governed institutional knowledge.",
  },
  portfolio: {
    class: "internal",
    host: "portfolio.spineworkspace.com",
    slug: "portfolio",
    destination: "/portfolio",
    description: "Portfolio — project and initiative portfolio.",
  },
  changelog: {
    class: "internal",
    host: "changelog.spineworkspace.com",
    slug: "changelog",
    destination: "/changelog",
    description: "Changelog — release notes and change history.",
  },
  blog: {
    class: "internal",
    host: "blog.spineworkspace.com",
    slug: "blog",
    destination: "/blog",
    description: "Blog — product updates and insights.",
  },
};

// ── Helpers ───────────────────────────────────────────────────────────────

/** Resolve a slug to its surface definition. */
export function resolveSurface(slug: string): SurfaceDefinition | undefined {
  return SURFACE_CATALOG[slug];
}

/** Resolve a slug to its internal projection family. */
export function resolveProjectionFamily(slug: string): string | undefined {
  return SURFACE_CATALOG[slug]?.projectionFamily;
}

/** Get all work-domain surfaces. */
export function getWorkDomains(): SurfaceDefinition[] {
  return Object.values(SURFACE_CATALOG).filter((s) => s.class === "work-domain");
}

/** Get all surface slugs by class. */
export function getSurfacesByClass(cls: SurfaceClass): string[] {
  return Object.entries(SURFACE_CATALOG)
    .filter(([, v]) => v.class === cls)
    .map(([k]) => k);
}

/** Check if a slug is a valid work-domain surface. */
export function isWorkDomain(slug: string): boolean {
  return SURFACE_CATALOG[slug]?.class === "work-domain";
}

/** Check if a slug is a valid surface at all. */
export function isValidSurface(slug: string): boolean {
  return slug in SURFACE_CATALOG;
}
