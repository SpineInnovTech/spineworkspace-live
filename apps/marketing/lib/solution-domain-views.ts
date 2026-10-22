import {
  WORKBOOK_DOMAIN_PROJECTIONS,
  workbookViewsForProjection,
  type WorkbookViewDefinition,
} from "@spineworkspace/workbench-config";

/**
 * Domain view-label resolution for the shared Solutions Workbench preview.
 *
 * Pure data — no React — so the label lists can be unit-tested against the
 * repo descriptors (lib/solution-domain-views.test.ts).
 *
 * Catalog domains read their shared/existing Workbook views from
 * `@spineworkspace/workbench-config`. Technical Account Success is NOT a
 * Workbook catalog domain: its L1 views live in
 * `apps/web/components/l1/technical-account-success` (tac-views) and
 * `apps/web/components/l1/domain-route-manifest.ts`
 * (LEGACY_DOMAIN_ROUTES["technical-account-success"]). apps/web must not be
 * imported from apps/marketing, so those labels are mirrored here and cited
 * in the batch-3 evidence. Only shared/existing views are surfaced — never
 * proposed/planned/blocked.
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
 * Technical Account Success L1 view list, mirrored from apps/web
 * (l1/technical-account-success + domain-route-manifest). "All Work" is the
 * shared capability; Dashboard is the workbench home; the three operational
 * views are Accounts, Integration health and Escalations.
 */
export const TECHNICAL_ACCOUNT_SUCCESS_VIEWS = [
  "All Work",
  "Dashboard",
  "Accounts",
  "Integration health",
  "Escalations",
] as const;

/** Resolve the domain's view labels, in order, from the repo descriptors. */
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
