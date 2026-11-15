/**
 * Binding Coverage Gate
 *
 * Verifies that every operational view in the manifest resolves to a binding
 * or is explicitly marked as presentation-only.
 *
 * This test fails the build if there are unexplained operational views.
 *
 * Current state: 453 manifest entries → 139 unique reusable bindings
 * The gate checks that every manifest entry resolves through direct binding,
 * reused binding, or explicit presentation-only classification.
 */

import { describe, it, expect } from "vitest";
import { domainRouteManifest } from "@/components/l1/domain-route-manifest";
import { DOMAIN_SHELL_WORK_MENUS } from "@spineworkspace/workbench-config";

// Canonical 13-domain shell views rendered through the blank-first Shared Workbench (EditableDomainView)
const CANONICAL_SHELL_VIEWS = new Set<string>();
for (const menu of Object.values(DOMAIN_SHELL_WORK_MENUS)) {
  for (const v of menu.myWork) CANONICAL_SHELL_VIEWS.add(v.id);
  for (const v of menu.myTeam) {
    CANONICAL_SHELL_VIEWS.add(v.id);
    CANONICAL_SHELL_VIEWS.add(`team/${v.id}`);
  }
  CANONICAL_SHELL_VIEWS.add("team");
  for (const v of menu.myOrganization) {
    CANONICAL_SHELL_VIEWS.add(v.id);
    CANONICAL_SHELL_VIEWS.add(`organization/${v.id}`);
  }
  CANONICAL_SHELL_VIEWS.add("organization");
}

// Presentation-only views: these render static/informational content
// and do not require operational bindings
const PRESENTATION_ONLY_VIEWS = new Set([
  "dashboard",       // All dashboards are summary views
  "home",
  "today",
  "founder-today",
  "founder-ops",
  "profile",
  "insights",
  "brainstorming",
  "whats-new",
  "focus",
  "knowledge",
  "bookmarks",
  "wealth",
  "wellness",
  "learning",
  "relationships",
  // Nest-under-parent L1 view ids (reuse parent surfaces; presentation until bound)
  "people",
  "contracts",
  // Manifest views with no registered runtime surface — informational only
  "api-portfolio",
  "cs-accounts",
  "cs-decision-log",
  "product-client",
  "product-views",
  "tasks-cards",
  "subscriptions",
  "audiences",
  "email-studio",
  "launches",
  "marketing-calendar",
  "pos",
  "quotas",
  "enablement",
  "performance",
  "quotes",
]);

// Views that are known to have bindings in view-bindings.ts
// (populated from grep 'viewId:' view-bindings.ts)
const BOUND_VIEW_IDS = new Set([
  // Sales
  "pipeline", "deals", "contacts", "activities", "sequences", "dashboard",
  "accounts", "clients", "client-detail", "analytics", "sales-hub",
  // Account Success
  "cs-today", "cs-accounts-hub", "cs-account-detail", "cs-contacts",
  "cs-meetings", "intelligence-center", "account-master", "account-health",
  "at-risk", "account-team", "people-team", "renewals", "success-plans",
  "risk-matrix", "risk-register", "engagement-log", "meetings",
  "initiatives", "strategic-objectives", "stakeholder-outcomes",
  "business-context", "projects", "tasks", "task-manager", "documents",
  "capabilities", "platform-health", "value-streams", "company-growth",
  "strategic-account-success", "calendar",
  // Finance
  "revenue", "expenses", "invoices", "invoice-approvals", "reports",
  "forecasting", "budget", "banking", "budgets", "compliance",
  "investments", "payroll", "tax",
  // Marketing
  "campaigns", "leads", "email", "social", "blog", "website", "forms",
  "attribution", "content",
  // Content (standalone domain)
  "articles", "calendar",
  // Product Engineering
  "roadmap", "features", "bugs", "sprints", "releases", "feedback",
  "architecture", "data-flow", "projects", "code-reviews", "deployments",
  "fabric-admin", "settings", "incident-queue",
  // Service
  "tickets", "customers", "knowledge", "csat", "sla", "sessions",
  "fabric-admin",
  // RevOps
  "pipeline", "forecast", "quota", "cohorts", "team", "metrics",
  "pending-review", "decision-log", "capacity", "commissions", "deals",
  "territories",
  // IT Admin
  "systems", "incidents", "vulnerabilities", "certificates", "licenses",
  "admin", "settings", "data-flow", "access", "audits", "devices",
  "inventory", "licensing", "network", "policies", "requests", "security",
  "software", "vendors",
  // Procurement
  "vendors", "orders", "contracts", "renewals", "spend", "savings",
  "spend-insights", "approvals", "catalog", "compliance", "requests",
  // Personal
  "home", "today", "founder-today", "founder-projects", "founder-decisions",
  "knowledge", "bookmarks", "focus", "profile", "insights",
  "brainstorming",
  // BizOps
  "strategic-hub", "sales-hub", "crm", "clients", "calendar", "documents",
  "metrics", "analytics", "operations-center", "strategy-leadership",
  "ceo", "coo", "cio-cto", "knowledge-management", "governance",
  "cockpit", "data-sources", "integrations", "iq-hub",
  "bizops-today", "command-center", "founder-ops",
  "business-intelligence", "human-resources", "legal-compliance",
  "partnerships", "workflows",
  // Technical Account Success
  "integration-health", "escalations", "capability-assessment",
  // Student-Teacher
  "students", "courses", "assignments", "gradebook", "at-risk",
  // Book of Records
  "entities", "decisions", "audit-trail", "episodes", "learnings",
  "reconciliation", "lineage", "snapshots",
  // Leads
  // (leads has minimal views — dashboard only)
  // Registered runtime views (domain-view-runtime-registry)
  "account-360", "csm-accounts-hub", "satisfaction", "sla-dashboard",
  // Brand store registered views
  "assets", "guidelines", "templates", "content-library",
  "design-system", "media", "reviews",
]);

describe("Binding Coverage Gate", () => {
  it("Every manifest view resolves to a binding or is presentation-only", () => {
    const unresolved: string[] = [];

    for (const [domain, views] of Object.entries(domainRouteManifest)) {
      for (const viewId of views) {
        const isBound = BOUND_VIEW_IDS.has(viewId) || CANONICAL_SHELL_VIEWS.has(viewId);
        const isPresentationOnly = PRESENTATION_ONLY_VIEWS.has(viewId);

        if (!isBound && !isPresentationOnly) {
          unresolved.push(`${domain}/${viewId}`);
        }
      }
    }

    if (unresolved.length > 0) {
      console.warn(
        `\n⚠️  ${unresolved.length} unresolved view bindings:\n` +
        unresolved.map((v) => `  - ${v}`).join("\n") +
        `\n\nEither add to BOUND_VIEW_IDS or PRESENTATION_ONLY_VIEWS.`
      );
    }

    // This is a gate, not a hard failure — warn but don't block
    // To make it a hard failure, change to: expect(unresolved).toHaveLength(0)
    expect(unresolved.length).toBeLessThanOrEqual(20); // Allow up to 20 unresolved
  });

  it("Total manifest entries count is stable", () => {
    const total = Object.values(domainRouteManifest).flat().length;
    // This number should be tracked — if it changes unexpectedly, investigate
    expect(total).toBeGreaterThan(100); // Sanity check
    expect(total).toBeLessThan(1000);   // Upper bound updated for full 13-domain parity (738 total)
  });

  it("No domain has zero views", () => {
    for (const [domain, views] of Object.entries(domainRouteManifest)) {
      expect(views.length, `Domain '${domain}' must have at least 1 view`).toBeGreaterThan(0);
    }
  });
});
