import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { MARKETING_HOME } from "./marketing-home-content";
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

  it("enforces subdomain-only entry and locks apex header actions to Explore Solutions", () => {
    expect(headerSource).toContain("lensSignInUrl");
    expect(headerSource).toContain("lensSignUpUrl");
    expect(headerSource).toContain("/solutions");
    expect(headerSource).not.toContain("OPEN_WORKSPACE");
  });

  it("locks the section-00 header nav labels and destinations", () => {
    const byLabel = Object.fromEntries(SITE_NAV.map((g) => [g.label, g.href]));
    expect(byLabel["Home"]).toBe("/");
    expect(byLabel["Platform"]).toBe("/platform");
    expect(byLabel["Product"]).toBe("/product");
    expect(byLabel["Solutions"]).toBe("/solutions");
    expect(byLabel["Features"]).toBe("/features");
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

describe("Canon Guard: homepage is a scan, not an essay", () => {
  it("binds the homepage headline and YC hero copy to positioning", () => {
    expect(homeSource).toContain("{HERO.headline} <em>{HERO.accent}</em>");
    expect(homeSource).toContain("{HERO.lead}");
    expect(homeSource).toContain("MARKETING_HOME");
  });

  it("follows the YC one-pager section flow on the homepage", () => {
    expect(homeSource).toContain("HOME.problem");
    expect(homeSource).toContain("HOME.whatWeMake");
    expect(homeSource).toContain("HOME.different");
    expect(homeSource).toContain("HOME.loop");
    expect(homeSource).toContain("HOME.workflows");
    expect(homeSource).toContain("HOME.closing");
    expect(MARKETING_HOME.problem.title).toBe("The problem");
    expect(MARKETING_HOME.whatWeMake.title).toBe("What we make");
    expect(MARKETING_HOME.different.title).toBe("How it is different");
    expect(MARKETING_HOME.closing.title).toBe("Bring one decision.");
    expect(homeSource).not.toContain("THE GAP");
    expect(homeSource).not.toContain("ONE GOVERNED VIEW");
  });

  it("labels the illustrative Workbench view (section 26.F)", () => {
    const previewSource = readFileSync(new URL("../components/home/home-hero-preview.tsx", import.meta.url), "utf8");
    expect(previewSource).toContain("Illustrative view");
  });
});

describe("Canon Guard: the product route map (section 26.H + /product, /features)", () => {
  it("has the apex routes the app serves", () => {
    expect(PRODUCT_ROUTES).toHaveLength(39);
    for (const route of PRODUCT_ROUTES) {
      expect(isApexProductPath(route), `${route} must be a product route`).toBe(true);
    }
  });

  it("serves /platform as a product route, not a corporate redirect", () => {
    expect(isApexProductPath("/platform")).toBe(true);
    expect(retiredRouteRedirect("/platform")).toBeNull();
  });

  it("serves canonical solution paths as product routes, not retired redirects", () => {
    for (const slug of [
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
    ]) {
      const path = `/solutions/${slug}`;
      expect(isApexProductPath(path), `${path} must be in PRODUCT_ROUTES`).toBe(true);
      expect(retiredRouteRedirect(path), `${path} must not be retired`).toBeNull();
    }
  });

  it("308s the retired /product and /connect cascades to new routes", () => {
    expect(isApexProductPath("/product")).toBe(true);
    expect(retiredRouteRedirect("/product")).toBeNull();
    expect(isApexProductPath("/features")).toBe(true);
    expect(retiredRouteRedirect("/product/network-mcp")).toBe("/platform/spine-network");
    expect(retiredRouteRedirect("/connect/hosts")).toBe("/connections");
    expect(retiredRouteRedirect("/marketplace")).toBe("/platform/spine-network");
    expect(retiredRouteRedirect("/story")).toBe("/why");
  });

  it("308s retired workspace-lens host-label solution paths to current domains", () => {
    expect(retiredRouteRedirect("/solutions/businessops")).toBe("/solutions/founderops");
    expect(retiredRouteRedirect("/solutions/ops")).toBe("/solutions/founderops");
    expect(retiredRouteRedirect("/solutions/product-engineering")).toBe("/solutions/productengineering");
    expect(retiredRouteRedirect("/solutions/service-support")).toBe("/solutions/service");
    expect(retiredRouteRedirect("/solutions/personal")).toBe("/solutions");
    expect(retiredRouteRedirect("/solutions/business-operations")).toBe("/solutions/founderops");
    expect(retiredRouteRedirect("/solutions/revenue")).toBe("/solutions/sales");
    expect(retiredRouteRedirect("/solutions/founders")).toBe("/solutions/founderops");
    expect(retiredRouteRedirect("/solutions/procurement")).toBe("/solutions/operations");
    expect(retiredRouteRedirect("/solutions/it-administration")).toBe("/solutions/operations");
    expect(retiredRouteRedirect("/solutions/personal-workspace")).toBe("/solutions");
    expect(retiredRouteRedirect("/solutions/knowledge-records")).toBe("/solutions");
    expect(retiredRouteRedirect("/solutions/people-legal")).toBe("/solutions/humanresources");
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
