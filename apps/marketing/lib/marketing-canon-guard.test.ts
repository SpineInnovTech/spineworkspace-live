import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { MARKETING_POSITIONING } from "./marketing-positioning";
import { PRODUCT_ROUTES, REUSED_PUBLIC_PAGES, isApexProductPath, productSitemapPaths, retiredRouteRedirect } from "./product-paths";
import { ROUTE_HERO, routeHero } from "./route-content";
import { FOOTER_COPYRIGHT, FOOTER_GROUPS, SITE_NAV } from "./site-structure";

const homeSource = readFileSync(new URL("../components/product-home.tsx", import.meta.url), "utf8");
const headerSource = readFileSync(
  new URL("../components/site-header.tsx", import.meta.url),
  "utf8"
);

/**
 * Marketing Canon Guard — refined content master (22 Oct 2026).
 * This edition supersedes the earlier "One workbench for people and AI" copy,
 * the /story page and the /product/* route cascade. The guard locks the new
 * brand, frame, homepage and 28-route map so they cannot silently drift.
 */
describe("Canon Guard: brand and frame", () => {
  it("uses the public Spine Workspace label and preserves the canonical product identity", () => {
    expect(headerSource).toContain('Spine <span');
    expect(headerSource).toContain("{MARKETING_POSITIONING.brand}");
    expect(MARKETING_POSITIONING.brand).toBe("SpineWorkspace");
  });

  it("enforces subdomain-only entry and locks apex header actions to Explore Solutions", () => {
    expect(headerSource).toContain("lensSignInUrl");
    expect(headerSource).toContain("isSolutionActive");
    expect(headerSource).toContain("#waitlist");
    expect(headerSource).toContain("#design-partner");
    expect(headerSource).toContain("/solutions");
    expect(headerSource).not.toContain("OPEN_WORKSPACE");
  });

  it("locks the section-00 header nav labels and destinations", () => {
    const byLabel = Object.fromEntries(SITE_NAV.map((g) => [g.label, g.href]));
    expect(byLabel["Spine Workspace"]).toBe("/workspace");
    expect(byLabel["Spine Platform"]).toBe("/platform");
    expect(byLabel["Twin"]).toBe("/platform/twin");
    expect(byLabel["Security"]).toBe("/security");
    expect(byLabel["Pricing"]).toBe("/pricing");
    expect(byLabel["About"]).toBe("/about");
  });

  it("locks the footer groups and the exact copyright line", () => {
    expect(FOOTER_GROUPS.map((g) => g.title)).toEqual([
      "Product",
      "Platform",
      "Solutions",
      "Resources",
      "Company",
    ]);
    expect(FOOTER_COPYRIGHT).toBe("© 2026 Spine InnovTech Private Limited, Bengaluru.");
  });
});

describe("Canon Guard: homepage is a scan, not an essay", () => {
  it("keeps human authority and the next step clear beside the product preview", () => {
    expect(homeSource).toContain("Humans govern the business.");
    expect(homeSource).toContain("AI helps the work.");
    expect(homeSource).toContain("Your Twin prepares the next step. You decide.");
    expect(homeSource).toContain("art={<HomeHeroPreview />}");
    expect(homeSource).toContain('href: "/get-started"');
  });

  it("uses visual feature and solution discovery while retaining claim qualifications", () => {
    expect(homeSource).toContain("<FeatureBento />");
    expect(homeSource).toContain("<SolutionLinks />");
    expect(homeSource).toContain("<MarketingClose />");
    expect(homeSource).toContain("<ClaimNote />");
    expect(homeSource).not.toContain("THE GAP");
    expect(homeSource).not.toContain("ONE GOVERNED VIEW");
  });

  it("uses reviewed application captures instead of invented product panels", () => {
    const previewSource = readFileSync(
      new URL("../components/home/home-hero-preview.tsx", import.meta.url),
      "utf8"
    );
    expect(previewSource).toContain("LAUNCH_WORKBENCH_CAPTURES");
    expect(previewSource).toContain("WorkbenchCaptureGallery");
    expect(previewSource).toContain("Sample data is shown throughout.");
    expect(previewSource).not.toContain("Illustrative view");
  });
});

describe("Canon Guard: the product route map (section 26.H + /product, /features)", () => {
  it("has the apex routes the app serves", () => {
    expect(PRODUCT_ROUTES).toHaveLength(71 + Object.keys(REUSED_PUBLIC_PAGES).length);
    expect(new Set(PRODUCT_ROUTES).size).toBe(PRODUCT_ROUTES.length);
    for (const route of PRODUCT_ROUTES) {
      expect(isApexProductPath(route), `${route} must be a product route`).toBe(true);
    }
  });

  it("serves the approved entry URLs without duplicating canonical sitemap entries", () => {
    for (const [entry, canonical] of Object.entries(REUSED_PUBLIC_PAGES)) {
      expect(isApexProductPath(entry)).toBe(true);
      expect(retiredRouteRedirect(entry)).toBeNull();
      expect(routeHero(entry)).toBe(routeHero(canonical));
      expect(productSitemapPaths()).not.toContain(entry);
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
    expect(retiredRouteRedirect("/marketplace")).toBeNull();
    expect(isApexProductPath("/marketplace")).toBe(true);
    expect(retiredRouteRedirect("/story")).toBe("/why");
  });

  it("308s retired workspace-lens host-label solution paths to current domains", () => {
    expect(retiredRouteRedirect("/solutions/businessops")).toBeNull();
    expect(retiredRouteRedirect("/solutions/ops")).toBeNull();
    expect(retiredRouteRedirect("/solutions/product-engineering")).toBe(
      "/solutions/productengineering"
    );
    expect(retiredRouteRedirect("/solutions/service-support")).toBe("/solutions/service");
    expect(retiredRouteRedirect("/solutions/personal")).toBeNull();
    expect(retiredRouteRedirect("/solutions/business-operations")).toBe("/solutions/operations");
    expect(retiredRouteRedirect("/solutions/revenue")).toBe("/solutions/sales");
    expect(retiredRouteRedirect("/solutions/founders")).toBe("/solutions/founderops");
    expect(retiredRouteRedirect("/solutions/procurement")).toBe("/solutions/operations");
    expect(retiredRouteRedirect("/solutions/it-administration")).toBe("/solutions/ops");
    expect(retiredRouteRedirect("/solutions/personal-workspace")).toBe("/solutions/personal");
    expect(retiredRouteRedirect("/solutions/knowledge-records")).toBe("/solutions");
    expect(retiredRouteRedirect("/solutions/people-legal")).toBe("/solutions/humanresources");
    expect(retiredRouteRedirect("/solutions/executive-strategy")).toBe("/domains/executive");
    expect(retiredRouteRedirect("/solutions/revenue-operations")).toBe("/solutions/revops");
    expect(retiredRouteRedirect("/solutions/product-adoption")).toBe("/domains/product");
    expect(retiredRouteRedirect("/solutions/people-talent")).toBe("/solutions/humanresources");
    expect(retiredRouteRedirect("/solutions/legal-compliance")).toBe("/solutions/legal");
    expect(retiredRouteRedirect("/solutions/platform-administration")).toBe("/platform");
  });

  it("every non-home route carries a title, description and a single hero heading", () => {
    for (const route of PRODUCT_ROUTES) {
      if (route === "/") continue;
      const hero = routeHero(route);
      expect(hero, `${route} must have hero content`).toBeTruthy();
      if (!hero) throw new Error(`Missing hero: ${route}`);
      expect(hero.title.length).toBeGreaterThanOrEqual(5);
      expect(hero.description.length).toBeGreaterThanOrEqual(20);
      expect(hero.heading.length).toBeGreaterThanOrEqual(10);
    }
  });

  it("keeps /thank-you out of the indexable set", () => {
    expect(ROUTE_HERO["/thank-you"].noindex).toBe(true);
  });
});
