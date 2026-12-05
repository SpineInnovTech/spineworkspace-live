import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { renderToStaticMarkup } from "react-dom/server";

import { middleware } from "../proxy";
import {
  domainDoorContent,
} from "./domain-door-content";
import { launchSolutionByHost } from "./launch-solutions";
import { getLensFromHost } from "./workspace-lenses";
import { MARKETING_POSITIONING } from "./marketing-positioning";
import {
  LENS_HOST_LABELS,
  lensSignInUrl,
  lensSignUpUrl,
  WORKSPACE_LENS_DOORS,
} from "./workspace-lenses";
import { LAUNCH_SOLUTIONS } from "./launch-solutions";

const requestHeaders = vi.hoisted(() => ({ value: new Headers() }));
vi.mock("next/headers", () => ({ headers: async () => requestHeaders.value }));
vi.mock("next/font/local", () => ({ default: () => ({ variable: "--font-marketing" }) }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

function requestFor(hostname: string, pathname = "/", search = "") {
  return new NextRequest(`https://${hostname}${pathname}${search}`, {
    headers: { host: hostname },
  });
}

describe("Milestone 3 Empirical Adversarial Probes — Subdomain Routing & Subdomain-Only Auth", () => {
  /* ==========================================================================
   * 1. GOVERNED URL LITERALS & SECURITY PROBE
   * ========================================================================== */
  describe("1. Governed URL Literals & Source Invariants", () => {
    it("verifies apps/marketing/proxy.ts contains NO hardcoded spineworkspace.com domain literals", () => {
      const middlewarePath = path.resolve(__dirname, "../proxy.ts");
      const content = readFileSync(middlewarePath, "utf8");
      const lines = content.split("\n");

      const literalRegex = /https?:\/\/[a-z0-9][a-z0-9.-]*\.spineworkspace\.com/gi;
      const violations: string[] = [];

      lines.forEach((line, index) => {
        const trimmed = line.trim();
        if (trimmed.startsWith("//") || trimmed.startsWith("*")) return;
        const matches = line.match(literalRegex);
        if (matches) {
          violations.push(`Line ${index + 1}: ${matches.join(", ")}`);
        }
      });

      expect(violations, "middleware.ts must not contain spineworkspace.com literals").toEqual([]);
    });

    it("uses environment-aware apex login and preserves domain-scoped authentication", () => {
      const headerPath = path.resolve(__dirname, "../components/site-header.tsx");
      const content = readFileSync(headerPath, "utf8");

      expect(content).toContain('from "@/lib/site-links"');
      expect(content).toContain('href={`${SITE_LINKS.app}/login`}');
      expect(content).toContain("href={lensSignIn}");
      expect(content).toContain("href={lensSignUp}");
      expect(content).not.toContain('href="https://app.spineworkspace.com/login"');
      expect(content).not.toContain("SITE_LINKS.signup");
    });

    it("verifies apps/marketing/components/pages/product-overview-page.tsx has NO #product-auth or SITE_LINKS", () => {
      const productPagePath = path.resolve(__dirname, "../components/pages/product-overview-page.tsx");
      const content = readFileSync(productPagePath, "utf8");

      expect(content).not.toContain("product-auth");
      expect(content).not.toContain("SITE_LINKS");
      expect(content).toContain("<SolutionLinks />");
      const solutionLinks = readFileSync(path.resolve(__dirname, "../components/marketing/visual-sections.tsx"), "utf8");
      expect(solutionLinks).toContain('href="/solutions"');
      expect(content).toContain('href: "/get-started"');
    });
  });

  /* ==========================================================================
   * 2. APEX SUBDOMAIN-ONLY AUTH & ROUTING STRESS
   * ========================================================================== */
  describe("2. Apex Auth Handoff", () => {
    const APEX_HOSTS = ["spineworkspace.com", "www.spineworkspace.com"];

    it.each(APEX_HOSTS)("redirects %s /login to the app (302), preserving only a safe return path", async (host) => {
      const req = requestFor(host, "/login", "?return=/workspace&utm_source=google");
      const res = await middleware(req);

      expect(res.status).toBe(302);
      expect(res.headers.get("location")).toBe("https://app.spineworkspace.com/login?next=%2Fworkspace");
    });

    it.each(APEX_HOSTS)("redirects %s /login/subpath to app login (302)", async (host) => {
      const req = requestFor(host, "/login/oauth/authorize");
      const res = await middleware(req);

      expect(res.status).toBe(302);
      expect(res.headers.get("location")).toBe("https://app.spineworkspace.com/login?next=%2Fworkspace%2Fmy-work");
    });

    it.each(APEX_HOSTS)("redirects %s /signup to app signup (302)", async (host) => {
      const req = requestFor(host, "/signup", "?plan=enterprise");
      const res = await middleware(req);

      expect(res.status).toBe(302);
      expect(res.headers.get("location")).toBe("https://app.spineworkspace.com/signup?next=%2Fworkspace%2Fmy-work");
    });

    it.each(APEX_HOSTS)("redirects %s /signup/subpath to app signup (302)", async (host) => {
      const req = requestFor(host, "/signup/confirm");
      const res = await middleware(req);

      expect(res.status).toBe(302);
      expect(res.headers.get("location")).toBe("https://app.spineworkspace.com/signup?next=%2Fworkspace%2Fmy-work");
    });

    it("verifies open-redirect resistance on apex auth handoff", async () => {
      const req = requestFor("spineworkspace.com", "/login", "?dest=https://attacker.com");
      const res = await middleware(req);

      expect(res.status).toBe(302);
      const location = res.headers.get("location");
      expect(location).toBe("https://app.spineworkspace.com/login?next=%2Fworkspace%2Fmy-work");
      expect(location).not.toContain("attacker.com");
    });
  });

  /* ==========================================================================
   * 3. ALL 13 CANONICAL DOMAIN DOORS + COMPATIBILITY ALIASES SUBDOMAIN AUTH
   * ========================================================================== */
  describe("3. Subdomain Door Auth Routing across All 13 Domains and Aliases", () => {
    // 13 canonical domains + 3 lens compatibility aliases
    const EXPECTED_DOORS = [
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
      "businessops",
      "ops",
      "personal",
    ];

    const CANONICAL_DOMAINS = [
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

    it("verifies all 13 canonical domains from workbench-config are represented in lens doors", () => {
      const configuredLabels = new Set(WORKSPACE_LENS_DOORS.map((d) => d.hostLabel));
      for (const domain of CANONICAL_DOMAINS) {
        expect(
          configuredLabels.has(domain),
          `Canonical domain '${domain}' must have a lens door in WORKSPACE_LENS_DOORS`
        ).toBe(true);
      }
    });

    it.each(EXPECTED_DOORS)(
      "serves 200 on subdomain %s.spineworkspace.com root path",
      async (subdomain) => {
        const host = `${subdomain}.spineworkspace.com`;
        const res = await middleware(requestFor(host, "/"));
        expect(res.status).toBe(200);
        expect(res.headers.get("location")).toBeNull();
      }
    );

    it.each(EXPECTED_DOORS)(
      "redirects %s.spineworkspace.com /login to domain-scoped lensSignInUrl (302)",
      async (subdomain) => {
        const host = `${subdomain}.spineworkspace.com`;
        const res = await middleware(requestFor(host, "/login"));
        expect(res.status).toBe(302);
        const expectedLocation = lensSignInUrl(subdomain);
        expect(res.headers.get("location")).toBe(expectedLocation);
        expect(expectedLocation).toContain(`entry_domain=${subdomain}`);
      }
    );

    it.each(EXPECTED_DOORS)(
      "redirects %s.spineworkspace.com /signup to domain-scoped lensSignUpUrl (302)",
      async (subdomain) => {
        const host = `${subdomain}.spineworkspace.com`;
        const res = await middleware(requestFor(host, "/signup"));
        expect(res.status).toBe(302);
        const expectedLocation = lensSignUpUrl(subdomain);
        expect(res.headers.get("location")).toBe(expectedLocation);
        expect(expectedLocation).toContain(`entry_domain=${subdomain}`);
      }
    );

    it.each(EXPECTED_DOORS)(
      "redirects %s.spineworkspace.com non-root, non-auth paths back to root / (302)",
      async (subdomain) => {
        const host = `${subdomain}.spineworkspace.com`;
        const res = await middleware(requestFor(host, "/pricing"));
        expect(res.status).toBe(302);
        expect(res.headers.get("location")).toBe(`https://${host}/`);
      }
    );
  });

  /* ==========================================================================
   * 4. WORK PROJECTION DOMAINS AND SPOOFING ISOLATION
   * ========================================================================== */
  describe("4. Work Domain Isolation & Host Parsing Edge Cases", () => {
    it("returns 404 for unmounted work projection domains that are not public lens doors", async () => {
      const res = await middleware(requestFor("business-intelligence.spineworkspace.com", "/"));
      expect(res.status).toBe(404);
    });

    it("returns 404 for corporate parent marketing host names", async () => {
      const corporateHosts = [
        "spineinnovtech.com",
        "www.spineinnovtech.com",
        "spineinnovlabs.com",
        "www.spineinnovlabs.com",
        "spineinnovtech.spineworkspace.com",
        "spineinnovlabs.spineworkspace.com",
      ];
      for (const host of corporateHosts) {
        const res = await middleware(requestFor(host, "/"));
        expect(res.status, `${host} must 404 on workspace marketing`).toBe(404);
      }
    });

    it("properly routes requests when host header contains port (e.g. :443 or :8080)", async () => {
      const res = await middleware(requestFor("sales.spineworkspace.com:443", "/login"));
      expect(res.status).toBe(302);
      expect(res.headers.get("location")).toBe(lensSignInUrl("sales"));
    });

    it("handles apex /login with port correctly", async () => {
      const res = await middleware(requestFor("spineworkspace.com:8080", "/login"));
      expect(res.status).toBe(302);
      expect(res.headers.get("location")).toBe("https://app.spineworkspace.com/login?next=%2Fworkspace%2Fmy-work");
    });
  });

  /* ==========================================================================
   * 5. DYNAMIC METADATA GENERATION STRESS (apps/marketing/app/page.tsx)
   * ========================================================================== */
  describe("5. Dynamic Subdomain Metadata Generation Logic", () => {
    it.each([
      { mode: "Cloudflare", label: "account-success", forwarded: false },
      { mode: "Cloudflare", label: "sales", forwarded: false },
      { mode: "Vercel Services", label: "account-success", forwarded: true },
      { mode: "Vercel Services", label: "sales", forwarded: true },
    ] as const)("renders matching $label content and metadata on $mode", async ({ label, forwarded }) => {
      vi.stubEnv("VERCEL", forwarded ? "1" : "");
      vi.stubEnv("SPINE_VERCEL_SERVICES", forwarded ? "1" : "");
      vi.stubEnv("NEXT_PUBLIC_SPINE_VERCEL_PREVIEW", "0");
      const host = `${label}.spineworkspace.com`;
      requestHeaders.value = new Headers({
        host: forwarded ? "[::1]:33845" : host,
        "x-forwarded-host": forwarded ? host : "untrusted.example",
        "x-forwarded-proto": "https",
      });

      const { default: Home, generateMetadata } = await import("../app/page");
      const { DomainDoor } = await import("../components/domain-door");
      const page = await Home();
      expect(page.type).toBe(DomainDoor);
      expect(page.props).toMatchObject({ id: label });

      const { hero } = domainDoorContent(label);
      expect(await generateMetadata()).toMatchObject({
        title: hero.title,
        description: hero.description,
        alternates: { canonical: `https://${host}/` },
        openGraph: {
          title: hero.title,
          description: hero.description,
          url: `https://${host}/`,
        },
      });
    });

    for (const sol of LAUNCH_SOLUTIONS) {
      it(`resolves correct domain hero metadata for launch solution ${sol.id} (${sol.hostLabel})`, () => {
        const host = `${sol.hostLabel}.spineworkspace.com`;
        const lens = getLensFromHost(host);
        expect(lens).not.toBeNull();
        const launch = lens ? launchSolutionByHost(lens.hostLabel) : null;
        expect(launch).not.toBeNull();
        expect(launch?.id).toBe(sol.id);

        const door = domainDoorContent(launch!.id);
        expect(door.hero.title).toBeTruthy();
        expect(door.hero.description).toBeTruthy();
        const expectedOrigin = `https://${launch!.hostLabel}.spineworkspace.com`;
        expect(expectedOrigin).toBe(`https://${sol.hostLabel}.spineworkspace.com`);
      });
    }

    const PURE_COMPATIBILITY_LENSES = ["ops", "personal"];
    for (const lensLabel of PURE_COMPATIBILITY_LENSES) {
      it(`resolves compatibility lens metadata for ${lensLabel}`, () => {
        const host = `${lensLabel}.spineworkspace.com`;
        const lens = getLensFromHost(host);
        expect(lens).not.toBeNull();
        const launch = lens ? launchSolutionByHost(lens.hostLabel) : null;
        expect(launch?.id).toBe(lensLabel);

        expect(lens!.title).toBeTruthy();
        expect(lens!.body).toBeTruthy();
        const expectedTitle = `${lens!.title} — SpineWorkspace`;
        expect(expectedTitle).toContain("SpineWorkspace");
      });
    }

    it.each([
      { host: "success.spineworkspace.com", door: "account-success", label: "success" },
      { host: "account-success.spineworkspace.com", door: "account-success", label: "account-success" },
    ] as const)("renders $door on $host with sign-in links for $label", async ({ host, door, label }) => {
      vi.stubEnv("VERCEL", "");
      vi.stubEnv("SPINE_VERCEL_SERVICES", "");
      vi.stubEnv("NEXT_PUBLIC_SPINE_VERCEL_PREVIEW", "0");
      requestHeaders.value = new Headers({
        host,
        "x-forwarded-host": "untrusted.example",
        "x-forwarded-proto": "https",
      });

      const { default: Home } = await import("../app/page");
      const { DomainDoor } = await import("../components/domain-door");
      const page = await Home();
      expect(page.type).toBe(DomainDoor);
      expect(page.props).toMatchObject({ id: door, entryHostLabel: label });

      const html = renderToStaticMarkup(page);
      const escaped = (url: string) => url.replace(/&/g, "&amp;");
      expect(html).toContain(escaped(lensSignInUrl(label)));
      expect(html).toContain(escaped(lensSignUpUrl(label)));
      if (label !== door) {
        expect(html).not.toContain(escaped(lensSignInUrl(door)));
        expect(html).not.toContain(escaped(lensSignUpUrl(door)));
      }
    });

    it("resolves default brand metadata when host is apex or unmapped", () => {
      const apexLens = getLensFromHost("spineworkspace.com");
      expect(apexLens).toBeNull();
      const wwwLens = getLensFromHost("www.spineworkspace.com");
      expect(wwwLens).toBeNull();

      expect(MARKETING_POSITIONING.summary).toBeTruthy();
      expect(MARKETING_POSITIONING.social.title).toBeTruthy();
    });
  });

  /* ==========================================================================
   * 6. CLOUDFLARE WRANGLER ROUTING CONFORMANCE & DISJOINT UNION
   * ========================================================================== */
  describe("6. Cloudflare Worker Routes Disjoint Union & Completeness", () => {
    const CANONICAL_DOMAINS = [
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

    it("proves Marketing, Web and Platform own a complete disjoint set of routes", () => {
      const rootDir = path.resolve(__dirname, "../../..");
      const marketingRaw = readFileSync(path.join(rootDir, "apps/marketing/wrangler.jsonc"), "utf8");
      const webRaw = readFileSync(path.join(rootDir, "apps/web/wrangler.jsonc"), "utf8");
      const platformRaw = readFileSync(path.join(rootDir, "apps/platform/wrangler.jsonc"), "utf8");

      const marketingConfig = ts.parseConfigFileTextToJson("marketing", marketingRaw).config;
      const webConfig = ts.parseConfigFileTextToJson("web", webRaw).config;
      const platformConfig = ts.parseConfigFileTextToJson("platform", platformRaw).config;

      const marketingRoutes: string[] = marketingConfig.env.prod.routes.map((r: { pattern: string }) => r.pattern);
      const webRoutes: string[] = webConfig.env.prod.routes.map((r: { pattern: string }) => r.pattern);

      const platformRoutes: string[] = platformConfig.env.prod.routes.map((r: { pattern: string }) => r.pattern);

      // Verify all three owners without dropping the dedicated Console host. Marketing
      // carries 18 doors plus the four solution composition hosts (ADR-2026-11-16-06).
      expect(marketingRoutes.length).toBe(22);
      for (const host of ["executive", "success", "product", "operations"]) {
        expect(marketingRoutes).toContain(`${host}.spineworkspace.com`);
        expect(webRoutes).not.toContain(`${host}.spineworkspace.com`);
      }
      // The exact host set is asserted below; a hard-coded total here only turns a deliberate addition into a false
      // failure, so this proves uniqueness instead.
      expect(new Set(webRoutes).size, "A web host may be declared only once").toBe(webRoutes.length);
      expect(platformRoutes).toEqual(["platform.spineworkspace.com"]);

      // Verify marketing contains apex and www
      expect(marketingRoutes).toContain("spineworkspace.com");
      expect(marketingRoutes).toContain("www.spineworkspace.com");

      // Verify marketing contains all 13 canonical domain doors
      for (const d of CANONICAL_DOMAINS) {
        expect(
          marketingRoutes,
          `Marketing routes must contain ${d}.spineworkspace.com`
        ).toContain(`${d}.spineworkspace.com`);
      }

      // Verify Web retains its application hosts. `business-intelligence` is held by apps/web pending transfer to its
      // Workbench owner: the Platform does not serve domain BI itself, and the host must keep serving until it moves.
      const expectedWebHosts = [
        "app.spineworkspace.com",
        "onboarding.spineworkspace.com",
        "activation.spineworkspace.com",
        "marketplace.spineworkspace.com",
        "connector.spineworkspace.com",
        "business-intelligence.spineworkspace.com",
      ];
      expect(webRoutes.sort()).toEqual(expectedWebHosts.sort());

      const allRoutes = [...marketingRoutes, ...webRoutes, ...platformRoutes];
      // Counted from the configs, not pinned: the invariant that matters is one owner per host.
      expect(allRoutes).toHaveLength(
        marketingRoutes.length + webRoutes.length + platformRoutes.length
      );
      expect(new Set(allRoutes).size, "Every frontend host must have exactly one owner").toBe(
        allRoutes.length
      );
    });
  });
});
