import { describe, it, expect } from "vitest";
import {
  workbookViewsForProjection,
  type WorkbookViewDefinition,
} from "@spineworkspace/workbench-config";
import {
  solutionDomainViewLabels,
  SOLUTION_DOMAIN_PROJECTION,
  TECHNICAL_ACCOUNT_SUCCESS_VIEWS,
  type SolutionDomain,
} from "./solution-domain-views";

/**
 * Guards that each Solutions-page Workbench preview shows the REAL repo view
 * list — not a hand-written or fabricated one. Catalog domains must equal the
 * shared/existing Workbook views, in order; Technical Account Success (not a
 * catalog domain) must equal its mirrored L1 list.
 */

const CATALOG_DOMAINS = Object.keys(SOLUTION_DOMAIN_PROJECTION) as Array<
  keyof typeof SOLUTION_DOMAIN_PROJECTION
>;

function expectedCatalogLabels(projection: string): string[] {
  return (workbookViewsForProjection(projection) as WorkbookViewDefinition[])
    .filter((v) => v.state === "shared" || v.state === "existing")
    .sort((a, b) => a.order - b.order)
    .map((v) => v.label);
}

describe("solution domain preview view labels", () => {
  it.each(CATALOG_DOMAINS)(
    "%s matches the shared/existing Workbook views in order",
    (domain) => {
      const projection = SOLUTION_DOMAIN_PROJECTION[domain];
      const expected = expectedCatalogLabels(projection);
      expect(expected.length).toBeGreaterThan(0);
      expect(solutionDomainViewLabels(domain)).toEqual(expected);
    }
  );

  it("account-success resolves from the customer_success projection", () => {
    // customer_success -> account-success projection; first shared view is "All Work".
    const labels = solutionDomainViewLabels("account-success");
    expect(labels[0]).toBe("All Work");
    expect(labels).toContain("Account 360");
  });

  it("technical-account-success uses its mirrored L1 list (not a catalog domain)", () => {
    expect(solutionDomainViewLabels("technical-account-success")).toEqual([
      ...TECHNICAL_ACCOUNT_SUCCESS_VIEWS,
    ]);
    // Its distinctive L1 views are present.
    expect(solutionDomainViewLabels("technical-account-success")).toEqual(
      expect.arrayContaining(["Integration health", "Escalations"])
    );
  });

  it("surfaces no proposed/planned/blocked views for any domain", () => {
    const allDomains: SolutionDomain[] = [
      ...CATALOG_DOMAINS,
      "technical-account-success",
    ];
    for (const domain of allDomains) {
      expect(solutionDomainViewLabels(domain).length).toBeGreaterThan(0);
    }
    // Catalog domains: assert every surfaced label is a shared/existing source row.
    for (const domain of CATALOG_DOMAINS) {
      const projection = SOLUTION_DOMAIN_PROJECTION[domain];
      const allowed = new Set(expectedCatalogLabels(projection));
      for (const label of solutionDomainViewLabels(domain)) {
        expect(allowed.has(label)).toBe(true);
      }
    }
  });
});
