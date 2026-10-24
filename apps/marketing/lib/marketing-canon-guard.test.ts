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

  it("keeps the founder's 24 Oct header compact while preserving moved destinations", () => {
    expect(SITE_NAV.map(group => group.label)).toEqual(["Product", "Solutions", "Pricing"]);
    const productLinks = SITE_NAV.find(group => group.label === "Product")?.children?.map(link => link.href) ?? [];
    for (const href of ["/how-it-works", "/platform", "/platform/workbench", "/platform/twin"]) expect(productLinks).toContain(href);
    const footerLinks = FOOTER_GROUPS.flatMap(group => group.links.map(link => link.href));
    expect(footerLinks).toContain("/insights");
    expect(footerLinks).toContain("/contact");
    expect(footerLinks.some(href => href.includes("spineinnovtech"))).toBe(true);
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
  });

  it("keeps the founder's concise visual homepage sections", () => {
    for (const phrase of ["From context to action.", "Everything around the work.", "Choose where you work.", "Bring one workflow. See the difference."]) expect(homeSource).toContain(phrase);
  });

  it("uses the actual frontend capture gallery", () => {
    expect(homeSource).toContain("<WorkbenchHeroPreview priority");
  });
});

describe("Canon Guard: public routes after thirteen-domain entry migration", () => {
  it("keeps twenty-two public pages and separate solution compatibility aliases", () => {
    expect(PRODUCT_ROUTES).toHaveLength(22);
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
