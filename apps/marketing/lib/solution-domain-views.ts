import {
  WORKBOOK_DOMAIN_PROJECTIONS,
  SHARED_SHELL_NAV,
  workbookViewsForProjection,
  type WorkbookViewDefinition,
} from "@spineworkspace/workbench-config";

/**
 * Domain view-label resolution for the Solutions Workbench bento grids.
 *
 * Pure data — no React — so the label lists can be unit-tested against the
 * repo descriptors (lib/solution-domain-views.test.ts).
 *
 * Catalog domains read their shared/existing Workbook views from
 * `@spineworkspace/workbench-config`. These are identical (ids, labels, order)
 * to the IA workbook sheet 'L1 Existing'. Domains with specialized L1 trees
 * (Technical Account Success, Content, Service, Human Resources, Legal, Founder Ops)
 * mirror their authentic L1 view lists here so apps/web is never imported.
 * Only shared/existing views are surfaced — never proposed/planned/blocked.
 *
 * The Solutions pages present a BENTO GRID of a team's key Workbench views,
 * not the full rail. Each team shows 6 tiles, chosen to cover distinct jobs,
 * given in catalog order and never including the workspace-wide "All Work" entry.
 * One tile is the team's main view; a trailing "+N more views" tile names the
 * real remaining count.
 */

export type SolutionDomain =
  | "account-success"
  | "technical-account-success"
  | "sales"
  | "revops"
  | "marketing"
  | "content"
  | "service"
  | "support"
  | "productengineering"
  | "finance"
  | "humanresources"
  | "legal"
  | "founderops"
  | "operations"
  | "personal"
  | "ops";

/** Workbook projection id for each catalog-backed solution domain. */
export const SOLUTION_DOMAIN_PROJECTION: Record<
  | "account-success"
  | "sales"
  | "revops"
  | "marketing"
  | "finance"
  | "operations"
  | "support"
  | "productengineering",
  string
> = {
  "account-success": "account-success",
  sales: "sales",
  revops: "revops",
  marketing: "marketing",
  finance: "finance",
  operations: "operations",
  support: "support",
  productengineering: "productengineering",
};

/**
 * Technical Account Success L1 view list.
 */
export const TECHNICAL_ACCOUNT_SUCCESS_VIEWS = [
  "Dashboard",
  "Accounts",
  "Account Master",
  "Account Team",
  "Business Context",
  "Strategic Objectives",
  "Capability Assessment",
  "Value Streams",
  "API Portfolio",
  "Platform Health",
  "Initiatives",
  "Technical Debt & Risk Register",
  "Escalations",
  "Stakeholder Outcomes",
  "Engagement Log",
  "Success Plans",
  "Tasks",
  "Insights",
] as const;

/** Content L1 view list mirroring apps/web/components/l1/content. */
export const CONTENT_VIEWS = [
  "Dashboard",
  "Articles",
  "Calendar",
  "Campaigns",
  "Content Library",
  "Analytics",
] as const;

/** Service delivery L1 view list mirroring apps/web/components/l1/service. */
export const SERVICE_VIEWS = [
  "Dashboard",
  "Tickets",
  "Customers",
  "SLA Dashboard",
  "Knowledge Base",
  "Analytics",
] as const;

/** Human Resources L1 view list mirroring apps/web/components/l1/humanresources. */
export const HUMAN_RESOURCES_VIEWS = [
  "Dashboard",
  "Human Resources",
  "People",
  "Employee Directory",
  "Onboarding",
  "Performance",
] as const;

/** Legal & Compliance L1 view list mirroring apps/web/components/l1/legal. */
export const LEGAL_VIEWS = [
  "Dashboard",
  "Legal Compliance",
  "Contracts",
  "Contract Lifecycle",
  "Obligations",
  "Risk Register",
] as const;

/** Founder & Operations L1 view list mirroring apps/web/components/l1/founderops. */
export const FOUNDER_OPS_VIEWS = [
  "Dashboard",
  "Founder Ops",
  "CEO",
  "COO",
  "Strategy & Leadership",
  "Operations Center",
] as const;

/**
 * Bento tile picks per team. Each is an exact catalog view label (verified by
 * the unit test to be a shared/existing view for that team), never "All Work".
 * `main` is the team's larger tile. The grid renders tiles in catalog order;
 * the test asserts both membership and order.
 */
const BENTO_PICKS: Record<SolutionDomain, { main: string; views: string[] }> = {
  "account-success": {
    main: "Account 360",
    views: [
      "CS Today",
      "CSM Accounts Hub",
      "Account 360",
      "Account Health",
      "CS Decision Log",
      "Success Plans",
    ],
  },
  "technical-account-success": {
    main: "Dashboard",
    views: [
      "Dashboard",
      "Capability Assessment",
      "API Portfolio",
      "Platform Health",
      "Technical Debt & Risk Register",
      "Escalations",
    ],
  },
  sales: {
    main: "Pipeline",
    views: ["Sales Today", "Pipeline", "Accounts", "Forecast", "Account Plans", "Risks"],
  },
  revops: {
    main: "Pipeline",
    views: ["Dashboard", "Deals", "Forecasting", "Pipeline", "Quotas", "Analytics"],
  },
  marketing: {
    main: "Campaigns",
    views: ["Attribution", "Audiences", "Campaigns", "Dashboard", "Leads", "Marketing Calendar"],
  },
  content: {
    main: "Articles",
    views: ["Dashboard", "Articles", "Calendar", "Campaigns", "Content Library", "Analytics"],
  },
  service: {
    main: "Dashboard",
    views: ["Dashboard", "Tickets", "Customers", "SLA Dashboard", "Knowledge Base", "Analytics"],
  },
  support: {
    main: "Ticket Queue",
    views: ["Customers", "Dashboard", "Escalations", "Knowledge Base", "SLA Dashboard", "Ticket Queue"],
  },
  productengineering: {
    main: "Roadmap",
    views: ["Architecture", "Bugs", "Dashboard", "Deployments", "Roadmap", "Sprints"],
  },
  finance: {
    main: "Invoice Approvals",
    views: ["Budgets", "Compliance", "Dashboard", "Invoice Approvals", "Reports", "Revenue"],
  },
  humanresources: {
    main: "People",
    views: ["Dashboard", "Human Resources", "People", "Employee Directory", "Onboarding", "Performance"],
  },
  legal: {
    main: "Contracts",
    views: ["Dashboard", "Legal Compliance", "Contracts", "Contract Lifecycle", "Obligations", "Risk Register"],
  },
  founderops: {
    main: "Founder Ops",
    views: ["Dashboard", "Founder Ops", "CEO", "COO", "Strategy & Leadership", "Operations Center"],
  },
  personal: { main: "Notes", views: [...SHARED_SHELL_NAV.personal] },
  ops: { main: "Incident command", views: ["Incident command"] },
  operations: {
    main: "Operations Center",
    views: [
      "BizOps Today",
      "Governance",
      "Metrics",
      "Operations Center",
      "Workflows",
      "Analytics",
    ],
  },
};

/** Resolve the domain's full view labels, in order, from the repo descriptors. */
export function solutionDomainViewLabels(domain: SolutionDomain): string[] {
  if (domain === "personal") return [...SHARED_SHELL_NAV.personal];
  // One actual incident surface, not six invented pages.
  if (domain === "ops") return ["Incident command"];
  if (domain === "technical-account-success") {
    return [...TECHNICAL_ACCOUNT_SUCCESS_VIEWS];
  }
  if (domain === "content") {
    return [...CONTENT_VIEWS];
  }
  if (domain === "service") {
    return [...SERVICE_VIEWS];
  }
  if (domain === "humanresources") {
    return [...HUMAN_RESOURCES_VIEWS];
  }
  if (domain === "legal") {
    return [...LEGAL_VIEWS];
  }
  if (domain === "founderops") {
    return [...FOUNDER_OPS_VIEWS];
  }
  const projection = SOLUTION_DOMAIN_PROJECTION[domain as keyof typeof SOLUTION_DOMAIN_PROJECTION];
  const known = projection && Object.values(WORKBOOK_DOMAIN_PROJECTIONS).includes(projection);
  const views: WorkbookViewDefinition[] = known ? workbookViewsForProjection(projection) : [];
  return views
    .filter((v) => v.state === "shared" || v.state === "existing")
    .sort((a, b) => a.order - b.order)
    .map((v) => v.label);
}

export type SolutionBentoTile = { label: string; isMain: boolean };

export type SolutionBento = {
  /** The chosen tiles, in catalog order. */
  tiles: SolutionBentoTile[];
  /** Real count of the team's remaining views not shown as tiles. */
  remaining: number;
};

/**
 * The bento grid for a Solutions page: the chosen tiles in catalog order and
 * the real remainder. The picks are validated against the live catalog order
 * so a tile that is not a real shared/existing view (or is out of order) is
 * reordered/surfaced honestly rather than shown as fabricated.
 */
export function solutionDomainBento(domain: SolutionDomain): SolutionBento {
  const all = solutionDomainViewLabels(domain);
  const pick = BENTO_PICKS[domain];
  if (!pick) {
    return { tiles: [], remaining: 0 };
  }
  const chosen = new Set(pick.views);
  // Order tiles by the team's real catalog order; exclude "All Work" implicitly
  // (it is never a pick).
  const tiles: SolutionBentoTile[] = all
    .filter((label) => chosen.has(label))
    .map((label) => ({ label, isMain: label === pick.main }));
  // "+N more" counts only real team views not shown. "All Work" is the
  // workspace-wide entry, not a team view, so it is excluded from the base.
  const teamViewCount = all.filter((label) => label !== "All Work").length;
  const remaining = Math.max(0, teamViewCount - tiles.length);
  return { tiles, remaining };
}
