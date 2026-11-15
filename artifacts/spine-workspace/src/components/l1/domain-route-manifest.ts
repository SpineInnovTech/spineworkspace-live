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
import {
  CANONICAL_DOMAIN_SHELL_IDS,
  DOMAIN_SHELL_WORK_MENUS,
  type CanonicalDomainShellId,
} from "@spineworkspace/workbench-config";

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

function extractCanonicalRoutes(domainId: CanonicalDomainShellId): string[] {
  const menu = DOMAIN_SHELL_WORK_MENUS[domainId];
  if (!menu) return [];
  const routes = new Set<string>();
  routes.add("dashboard");
  for (const v of menu.myWork) {
    routes.add(v.id);
  }
  for (const v of menu.myTeam) {
    routes.add(v.id);
    routes.add(`team/${v.id}`);
  }
  routes.add("team");
  for (const v of menu.myOrganization) {
    routes.add(v.id);
    routes.add(`organization/${v.id}`);
  }
  routes.add("organization");
  return Array.from(routes);
}

/** Route ids declared in registry/manifest but implemented outside views/ (root L1 files). */
const BASE_SSOT_DOMAIN_ROUTE_SUPPLEMENT: Record<string, string[]> = {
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

export const SSOT_DOMAIN_ROUTE_SUPPLEMENT: Record<string, string[]> = {
  ...BASE_SSOT_DOMAIN_ROUTE_SUPPLEMENT,
};

for (const domainId of CANONICAL_DOMAIN_SHELL_IDS) {
  const canonicalRoutes = extractCanonicalRoutes(domainId);
  SSOT_DOMAIN_ROUTE_SUPPLEMENT[domainId] = mergeUnique(
    SSOT_DOMAIN_ROUTE_SUPPLEMENT[domainId] ?? [],
    canonicalRoutes
  );
}

// Sync canonical IDs with legacy manifest keys
SSOT_DOMAIN_ROUTE_SUPPLEMENT["product-engineering"] = mergeUnique(
  SSOT_DOMAIN_ROUTE_SUPPLEMENT["product-engineering"] ?? [],
  SSOT_DOMAIN_ROUTE_SUPPLEMENT["productengineering"] ?? []
);
SSOT_DOMAIN_ROUTE_SUPPLEMENT["salesops"] = mergeUnique(
  SSOT_DOMAIN_ROUTE_SUPPLEMENT["salesops"] ?? [],
  SSOT_DOMAIN_ROUTE_SUPPLEMENT["sales"] ?? []
);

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

for (const domainId of CANONICAL_DOMAIN_SHELL_IDS) {
  const routes = SSOT_DOMAIN_ROUTE_SUPPLEMENT[domainId] ?? [];
  domainRouteManifest[domainId] = mergeUnique(domainRouteManifest[domainId] ?? [], routes);
}

domainRouteManifest["product-engineering"] = mergeUnique(
  domainRouteManifest["product-engineering"] ?? [],
  domainRouteManifest["productengineering"] ?? []
);
domainRouteManifest["salesops"] = mergeUnique(
  domainRouteManifest["salesops"] ?? [],
  domainRouteManifest["sales"] ?? []
);

export const domainRouteIds = Object.keys(domainRouteManifest);

const DOMAIN_ALIAS_MAP: Record<string, string> = {
  founder: "founderops",
  product: "productengineering",
  engineering: "productengineering",
  "product-engineering": "productengineering",
  productengineering: "productengineering",
  salesops: "sales",
  sales: "sales",
  bizops: "founderops",
  operations: "founderops",
  businessops: "founderops",
  cs: "account-success",
  "customer-success": "account-success",
  tas: "technical-account-success",
  tam: "technical-account-success",
  "technical-success": "technical-account-success",
  hr: "humanresources",
  people: "humanresources",
  contracts: "legal",
  compliance: "legal",
  counsel: "legal",
  finops: "finance",
  fpna: "finance",
  accounting: "finance",
  demand: "marketing",
  growth: "marketing",
  editorial: "content",
  "revenue-ops": "revops",
};

export function isValidDomainRoute(domain: string, view?: string): boolean {
  const resolvedDomain = DOMAIN_ALIAS_MAP[domain] ?? domain;
  const views = domainRouteManifest[resolvedDomain] ?? domainRouteManifest[domain];
  if (!views) return false;
  if (view === undefined) return true;

  const normalized = view.trim().replace(/^\/+|\/+$/g, "");
  if (!normalized) return false;

  if (views.includes(normalized)) return true;

  // Handle compound namespaced paths like "team/sprints" or "organization/goals"
  if (normalized.includes("/")) {
    const base = normalized.split("/").pop()!;
    if (views.includes(base)) return true;
  }

  return false;
}
