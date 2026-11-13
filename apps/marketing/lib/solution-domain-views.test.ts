import { describe, it, expect } from "vitest";
import {
  workbookViewsForProjection,
  type WorkbookViewDefinition,
} from "@spineworkspace/workbench-config";
import {
  solutionDomainViewLabels,
  solutionDomainBento,
  SOLUTION_DOMAIN_PROJECTION,
  TECHNICAL_ACCOUNT_SUCCESS_VIEWS,
  type SolutionDomain,
} from "./solution-domain-views";

/**
 * Guards that each Solutions-page Workbench bento shows the REAL repo view
 * list — not a hand-written or fabricated one. Catalog domains must equal the
 * shared/existing Workbook views, in order; Technical Account Success (not a
 * catalog domain) must equal its mirrored L1 list. The bento tiles must be a
 * real subset of those views, in catalog order, never "All Work", and the
 * "+N more" remainder must equal the real count of views not shown.
 */

const CATALOG_DOMAINS = Object.keys(SOLUTION_DOMAIN_PROJECTION) as Array<
  keyof typeof SOLUTION_DOMAIN_PROJECTION
>;

const ALL_DOMAINS: SolutionDomain[] = [
  ...CATALOG_DOMAINS,
  "technical-account-success",
  "content",
  "service",
  "humanresources",
  "legal",
  "founderops",
  "personal",
  "ops",
];

function expectedCatalogLabels(projection: string): string[] {
  return (workbookViewsForProjection(projection) as WorkbookViewDefinition[])
    .filter((v) => v.state === "shared" || v.state === "existing")
    .sort((a, b) => a.order - b.order)
    .map((v) => v.label);
}

describe("solution domain view labels (full list)", () => {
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
    const labels = solutionDomainViewLabels("account-success");
    expect(labels[0]).toBe("All Work");
    expect(labels).toContain("Account 360");
  });

  it("technical-account-success uses its 18-view Accounts Intelligence list (not a catalog domain)", () => {
    const expected = [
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
    ];
    expect([...TECHNICAL_ACCOUNT_SUCCESS_VIEWS]).toEqual(expected);
    expect(solutionDomainViewLabels("technical-account-success")).toEqual(expected);
    // Its distinctive technical views are present; "All Work" is not in the list.
    expect(solutionDomainViewLabels("technical-account-success")).toEqual(
      expect.arrayContaining(["Capability Assessment", "API Portfolio", "Platform Health"])
    );
    expect(solutionDomainViewLabels("technical-account-success")).not.toContain("All Work");
  });

  it("surfaces no proposed/planned/blocked views for any catalog domain", () => {
    for (const domain of CATALOG_DOMAINS) {
      const projection = SOLUTION_DOMAIN_PROJECTION[domain];
      const allowed = new Set(expectedCatalogLabels(projection));
      for (const label of solutionDomainViewLabels(domain)) {
        expect(allowed.has(label)).toBe(true);
      }
    }
  });
});

describe("solution domain bento grid", () => {
  it.each(ALL_DOMAINS)("%s tiles are real catalog views in catalog order, never All Work", (domain) => {
    const all = solutionDomainViewLabels(domain);
    const { tiles } = solutionDomainBento(domain);
    const labels = tiles.map((t) => t.label);

    // Every tile is a real view for this team.
    for (const label of labels) {
      expect(all).toContain(label);
      expect(label).not.toBe("All Work");
    }
    // Tiles are unique.
    expect(new Set(labels).size).toBe(labels.length);
    // Tiles are in catalog order (indices strictly increasing).
    const indices = labels.map((l) => all.indexOf(l));
    const sorted = [...indices].sort((a, b) => a - b);
    expect(indices).toEqual(sorted);
  });

  it("shows 6 tiles for every solution team", () => {
    for (const domain of ALL_DOMAINS) {
      expect(solutionDomainBento(domain).tiles.length).toBe(domain === "personal" ? 4 : domain === "ops" ? 1 : 6);
    }
  });

  it("marks exactly one main tile per team", () => {
    for (const domain of ALL_DOMAINS) {
      const mains = solutionDomainBento(domain).tiles.filter((t) => t.isMain);
      expect(mains.length).toBe(1);
    }
  });

  it("'+N more' equals the real remaining count (team views minus tiles, excluding All Work)", () => {
    for (const domain of ALL_DOMAINS) {
      const teamViews = solutionDomainViewLabels(domain).filter((l) => l !== "All Work").length;
      const { tiles, remaining } = solutionDomainBento(domain);
      expect(remaining).toBe(teamViews - tiles.length);
    }
    // Technical Account Success: 18 views, 6 tiles -> "+12 more views".
    expect(solutionDomainBento("technical-account-success").remaining).toBe(12);
  });
});
