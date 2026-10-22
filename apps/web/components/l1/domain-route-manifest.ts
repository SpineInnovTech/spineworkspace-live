/**
 * Domain Route Manifest — server-safe domain + view ids for App Router.
 *
 * **Filesystem SSOT:** `apps/web/components/domain-views/<domain>/views/*.tsx`
 * (see `domain-views/domain-views-ssot.ts`, `scripts/sync-domain-views-ssot.mjs`).
 *
 * Domains with a `views/` tree use that inventory as the base route list.
 * Legacy domains (workbench-only layouts) keep explicit routes below until
 * migrated into `views/`.
 */

import { DOMAIN_VIEWS_SSOT } from "@/components/domain-views/domain-views-ssot";

/** Domains not yet on the l1/<domain>/views filesystem layout. */
const LEGACY_DOMAIN_ROUTES: Record<string, string[]> = {
  leads: ["dashboard"],
  support: ["dashboard", "tickets"],
  content: ["dashboard", "articles", "calendar"],
  humanresources: ["dashboard", "human-resources", "people"],
  legal: ["dashboard", "legal-compliance", "contracts"],
  ops: [
    "dashboard",
    "systems",
    "incidents",
    "vulnerabilities",
    "certificates",
    "licenses",
    "admin",
    "settings",
    "data-flow",
  ],
  founderops: ["dashboard", "founder-ops", "ceo", "coo", "strategy-leadership"],
  founder: ["dashboard", "founder-ops", "ceo", "coo", "strategy-leadership"],
  product: [
    "dashboard",
    "roadmap",
    "features",
    "bugs",
    "sprints",
    "tasks",
    "releases",
    "incidents",
    "feedback",
    "analytics",
  ],
  "student-teacher": ["dashboard", "students", "courses", "assignments", "gradebook", "at-risk"],
  "technical-account-success": [
    "dashboard",
    "accounts",
    "account-master",
    "account-team",
    "business-context",
    "strategic-objectives",
    "capability-assessment",
    "value-streams",
    "api-portfolio",
    "platform-health",
    "initiatives",
    "risk-register",
    "escalations",
    "stakeholder-outcomes",
    "engagement-log",
    "success-plans",
    "tasks",
    "insights",
    // Legacy route — "Integration health" is now "Platform Health". Kept so old
    // links/bookmarks still resolve; renders the same Platform Health view.
    "integration-health",
  ],
  "book-of-records": [
    "dashboard",
    "projects",
    "entities",
    "decisions",
    "audit-trail",
    "episodes",
    "learnings",
    "reconciliation",
    "lineage",
    "snapshots",
    "compliance",
  ],
  "business-intelligence": ["dashboard", "business-intelligence", "metrics", "data-sources", "analytics"],
  campaigns: ["dashboard", "campaigns", "email", "social", "forms", "attribution", "content"],
  "knowledge-management": ["dashboard", "knowledge-management", "knowledge"],
  /** Projection nest — maps to content L1 in runtime registry */
  brandstore: ["dashboard", "assets", "guidelines", "templates", "content-library", "design-system", "media", "campaigns", "reviews"],
};

/** Route ids declared in registry/manifest but implemented outside views/ (root L1 files). */
const SSOT_DOMAIN_ROUTE_SUPPLEMENT: Record<string, string[]> = {
  "account-success": [
    "dashboard",
    "accounts",
    "contacts",
    "renewals",
    "risk-matrix",
    "meetings",
    "projects",
    "tasks",
    "documents",
    "calendar",
    "strategic-account-success",
  ],
  bizops: [
    "dashboard",
    "command-center",
    "strategic-hub",
    "sales-hub",
    "crm",
    "accounts",
    "clients",
    "tasks",
    "calendar",
    "documents",
    "workflows",
    "integrations",
    "metrics",
    "analytics",
    "governance",
    "cockpit",
    "data-sources",
    "iq-hub",
  ],
  personal: [
    "dashboard",
    "founder-today",
    "founder-projects",
    "founder-decisions",
    "knowledge",
    "bookmarks",
    "focus",
    "wealth",
    "wellness",
    "learning",
    "relationships",
    "whats-new",
  ],
  marketing: ["dashboard", "analytics", "content"],
  "product-engineering": ["bugs", "sprints", "incidents", "feedback"],
  revops: ["dashboard", "forecast", "quota", "cohorts", "team", "metrics", "analytics"],
  salesops: ["dashboard", "sequences", "analytics", "sales-hub", "clients", "client-detail", "activities", "deals", "contacts", "pipeline"],
  service: ["dashboard", "csat", "sla", "analytics"],
  finance: ["dashboard", "reports", "budget"],
  procurement: ["dashboard", "orders", "savings", "spend-insights"],
  "it-admin": ["dashboard", "systems", "incidents", "vulnerabilities", "certificates", "licenses"],
};

function mergeUnique(...lists: (readonly string[] | string[])[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const list of lists) {
    for (const id of list) {
      if (seen.has(id)) continue;
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

function routesFromViewsSsot(domain: string, viewIds: readonly string[]): string[] {
  const base = viewIds.includes("dashboard") ? [...viewIds] : ["dashboard", ...viewIds];
  const supplement = SSOT_DOMAIN_ROUTE_SUPPLEMENT[domain] ?? [];
  return mergeUnique(base, supplement);
}

const ssotRoutes = Object.fromEntries(
  Object.entries(DOMAIN_VIEWS_SSOT).map(([domain, views]) => [
    domain,
    routesFromViewsSsot(domain, views),
  ])
);

export const domainRouteManifest: Record<string, string[]> = {
  ...ssotRoutes,
  ...LEGACY_DOMAIN_ROUTES,
};

export const domainRouteIds = Object.keys(domainRouteManifest);

export function isValidDomainRoute(domain: string, view?: string): boolean {
  const views = domainRouteManifest[domain];
  if (!views) return false;
  if (view === undefined) return true;
  return views.includes(view);
}
