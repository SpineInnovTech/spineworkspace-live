/**
 * One-shot generator: promotes every domain view in the manifest to a real
 * App Router segment: app/domains/<domain>/<view>/page.tsx
 * Dashboard views map to app/domains/<domain>/page.tsx
 *
 * Run: node scripts/gen-domain-routes.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIR = join(ROOT, "apps/web/src/app/domains");

// Keep in sync with components/l1/domains/domain-route-manifest.ts
const manifest = {
  "account-success": [
    "dashboard", "accounts", "contacts", "renewals", "risk-matrix",
    "meetings", "projects", "tasks", "documents", "calendar",
  ],
  bizops: [
    "dashboard", "command-center", "strategic-hub", "sales-hub", "crm",
    "accounts", "clients", "tasks", "calendar", "documents",
    "workflows", "integrations", "metrics", "analytics",
  ],
  finance: [
    "dashboard", "revenue", "expenses", "invoices", "invoice-approvals",
    "reports", "forecasting", "budget",
  ],
  "it-admin": ["dashboard", "systems", "incidents", "vulnerabilities", "certificates", "licenses"],
  leads: ["dashboard"],
  marketing: [
    "dashboard", "campaigns", "leads", "email", "social",
    "blog", "website", "forms", "attribution", "analytics",
  ],
  personal: [
    "dashboard", "home", "today", "founder-today", "founder-projects",
    "founder-decisions", "knowledge", "bookmarks", "focus", "wealth",
    "wellness", "learning", "relationships", "whats-new",
  ],
  procurement: ["dashboard", "vendors", "orders", "contracts", "renewals", "spend", "savings"],
  "product-engineering": [
    "dashboard", "roadmap", "features", "bugs", "sprints",
    "tasks", "releases", "incidents", "feedback", "analytics",
  ],
  revops: [
    "dashboard", "pipeline", "forecast", "quota", "cohorts",
    "team", "metrics", "analytics", "pending-review", "decision-log",
  ],
  salesops: ["dashboard", "pipeline", "deals", "contacts", "activities", "sequences", "analytics"],
  service: ["dashboard", "tickets", "customers", "knowledge", "csat", "sla", "analytics"],
  "student-teacher": ["dashboard", "students", "courses", "assignments", "gradebook", "at-risk"],
};

function titleCase(slug) {
  return slug
    .split("-")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ");
}

function pageSource(domain, view) {
  const title = `${titleCase(view === "dashboard" ? domain : view)} · ${titleCase(domain)} · IntegrateWise`;
  return `import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";

export const metadata = { title: ${JSON.stringify(title)} };

export default function Page() {
  return <DomainRouteShell domainId=${JSON.stringify(domain)} viewId=${JSON.stringify(view)} />;
}
`;
}

let count = 0;
for (const [domain, views] of Object.entries(manifest)) {
  for (const view of views) {
    const dir = view === "dashboard" ? join(APP_DIR, domain) : join(APP_DIR, domain, view);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "page.tsx"), pageSource(domain, view));
    count++;
  }
}
console.log(`Generated ${count} page.tsx route files under app/domains/`);
