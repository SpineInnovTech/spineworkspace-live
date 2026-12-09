import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { allCustomerRoutes, CUSTOMER_NAV_GROUPS } from "./navigation-catalog";
import {
  legacyPlatformRedirects,
  platformSectionRedirects,
  retiredConsoleRedirects,
} from "./legacy-platform-redirects";
import { platformRouteManifest } from "./platform-route-manifest";
import { PLATFORM_SECTIONS, resolvePlatformSection } from "./platform-sections";
import nextConfig from "../next.config.mjs";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../app");

function pagePatterns(dir: string, segments: string[] = []): string[] {
  const patterns: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      const isGroup = name.startsWith("(") && name.endsWith(")");
      if (name === "api") continue;
      patterns.push(...pagePatterns(full, isGroup ? segments : [...segments, name]));
    } else if (name === "page.tsx") {
      patterns.push(`/${segments.join("/")}`);
    }
  }
  return patterns;
}

function toMatcher(pattern: string): RegExp {
  let source = "";
  for (const segment of pattern.split("/").slice(1)) {
    if (/^\[\[\.\.\..+\]\]$/.test(segment)) source += "(?:/[^/]+)*";
    else if (/^\[\.\.\..+\]$/.test(segment)) source += "(?:/[^/]+)+";
    else if (/^\[.+\]$/.test(segment)) source += "/[^/]+";
    else source += `/${segment.replace(/[.*+?^${}()|\\]/g, "\\$&")}`;
  }
  return new RegExp(`^${source === "/" ? "/" : source}$`);
}

describe("platform route manifest", () => {
  const manifest = platformRouteManifest();
  const patterns = pagePatterns(appDir);
  const pageEntries = manifest.filter((entry) => entry.kind === "page");

  it("covers every page file in app/ with at least one concrete URL", () => {
    const uncovered = patterns.filter(
      (pattern) => !manifest.some((entry) => toMatcher(pattern).test(entry.path))
    );
    expect(uncovered).toEqual([]);
  });

  it("lists no URL that neither a page file nor a next.config redirect serves", () => {
    const configRedirects = new Set(legacyPlatformRedirects().map(([source]) => source));
    const orphans = manifest.filter((entry) => {
      // Query/hash destinations (e.g. /integrate?view=connections) render the pathname page.
      const pathOnly = entry.path.split(/[?#]/)[0] || "/";
      return (
        !configRedirects.has(entry.path) &&
        !configRedirects.has(pathOnly) &&
        !patterns.some((pattern) => toMatcher(pattern).test(pathOnly))
      );
    });
    expect(orphans.map((entry) => entry.path)).toEqual([]);
  });

  it("keeps no page file behind a next.config redirect, where it could never render", () => {
    const shadowed = legacyPlatformRedirects()
      .map(([source]) => source)
      .filter((source) => patterns.some((pattern) => !pattern.includes("[") && pattern === source));
    expect(shadowed).toEqual([]);
  });

  it("never lists the same URL twice", () => {
    const paths = manifest.map((entry) => entry.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("sends every redirect to a URL that renders a page", () => {
    const pagePaths = new Set(pageEntries.map((entry) => entry.path));
    for (const entry of manifest.filter((item) => item.kind === "redirect")) {
      const target = (entry.redirectsTo ?? "").split(/[?#]/)[0];
      expect(pagePaths.has(target), `${entry.path} -> ${entry.redirectsTo}`).toBe(true);
    }
  });

  it("sends /connections to Integration Manager connections view", () => {
    const entry = manifest.find((item) => item.path === "/connections");
    expect(entry).toMatchObject({
      kind: "redirect",
      redirectsTo: "/integrate?view=connections",
    });
  });
});

describe("navigation catalog", () => {
  const manifest = platformRouteManifest();
  const byPath = new Map(manifest.map((entry) => [entry.path, entry]));

  it("points every destination at a URL that renders a page, never a redirect or unknown slug", () => {
    for (const route of allCustomerRoutes()) {
      const entry = byPath.get(route);
      expect(entry, `${route} is not in the route manifest`).toBeDefined();
      expect(entry?.kind, `${route} is a redirect, link to ${entry?.redirectsTo} instead`).toBe(
        "page"
      );
    }
  });

  it("does not link the same route twice", () => {
    const routes = allCustomerRoutes();
    expect(new Set(routes).size).toBe(routes.length);
  });

  it("sends legacy board urls to the catalog owner", () => {
    const byPath = new Map(manifest.map((entry) => [entry.path, entry]));
    expect(byPath.get("/hosts")).toMatchObject({
      kind: "redirect",
      redirectsTo: "/integrate/hosts",
    });
    expect(byPath.get("/onboarding")).toMatchObject({ kind: "redirect", redirectsTo: "/" });
    expect(byPath.get("/members")).toMatchObject({
      kind: "redirect",
      redirectsTo: "/admin/members",
    });
    expect(byPath.get("/runs")).toMatchObject({ kind: "redirect", redirectsTo: "/pipelines/runs" });
    expect(byPath.get("/extensions")).toMatchObject({
      kind: "redirect",
      redirectsTo: "/integrate/marketplace",
    });
    expect(byPath.get("/context/mappings")).toMatchObject({
      kind: "redirect",
      redirectsTo: "/configure/mappings",
    });
    expect(byPath.get("/context/sources")).toMatchObject({
      kind: "redirect",
      redirectsTo: "/context",
    });
    expect(byPath.get("/marketplace")).toMatchObject({
      kind: "redirect",
      redirectsTo: "/integrate/marketplace",
    });
    expect(byPath.get("/governance")).toMatchObject({
      kind: "redirect",
      redirectsTo: "/govern/approvals",
    });
    // Architecture and estate moved to the Monitor section of apps/admin (ADR-2026-11-26-05).
    expect(byPath.has("/architecture")).toBe(false);
    expect(byPath.has("/estate")).toBe(false);
  });

  it("sends retired platform urls to the catalog owner, and keeps MCP Pool off the connector catalog", async () => {
    const byPath = new Map(manifest.map((entry) => [entry.path, entry]));
    expect(byPath.get("/platform")).toMatchObject({ kind: "redirect", redirectsTo: "/" });
    for (const [source, destination] of Object.entries(retiredConsoleRedirects)) {
      expect(byPath.get(source), source).toMatchObject({
        kind: "redirect",
        redirectsTo: destination,
      });
    }
    expect(retiredConsoleRedirects).toEqual({
      "/overview": "/",
      "/audit": "/govern/audit",
      "/billing": "/admin/billing",
      "/organization": "/admin/organizations",
      "/workspaces": "/admin/organizations",
      "/knowledge": "/context/knowledge",
      "/developer": "/developers",
      "/context/quality": "/context",
      "/screens": "/",
    });
    expect(byPath.get("/platform/api-keys")).toMatchObject({
      kind: "redirect",
      redirectsTo: "/developers/keys",
    });
    for (const [section, destination] of Object.entries(platformSectionRedirects)) {
      expect(byPath.get(`/platform/${section}`), section).toMatchObject({
        kind: "redirect",
        redirectsTo: destination,
      });
      expect(destination).not.toBe("/extensions");
    }
    expect(byPath.get("/platform/configuration-fabric")?.kind).toBe("page");
    expect(Object.keys(platformSectionRedirects).sort()).toEqual([...PLATFORM_SECTIONS].sort());
    if (!nextConfig.redirects) throw new Error("next config has no redirects");
    const fromNext = await nextConfig.redirects();
    expect(fromNext).toEqual(
      legacyPlatformRedirects().map(([source, destination]) => ({
        source,
        destination,
        permanent: false,
      }))
    );
  });

  it("keeps provider connection ownership in Integration Manager", () => {
    const destinations = CUSTOMER_NAV_GROUPS.flatMap((group) => group.destinations);
    const mcp = destinations.find((destination) => destination.id === "mcp-pool");
    const manager = destinations.find((destination) => destination.id === "integration-manager");
    const connections = destinations.find((destination) => destination.id === "connections");
    expect(mcp?.description).toContain("Provider connections stay in Integration Manager");
    expect(mcp?.description?.toLowerCase()).not.toContain("connect github");
    expect(manager?.description).toContain("ConnectionBindings");
    expect(connections).toMatchObject({
      label: "My Connections",
      route: "/integrate?view=connections",
      module: "integration-manager",
      binding: "bound",
    });
    expect(connections?.route).not.toContain("view=mine");
    expect(connections?.route).not.toContain("marketplace");
  });

  it("only treats a /platform/<slug> destination as a page when the slug is a known section", () => {
    for (const route of allCustomerRoutes()) {
      const slug = route.match(/^\/platform\/([^/]+)$/)?.[1];
      const dedicated = ["integration-manager", "api-keys", "configuration-fabric"];
      if (slug && !dedicated.includes(slug)) {
        expect(resolvePlatformSection(slug), `${route} resolves to no section`).not.toBeNull();
      }
    }
  });
});
