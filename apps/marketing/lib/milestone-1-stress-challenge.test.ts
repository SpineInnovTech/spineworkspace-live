import { describe, it, expect } from "vitest";
import { calculateWorkspaceEstimate } from "@spineworkspace/workbench-config";
import {
  CANONICAL_LAUNCH_SOLUTIONS,
  LAUNCH_SOLUTIONS,
  launchSolutionById,
  launchSolutionByHost,
  launchSolutionByApexPath,
  launchSolutionApexRedirect,
  type LaunchSolutionId,
} from "./launch-solutions";
import {
  DOMAIN_DOOR_CONTENT,
  domainDoorContent,
} from "./domain-door-content";
import {
  solutionDomainViewLabels,
  solutionDomainBento,
  SOLUTION_DOMAIN_PROJECTION,
  type SolutionDomain,
} from "./solution-domain-views";
import {
  PRODUCT_ROUTES,
  isApexProductPath,
  retiredRouteRedirect,
} from "./product-paths";
import { LENS_HOST_LABELS } from "./workspace-lenses";
import { NextRequest } from "next/server";
import { middleware } from "../middleware";

/**
 * Milestone 1 Empirical Stress Test & Challenger Verification Suite
 */

const EXPECTED_13_CANONICAL_IDS: LaunchSolutionId[] = [
  "account-success",
  "technical-account-success",
  "sales",
  "revops",
  "marketing",
  "content",
  "service",
  "support",
  "productengineering",
  "finance",
  "humanresources",
  "legal",
  "founderops",
];

describe("Milestone 1 Stress Test: 13 Canonical Domains Content & Integrity", () => {
  it("CANONICAL_LAUNCH_SOLUTIONS contains exactly the 13 canonical domains", () => {
    expect(CANONICAL_LAUNCH_SOLUTIONS.length).toBe(13);
    const ids = CANONICAL_LAUNCH_SOLUTIONS.map((s) => s.id);
    expect(ids).toEqual(EXPECTED_13_CANONICAL_IDS);
  });

  it("LAUNCH_SOLUTIONS includes all 13 canonical domains plus operations compatibility", () => {
    expect(LAUNCH_SOLUTIONS.length).toBe(16);
    const ids = LAUNCH_SOLUTIONS.map((s) => s.id);
    expect(ids).toContain("operations");
    for (const id of EXPECTED_13_CANONICAL_IDS) {
      expect(ids).toContain(id);
    }
  });

  it("launchSolutionById resolves for every canonical domain and operations without error", () => {
    for (const sol of LAUNCH_SOLUTIONS) {
      const resolved = launchSolutionById(sol.id);
      expect(resolved).toBeDefined();
      expect(resolved.id).toBe(sol.id);
      expect(resolved.hostLabel.length).toBeGreaterThan(0);
      expect(resolved.navLabel.length).toBeGreaterThan(0);
      expect(resolved.apexPath).toMatch(/^\/solutions\/[a-z-]+$/);
      expect(resolved.workflowParam.length).toBeGreaterThan(0);
    }
  });

  it("launchSolutionByHost resolves for every canonical domain host label", () => {
    for (const sol of LAUNCH_SOLUTIONS) {
      const resolved = launchSolutionByHost(sol.hostLabel);
      expect(resolved).toBeDefined();
      expect(resolved?.hostLabel).toBe(sol.hostLabel);
    }
  });

  it("launchSolutionByApexPath resolves for every canonical apex path and aliases", () => {
    for (const sol of LAUNCH_SOLUTIONS) {
      const resolved = launchSolutionByApexPath(sol.apexPath);
      expect(resolved).toBeDefined();
      expect(resolved?.id).toBe(sol.id);

      // Trailing slash tolerance
      const withSlash = launchSolutionByApexPath(`${sol.apexPath}/`);
      expect(withSlash).toBeDefined();
      expect(withSlash?.id).toBe(sol.id);
    }

    // Historical aliases
    expect(launchSolutionByApexPath("/solutions/cs")?.id).toBe("account-success");
    expect(launchSolutionByApexPath("/solutions/tam")?.id).toBe("technical-account-success");
    expect(launchSolutionByApexPath("/solutions/revenue")?.id).toBe("sales");
    expect(launchSolutionByApexPath("/solutions/revenue-ops")?.id).toBe("revops");
    expect(launchSolutionByApexPath("/solutions/engineering")?.id).toBe("productengineering");
    expect(launchSolutionByApexPath("/solutions/product-engineering")?.id).toBe("productengineering");
    expect(launchSolutionByApexPath("/solutions/hr")?.id).toBe("humanresources");
    expect(launchSolutionByApexPath("/solutions/businessops")?.id).toBe("operations");
    expect(launchSolutionByApexPath("/solutions/ops")?.id).toBe("ops");
  });

  it("domainDoorContent resolves rich, fully populated content for all 13 domains + operations", () => {
    for (const sol of LAUNCH_SOLUTIONS) {
      const content = domainDoorContent(sol.id);
      expect(content, `Content missing for ${sol.id}`).toBeDefined();
      expect(content.id).toBe(sol.id);
      expect(content.apexPath).toBe(sol.apexPath);

      // Hero verification
      expect(content.hero, `Hero missing for ${sol.id}`).toBeDefined();
      expect(typeof content.hero.title).toBe("string");
      expect(content.hero.title.trim().length).toBeGreaterThan(0);
      expect(typeof content.hero.description).toBe("string");
      expect(content.hero.description.trim().length).toBeGreaterThan(0);

      // Intro prose
      expect(typeof content.introHeading).toBe("string");
      expect(content.introHeading.trim().length).toBeGreaterThan(0);
      expect(Array.isArray(content.introParagraphs)).toBe(true);
      expect(content.introParagraphs.length).toBeGreaterThan(0);
      for (const p of content.introParagraphs) {
        expect(typeof p).toBe("string");
        expect(p.trim().length).toBeGreaterThan(0);
      }

      // Preview section
      expect(typeof content.previewEyebrow).toBe("string");
      expect(content.previewEyebrow.trim().length).toBeGreaterThan(0);
      expect(typeof content.previewHeading).toBe("string");
      expect(content.previewHeading.trim().length).toBeGreaterThan(0);

      // Workflow section (4-step sequence)
      expect(typeof content.workflowHeading).toBe("string");
      expect(content.workflowHeading.trim().length).toBeGreaterThan(0);
      expect(Array.isArray(content.workflow)).toBe(true);
      expect(content.workflow.length).toBeGreaterThanOrEqual(3);
      for (const step of content.workflow) {
        expect(typeof step.title).toBe("string");
        expect(step.title.trim().length).toBeGreaterThan(0);
        expect(typeof step.body).toBe("string");
        expect(step.body.trim().length).toBeGreaterThan(0);
      }

      // CTAs
      expect(typeof content.finalHeading).toBe("string");
      expect(content.finalHeading.trim().length).toBeGreaterThan(0);
      expect(typeof content.evaluateCta).toBe("string");
      expect(content.evaluateCta.trim().length).toBeGreaterThan(0);
      expect(typeof content.secondaryCtaLabel).toBe("string");
      expect(content.secondaryCtaLabel.trim().length).toBeGreaterThan(0);
      expect(typeof content.secondaryCtaHref).toBe("string");
      expect(content.secondaryCtaHref.trim().length).toBeGreaterThan(0);
    }
  });
});

describe("Milestone 1 Stress Test: Bento Picks Ordering & Main View Oracles", () => {
  const ALL_SOLUTIONS: SolutionDomain[] = [
    "account-success",
    "technical-account-success",
    "sales",
    "revops",
    "marketing",
    "content",
    "service",
    "support",
    "productengineering",
    "finance",
    "humanresources",
    "legal",
    "founderops",
    "operations",
  ];

  it("every domain has exactly 6 bento picks", () => {
    for (const domain of ALL_SOLUTIONS) {
      const bento = solutionDomainBento(domain);
      expect(bento.tiles.length, `Expected 6 tiles for ${domain}`).toBe(6);
    }
  });

  it("every domain has strictly 1 main view", () => {
    for (const domain of ALL_SOLUTIONS) {
      const bento = solutionDomainBento(domain);
      const mains = bento.tiles.filter((t) => t.isMain);
      expect(mains.length, `Domain ${domain} should have exactly 1 main view`).toBe(1);
    }
  });

  it("every domain bento tiles are strictly sorted in catalog order without duplicates", () => {
    for (const domain of ALL_SOLUTIONS) {
      const fullLabels = solutionDomainViewLabels(domain);
      const bento = solutionDomainBento(domain);
      const tileLabels = bento.tiles.map((t) => t.label);

      // No duplicates
      expect(new Set(tileLabels).size).toBe(6);

      // Never "All Work"
      expect(tileLabels).not.toContain("All Work");

      // Verify each tile exists in catalog and index is strictly increasing
      const indices = tileLabels.map((label) => {
        const idx = fullLabels.indexOf(label);
        expect(idx, `Tile '${label}' not found in catalog for ${domain}`).toBeGreaterThanOrEqual(0);
        return idx;
      });

      for (let i = 0; i < indices.length - 1; i++) {
        expect(
          indices[i],
          `Tile index ${indices[i]} at pos ${i} must be < index ${indices[i + 1]} at pos ${i + 1} for ${domain}`
        ).toBeLessThan(indices[i + 1]);
      }
    }
  });

  it("remaining view count is exact and non-negative", () => {
    for (const domain of ALL_SOLUTIONS) {
      const fullLabels = solutionDomainViewLabels(domain);
      const nonAllWorkCount = fullLabels.filter((l) => l !== "All Work").length;
      const bento = solutionDomainBento(domain);

      expect(bento.remaining).toBe(nonAllWorkCount - 6);
      expect(bento.remaining).toBeGreaterThanOrEqual(0);
    }
  });

  it("handles unknown or malformed domain inputs gracefully without throwing", () => {
    // Unknown domain
    const unknownBento = solutionDomainBento("nonexistent-domain" as any);
    expect(unknownBento).toEqual({ tiles: [], remaining: 0 });

    // Prototype pollution string
    const protoBento = solutionDomainBento("__proto__" as any);
    expect(protoBento).toEqual({ tiles: [], remaining: 0 });

    const constructorBento = solutionDomainBento("constructor" as any);
    expect(constructorBento).toEqual({ tiles: [], remaining: 0 });
  });
});

describe("Milestone 1 Stress Test: Pricing Calculator Math & Extreme Inputs", () => {
  // Canonical implementation using @spineworkspace/workbench-config deterministic pricing
  function oracleMonthlyCost(
    isAnnual: boolean,
    seats: number,
    syncStreams: number,
    proposalPacks: number
  ): number {
    const res = calculateWorkspaceEstimate({
      tier: "team",
      billingInterval: isAnnual ? "annual" : "monthly",
      seats,
      standardStreams: syncStreams,
      proposals: 1500 + proposalPacks * 1000,
    });
    return res.monthlyEquivalentCents / 100;
  }

  it("calculates exact base prices for monthly and annual tiers", () => {
    // Base tier: 5 seats, 10 streams included, 0 packs
    expect(oracleMonthlyCost(false, 5, 10, 0)).toBe(249);
    expect(oracleMonthlyCost(true, 5, 10, 0)).toBe(199.2);

    // Annual discount is exactly 20% on base
    const diff = 249 - 199.2;
    expect(diff).toBeCloseTo(49.8, 2);
    expect(diff / 249).toBeCloseTo(0.2, 4);
  });

  it("calculates extra seat pricing correctly", () => {
    // 6 seats (1 extra seat)
    expect(oracleMonthlyCost(false, 6, 10, 0)).toBe(249 + 29); // 278
    expect(oracleMonthlyCost(true, 6, 10, 0)).toBeCloseTo(199.2 + 23.2, 2); // 222.4

    // 10 seats (5 extra seats)
    expect(oracleMonthlyCost(false, 10, 10, 0)).toBe(249 + 5 * 29); // 394
    expect(oracleMonthlyCost(true, 10, 10, 0)).toBeCloseTo(199.2 + 5 * 23.2, 2); // 315.2
  });

  it("calculates extra sync streams pricing correctly", () => {
    // 11 streams (1 extra standard stream beyond 10 included)
    expect(oracleMonthlyCost(false, 5, 11, 0)).toBe(249 + 8); // 257
    expect(oracleMonthlyCost(true, 5, 11, 0)).toBeCloseTo(199.2 + 6.4, 2); // 205.6

    // 20 streams (10 extra standard streams)
    expect(oracleMonthlyCost(false, 5, 20, 0)).toBe(249 + 10 * 8); // 329
    expect(oracleMonthlyCost(true, 5, 20, 0)).toBeCloseTo(199.2 + 10 * 6.4, 2); // 263.2
  });

  it("calculates AI Twin proposal packs pricing correctly", () => {
    // 1 pack (+1,000 proposals)
    expect(oracleMonthlyCost(false, 5, 10, 1)).toBe(249 + 20); // 269
    expect(oracleMonthlyCost(true, 5, 10, 1)).toBeCloseTo(199.2 + 16, 2); // 215.2

    // 10 packs (+10,000 proposals)
    expect(oracleMonthlyCost(false, 5, 10, 10)).toBe(249 + 200); // 449
    expect(oracleMonthlyCost(true, 5, 10, 10)).toBeCloseTo(199.2 + 160, 2); // 359.2
  });

  it("handles boundary and extreme inputs safely", () => {
    // 0 seats (less than included 5) -> clamped to 0 additional cost
    expect(oracleMonthlyCost(false, 0, 10, 0)).toBe(249);
    expect(oracleMonthlyCost(true, 0, 10, 0)).toBe(199.2);

    // Negative seats -> clamped to 0
    expect(oracleMonthlyCost(false, -10, 10, 0)).toBe(249);

    // Maximum UI boundary (50 seats, 30 streams, 10 packs)
    const maxMonthly = oracleMonthlyCost(false, 50, 30, 10);
    // 249 + (45 * 29) + (20 * 8) + (10 * 20) = 249 + 1305 + 160 + 200 = 1914
    expect(maxMonthly).toBe(1914);

    const maxAnnual = oracleMonthlyCost(true, 50, 30, 10);
    // 199.2 + (45 * 23.2) + (20 * 6.4) + (10 * 16) = 199.2 + 1044 + 128 + 160 = 1531.2
    expect(maxAnnual).toBeCloseTo(1531.2, 2);

    // Ultra-extreme inputs (1,000 seats, 50 streams, 100 packs)
    const extremeMonthly = oracleMonthlyCost(false, 1000, 50, 100);
    expect(extremeMonthly).toBe(249 + (995 * 29) + (40 * 8) + (100 * 20));
  });

  it("checks DOMAIN_SYSTEMS_MAP prototype collision safety", () => {
    // Emulate DOMAIN_SYSTEMS_MAP lookup from SolutionPricingPanel
    const DOMAIN_SYSTEMS_MAP: Record<string, string[]> = {
      "account-success": ["Salesforce", "HubSpot", "Zendesk", "Stripe", "Jira", "Slack", "Gainsight", "Intercom"],
      "operations": ["Jira", "Salesforce", "Stripe", "Slack", "Zendesk", "Google Workspace", "NetSuite", "GitHub"],
    };

    function resolveSystems(effectiveDomain: string) {
      return Object.prototype.hasOwnProperty.call(DOMAIN_SYSTEMS_MAP, effectiveDomain)
        ? DOMAIN_SYSTEMS_MAP[effectiveDomain]
        : DOMAIN_SYSTEMS_MAP["operations"];
    }

    // Direct lookup as implemented in solution-pricing-panel.tsx:
    const unsafeLookup = (domain: string) => DOMAIN_SYSTEMS_MAP[domain] ?? DOMAIN_SYSTEMS_MAP["operations"];

    // With '__proto__', DOMAIN_SYSTEMS_MAP['__proto__'] returns Object.prototype
    const protoVal = unsafeLookup("__proto__");
    expect(protoVal).toBe(Object.prototype);

    // Calling .slice(0, 4) or .map on Object.prototype throws TypeError!
    expect(() => (protoVal as any).slice(0, 4)).toThrow(TypeError);

    // With 'toString', DOMAIN_SYSTEMS_MAP['toString'] returns Object.prototype.toString
    const toStringVal = unsafeLookup("toString");
    expect(() => (toStringVal as any).slice(0, 4)).toThrow(TypeError);

    // Safe lookup with hasOwnProperty avoids this crash:
    const safeProtoVal = resolveSystems("__proto__");
    expect(safeProtoVal).toBe(DOMAIN_SYSTEMS_MAP["operations"]);
    expect(safeProtoVal.slice(0, 4)).toHaveLength(4);
  });
});

describe("Milestone 1 Stress Test: Route Integrity & Middleware Gate", () => {
  it("all 13 canonical domain paths are in PRODUCT_ROUTES", () => {
    for (const sol of CANONICAL_LAUNCH_SOLUTIONS) {
      expect(PRODUCT_ROUTES).toContain(sol.apexPath);
      expect(isApexProductPath(sol.apexPath)).toBe(true);
    }
    // Also operations
    expect(PRODUCT_ROUTES).toContain("/solutions/operations");
    expect(isApexProductPath("/solutions/operations")).toBe(true);
  });

  it("none of the 13 canonical domain paths are in RETIRED_EXACT or redirected by retiredRouteRedirect", () => {
    for (const sol of CANONICAL_LAUNCH_SOLUTIONS) {
      expect(retiredRouteRedirect(sol.apexPath)).toBeNull();
    }
    expect(retiredRouteRedirect("/solutions/operations")).toBeNull();
  });

  it("launchSolutionApexRedirect redirects all 13 canonical domains to their subdomains", () => {
    for (const sol of CANONICAL_LAUNCH_SOLUTIONS) {
      const redirect = launchSolutionApexRedirect(sol.apexPath);
      expect(redirect).toBe(`https://${sol.hostLabel}.spineworkspace.com/`);
    }
  });

  it("all 13 canonical domain hostLabels are in LENS_HOST_LABELS", () => {
    for (const sol of CANONICAL_LAUNCH_SOLUTIONS) {
      expect(LENS_HOST_LABELS.has(sol.hostLabel)).toBe(true);
    }
  });

  it("middleware handles apex solutions route preview and production redirect correctly", () => {
    // Production navigation to /solutions/sales without preview -> 308 redirect to sales.spineworkspace.com
    const reqProd = new NextRequest("https://spineworkspace.com/solutions/sales");
    const resProd = middleware(reqProd);
    expect(resProd.status).toBe(308);
    expect(resProd.headers.get("location")).toBe("https://sales.spineworkspace.com/");

    // Local / preview navigation with ?preview=1 -> bypasses redirect and serves page (status 200 / Next)
    const reqPreview = new NextRequest("https://spineworkspace.com/solutions/sales?preview=1");
    const resPreview = middleware(reqPreview);
    expect(resPreview.status).toBe(200);

    // Lens subdomain request
    const reqLens = new NextRequest("https://sales.spineworkspace.com/");
    const resLens = middleware(reqLens);
    expect(resLens.status).toBe(200);

    // RevOps lens subdomain request (M1 newly mounted lens)
    const reqRevops = new NextRequest("https://revops.spineworkspace.com/");
    const resRevops = middleware(reqRevops);
    expect(resRevops.status).toBe(200);
  });
});
