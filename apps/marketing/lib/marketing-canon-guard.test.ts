import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { MARKETING_POSITIONING } from "./marketing-positioning";
import { PRODUCT_ROUTES, isApexProductPath, retiredRouteRedirect } from "./product-paths";
import { ROUTE_HERO } from "./route-content";
import {
  FOOTER_COPYRIGHT,
  FOOTER_GROUPS,
  SITE_NAV,
} from "./site-structure";

const homeSource = readFileSync(
  new URL("../components/product-home.tsx", import.meta.url),
  "utf8",
);
const headerSource = readFileSync(
  new URL("../components/site-header.tsx", import.meta.url),
  "utf8",
);

/**
 * Marketing Canon Guard — refined content master (22 Oct 2026).
 * This edition supersedes the earlier "One workbench for people and AI" copy,
 * the /story page and the /product/* route cascade. The guard locks the new
 * brand, frame, homepage and 28-route map so they cannot silently drift.
 */
describe("Canon Guard: brand and frame", () => {
  it("renders the brand as one word in the header", () => {
    expect(headerSource).toContain("{MARKETING_POSITIONING.brand}");
    expect(MARKETING_POSITIONING.brand).toBe("SpineWorkspace");
  });

  it("has no Sign in in the header (section 25 holds auth entry for later)", () => {
    expect(headerSource).not.toContain("Sign in");
    expect(headerSource).not.toContain("OPEN_WORKSPACE");
  });

  it("locks the section-00 header nav labels and destinations", () => {
    const byLabel = Object.fromEntries(SITE_NAV.map((g) => [g.label, g.href]));
    expect(byLabel["Product"]).toBe("/");
    expect(byLabel["How it works"]).toBe("/how-it-works");
    expect(byLabel["Platform"]).toBe("/platform");
    expect(byLabel["Solutions"]).toBe("/solutions");
    expect(byLabel["Pricing"]).toBe("/pricing");
    expect(byLabel["Insights"]).toBe("/insights");
    expect(byLabel["Company"]).toContain("spineinnovtech");
  });

  it("locks the footer groups and the exact copyright line", () => {
    expect(FOOTER_GROUPS.map((g) => g.title)).toEqual([
      "Product",
      "Platform",
      "Solutions",
      "Resources",
      "Company",
    ]);
    expect(FOOTER_COPYRIGHT).toBe("© 2026 Spine InnovTech. All rights reserved.");
  });
});

describe("Canon Guard: homepage (section 01, verbatim)", () => {
  it("binds the homepage to the canonical hero constants", () => {
    expect(homeSource).toContain("{HERO.headline} <em>{HERO.accent}</em>");
    expect(homeSource).toContain("{HERO.lead}");
    expect(homeSource).toContain("{HERO.body}");
    expect(homeSource).toContain("{HERO.supporting}");
  });

  it("keeps the ten homepage section eyebrows/headings verbatim", () => {
    const required = [
      "THE GAP",
      "Your tools hold the records. Your team keeps rebuilding the story.",
      "ONE GOVERNED VIEW",
      "The context people and AI need to work together.",
      "WHAT STAYS TOGETHER",
      "The evidence, the decision and the outcome.",
      "HOW THE PIECES FIT",
      "The foundation underneath",
      "INITIAL WORKFLOW FOCUS",
      "Account Success and Technical Account Success.",
      "Keep your tools. Continue the work across them.",
      "Start with a decision your team needs to make.",
    ];
    for (const phrase of required) {
      expect(homeSource, `homepage must contain: ${phrase}`).toContain(phrase);
    }
  });

  it("labels the illustrative Workbench view (section 26.F)", () => {
    expect(homeSource).toContain("Illustrative view");
  });
});

describe("Canon Guard: the 28-route map (section 26.H)", () => {
  it("has exactly the 28 routes of the refined master", () => {
    expect(PRODUCT_ROUTES).toHaveLength(28);
    for (const route of PRODUCT_ROUTES) {
      expect(isApexProductPath(route), `${route} must be a product route`).toBe(true);
    }
  });

  it("serves /platform as a product route, not a corporate redirect", () => {
    expect(isApexProductPath("/platform")).toBe(true);
    expect(retiredRouteRedirect("/platform")).toBeNull();
  });

  it("308s the retired /product and /connect cascades to new routes", () => {
    expect(retiredRouteRedirect("/product")).toBe("/platform");
    expect(retiredRouteRedirect("/product/network-mcp")).toBe("/platform/spine-network");
    expect(retiredRouteRedirect("/connect/hosts")).toBe("/connections");
    expect(retiredRouteRedirect("/marketplace")).toBe("/platform/spine-network");
    expect(retiredRouteRedirect("/story")).toBe("/why");
  });

  it("308s retired workspace-lens host-label solution paths to current domains", () => {
    expect(retiredRouteRedirect("/solutions/businessops")).toBe("/solutions/operations");
    expect(retiredRouteRedirect("/solutions/ops")).toBe("/solutions/operations");
    expect(retiredRouteRedirect("/solutions/founderops")).toBe("/solutions/operations");
    expect(retiredRouteRedirect("/solutions/service")).toBe("/solutions/technical-account-success");
    expect(retiredRouteRedirect("/solutions/productengineering")).toBe("/solutions/technical-account-success");
    expect(retiredRouteRedirect("/solutions/support")).toBe("/solutions/technical-account-success");
    expect(retiredRouteRedirect("/solutions/content")).toBe("/solutions");
    expect(retiredRouteRedirect("/solutions/personal")).toBe("/solutions");
    expect(retiredRouteRedirect("/solutions/humanresources")).toBe("/solutions");
    expect(retiredRouteRedirect("/solutions/legal")).toBe("/solutions");
  });

  it("every non-home route carries a title, description and a single hero heading", () => {
    for (const route of PRODUCT_ROUTES) {
      if (route === "/") continue;
      const hero = ROUTE_HERO[route];
      expect(hero, `${route} must have hero content`).toBeTruthy();
      expect(hero.title.length).toBeGreaterThanOrEqual(5);
      expect(hero.description.length).toBeGreaterThanOrEqual(20);
      expect(hero.heading.length).toBeGreaterThanOrEqual(10);
    }
  });

  it("keeps /thank-you out of the indexable set", () => {
    expect(ROUTE_HERO["/thank-you"].noindex).toBe(true);
  });
});
