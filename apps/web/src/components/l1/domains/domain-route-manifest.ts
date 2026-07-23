/**
 * Domain Route Manifest — server-safe list of domain + view ids.
 *
 * Used by App Router pages (generateStaticParams / validation) which cannot
 * read values from the "use client" domain-view-registry module.
 * Keep in sync with domain-view-registry.tsx.
 */

export const domainRouteManifest: Record<string, string[]> = {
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
  ],
  finance: [
    "dashboard",
    "revenue",
    "expenses",
    "invoices",
    "invoice-approvals",
    "reports",
    "forecasting",
    "budget",
  ],
  "it-admin": ["dashboard", "systems", "incidents", "vulnerabilities", "certificates", "licenses"],
  leads: ["dashboard"],
  marketing: [
    "dashboard",
    "campaigns",
    "leads",
    "email",
    "social",
    "blog",
    "website",
    "forms",
    "attribution",
    "analytics",
  ],
  personal: [
    "dashboard",
    "home",
    "today",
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
  procurement: ["dashboard", "vendors", "orders", "contracts", "renewals", "spend", "savings"],
  "product-engineering": [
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
  revops: [
    "dashboard",
    "pipeline",
    "forecast",
    "quota",
    "cohorts",
    "team",
    "metrics",
    "analytics",
    "pending-review",
    "decision-log",
  ],
  salesops: ["dashboard", "pipeline", "deals", "contacts", "activities", "sequences", "analytics"],
  service: ["dashboard", "tickets", "customers", "knowledge", "csat", "sla", "analytics"],
  "student-teacher": ["dashboard", "students", "courses", "assignments", "gradebook", "at-risk"],
};

export const domainRouteIds = Object.keys(domainRouteManifest);

export function isValidDomainRoute(domain: string, view?: string): boolean {
  const views = domainRouteManifest[domain];
  if (!views) return false;
  if (view === undefined) return true;
  return views.includes(view);
}
