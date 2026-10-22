import {
  WORKBOOK_DOMAIN_PROJECTIONS,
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
 * to the IA workbook sheet 'L1 Existing'. Technical Account Success is NOT a
 * Workbook catalog domain: its L1 views live in
 * `apps/web/components/l1/technical-account-success` (tac-views) and
 * `apps/web/components/l1/domain-route-manifest.ts`
 * (LEGACY_DOMAIN_ROUTES["technical-account-success"]). apps/web must not be
 * imported from apps/marketing, so those labels are mirrored here. Only
 * shared/existing views are surfaced — never proposed/planned/blocked.
 *
 * The Solutions pages present a BENTO GRID of a team's key Workbench views,
 * not the full rail. Each team shows 6 tiles (TAS: 4), chosen to cover
 * distinct jobs (today/overview, accounts/records, health/risk, plans/goals,
 * engagement, decisions/insights), given in catalog order and never including
 * the workspace-wide "All Work" entry. One tile is the team's main view; a
 * trailing "+N more views" tile names the real remaining count.
 */

export type SolutionDomain =
  | "account-success"
  | "technical-account-success"
  | "sales"
  | "finance"
  | "operations";

/** Workbook projection id for each catalog-backed solution domain. */
export const SOLUTION_DOMAIN_PROJECTION: Record<
  Exclude<SolutionDomain, "technical-account-success">,
  string
> = {
  "account-success": "account-success",
  sales: "sales",
  finance: "finance",
  operations: "operations",
};

/**
 * Technical Account Success L1 view list.
 *
 * Source: the user's Accounts Intelligence specification
 * (`74ad9419b57646418c50fd0a99ddb352_Accounts_Intelligence_1_.md`), taken
 * GENERIC — not MuleSoft-specific — and aligned with the repo's
 * vendor-neutral model in `packages/spine-schema/src/account-intelligence.ts`.
 * The matching app-side L1 views are being added in parallel on branch
 * `feat/tas-views-accounts-intelligence` (task 5); apps/web must not be
 * imported from apps/marketing, so the labels are mirrored here and kept in
 * step with that branch. No MuleSoft wording and no sample data (account or
 * person names, numbers) from that file are reproduced. "All Work" is the
 * shared workspace entry and is not part of this team list.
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
  finance: {
    main: "Invoice Approvals",
    views: ["Budgets", "Compliance", "Dashboard", "Invoice Approvals", "Reports", "Revenue"],
  },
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
  if (domain === "technical-account-success") {
    return [...TECHNICAL_ACCOUNT_SUCCESS_VIEWS];
  }
  const projection = SOLUTION_DOMAIN_PROJECTION[domain];
  const known = Object.values(WORKBOOK_DOMAIN_PROJECTIONS).includes(projection);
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
  const chosen = new Set(pick.views);
  // Order tiles by the team's real catalog order; exclude "All Work" implicitly
  // (it is never a pick).
  const tiles: SolutionBentoTile[] = all
    .filter((label) => chosen.has(label))
    .map((label) => ({ label, isMain: label === pick.main }));
  // "+N more" counts only real team views not shown. "All Work" is the
  // workspace-wide entry, not a team view, so it is excluded from the base —
  // which makes Technical Account Success resolve to 0 (no "+N more" tile).
  const teamViewCount = all.filter((label) => label !== "All Work").length;
  const remaining = Math.max(0, teamViewCount - tiles.length);
  return { tiles, remaining };
}
