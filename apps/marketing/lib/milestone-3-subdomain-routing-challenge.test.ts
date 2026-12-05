import { SITE_LINKS } from "./site-links";
import { SOLUTION_COMPOSITIONS } from "@spineworkspace/workbench-config";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { renderToStaticMarkup } from "react-dom/server";

// Mock next/navigation for component rendering
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

// Mock Next's build-time font loader for component rendering
vi.mock("next/font/local", () => ({
  default: () => ({ variable: "--font-marketing" }),
}));

// Mutable host header mock for dynamic generateMetadata stress testing
let mockedHost: string | null = "spineworkspace.com";
vi.mock("next/headers", () => ({
  headers: vi.fn(async () => ({
    get: (key: string) => (key.toLowerCase() === "host" ? mockedHost : null),
  })),
}));

import { middleware } from "../proxy";
import { generateMetadata } from "../app/page";
import {
  CANONICAL_LAUNCH_SOLUTIONS,
  LAUNCH_SOLUTIONS,
  launchSolutionById,
  launchSolutionByHost,
} from "./launch-solutions";
import { domainDoorContent } from "./domain-door-content";
import {
  LENS_HOST_LABELS,
  WORKSPACE_LENS_DOORS,
  getLensFromHost,
  lensSignInUrl,
  lensSignUpUrl,
} from "./workspace-lenses";
import { MARKETING_POSITIONING } from "./marketing-positioning";
import { SiteHeader, type SiteHeaderProps } from "../components/site-header";
import { ProductOverviewPage } from "../components/pages/product-overview-page";

/** Helper to construct NextRequest with specific host and path */
function createRequest(hostname: string, pathname = "/", search = "") {
  const url = `https://${hostname}${pathname}${search}`;
  return new NextRequest(url, {
    headers: { host: hostname },
  });
}

import ts from "typescript";

/** Helper to parse routes from wrangler.jsonc */
function parseRoutesFromWrangler(filePath: string): { pattern: string; custom_domain?: boolean }[] {
  const content = readFileSync(filePath, "utf-8");
  const parsed = ts.parseConfigFileTextToJson(filePath, content).config;
  return parsed.env?.prod?.routes ?? [];
}

const EXPECTED_13_CANONICAL_DOMAINS = [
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
] as const;

const EXPECTED_3_COMPATIBILITY_ALIASES = ["businessops", "ops", "personal"] as const;

const EXPECTED_5_WEB_ROUTES = [
  "app.spineworkspace.com",
  "onboarding.spineworkspace.com",
  "activation.spineworkspace.com",
  "marketplace.spineworkspace.com",
  "connector.spineworkspace.com",
] as const;

describe("Milestone 3 Empirical Stress Challenge: Subdomain Routing & Subdomain-Only Auth", () => {
  // ──────────────────────────────────────────────────────────────────────────
  // Dimension 1: Route Collision & Completeness Probe
  // ──────────────────────────────────────────────────────────────────────────
  describe("1. Cloudflare Custom Domain Routing & Collision Probe", () => {
    const marketingWranglerPath = resolve(__dirname, "../wrangler.jsonc");
    const webWranglerPath = resolve(__dirname, "../../web/wrangler.jsonc");

    const marketingRoutes = parseRoutesFromWrangler(marketingWranglerPath);
    const webRoutes = parseRoutesFromWrangler(webWranglerPath);
    const platformRoutes = parseRoutesFromWrangler(
      resolve(__dirname, "../../platform/wrangler.jsonc")
    );

    it("apps/marketing/wrangler.jsonc configures exactly 22 custom domain routes in env.prod", () => {
      expect(marketingRoutes).toHaveLength(22);
      for (const route of marketingRoutes) {
        expect(route.custom_domain, `Route ${route.pattern} must have custom_domain: true`).toBe(
          true
        );
      }
    });

    it("apps/marketing/wrangler.jsonc has zero duplicate routes", () => {
      const patterns = marketingRoutes.map((r) => r.pattern);
      const uniquePatterns = new Set(patterns);
      expect(uniquePatterns.size).toBe(22);
    });

    it("apps/marketing/wrangler.jsonc routes all seven solution composition hosts (ADR-2026-11-16-06)", () => {
      const patterns = new Set(marketingRoutes.map((r) => r.pattern));
      for (const { hostLabel } of SOLUTION_COMPOSITIONS) {
        expect(
          patterns.has(`${hostLabel}.spineworkspace.com`),
          `Missing solution composition route: ${hostLabel}.spineworkspace.com`
        ).toBe(true);
      }
    });

    it("apps/marketing/wrangler.jsonc includes apex and www.spineworkspace.com", () => {
      const patterns = new Set(marketingRoutes.map((r) => r.pattern));
      expect(patterns.has("spineworkspace.com")).toBe(true);
      expect(patterns.has("www.spineworkspace.com")).toBe(true);
    });

    it("apps/marketing/wrangler.jsonc includes all 13 canonical domain doors", () => {
      const patterns = new Set(marketingRoutes.map((r) => r.pattern));
      for (const domain of EXPECTED_13_CANONICAL_DOMAINS) {
        const expectedPattern = `${domain}.spineworkspace.com`;
        expect(
          patterns.has(expectedPattern),
          `Missing canonical domain route: ${expectedPattern}`
        ).toBe(true);
      }
    });

    it("apps/marketing/wrangler.jsonc includes all 3 compatibility lens aliases", () => {
      const patterns = new Set(marketingRoutes.map((r) => r.pattern));
      for (const alias of EXPECTED_3_COMPATIBILITY_ALIASES) {
        const expectedPattern = `${alias}.spineworkspace.com`;
        expect(
          patterns.has(expectedPattern),
          `Missing compatibility lens alias route: ${expectedPattern}`
        ).toBe(true);
      }
    });

    it("apps/web/wrangler.jsonc declares the common web routes, each a custom domain, once", () => {
      const patterns = webRoutes.map((r) => r.pattern);
      // No magic total: the script declares its hosts, and this proves each is present, unique and a custom domain.
      expect(new Set(patterns).size, "A web host may be declared only once").toBe(patterns.length);
      for (const expected of EXPECTED_5_WEB_ROUTES) {
        expect(patterns).toContain(expected);
      }
      // Held by apps/web pending transfer to its Workbench owner; the Platform does not serve domain BI itself.
      expect(patterns).toContain("business-intelligence.spineworkspace.com");
      for (const route of webRoutes) {
        expect(
          route.custom_domain,
          `Web route ${route.pattern} must have custom_domain: true`
        ).toBe(true);
      }
    });

    it("gives every frontend host exactly one owner across the three workers", () => {
      expect(platformRoutes).toEqual([
        { pattern: "platform.spineworkspace.com", custom_domain: true },
      ]);
      const patterns = [...marketingRoutes, ...webRoutes, ...platformRoutes].map(
        (route) => route.pattern
      );
      // Counted from the three configs rather than pinned: a host added to one worker must be unique across all three,
      // and a hard-coded total turns every deliberate addition into a false failure.
      const declared = marketingRoutes.length + webRoutes.length + platformRoutes.length;
      expect(patterns).toHaveLength(declared);
      expect(new Set(patterns).size, "Every frontend host must have exactly one owner").toBe(declared);
      expect(webRoutes.map((route) => route.pattern)).not.toContain("platform.spineworkspace.com");
      expect(marketingRoutes.map((route) => route.pattern)).not.toContain(
        "platform.spineworkspace.com"
      );
    });

    it("verifies that no domain door route from marketing is shadowed anywhere in apps/web/wrangler.jsonc", () => {
      const webWranglerRaw = readFileSync(webWranglerPath, "utf-8");
      for (const domain of EXPECTED_13_CANONICAL_DOMAINS) {
        expect(
          webWranglerRaw.includes(`"${domain}.spineworkspace.com"`),
          `Domain ${domain}.spineworkspace.com must not appear anywhere in apps/web/wrangler.jsonc`
        ).toBe(false);
      }
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // Dimension 2: Dynamic Subdomain Metadata Generation (generateMetadata)
  // ──────────────────────────────────────────────────────────────────────────
  describe("2. Dynamic Subdomain Metadata Generation Stress Test", () => {
    it("generates correct metadata for all 13 canonical launch domain doors", async () => {
      for (const domain of EXPECTED_13_CANONICAL_DOMAINS) {
        mockedHost = `${domain}.spineworkspace.com`;
        const meta = await generateMetadata();

        const launch = launchSolutionByHost(domain);
        expect(launch, `Launch solution for ${domain} must exist`).toBeTruthy();
        const content = domainDoorContent(launch!.id);

        expect(meta.title).toBe(content.hero.title);
        expect(meta.description).toBe(content.hero.description);
        expect(meta.alternates?.canonical).toBe(`https://${domain}.spineworkspace.com/`);
        expect(meta.openGraph?.title).toBe(content.hero.title);
        expect(meta.openGraph?.description).toBe(content.hero.description);
        expect(meta.openGraph?.url).toBe(`https://${domain}.spineworkspace.com/`);
      }
    });

    it("generates correct metadata for pure compatibility lens domains (personal, ops)", async () => {
      const cases = [
        {
          host: "personal.spineworkspace.com",
          expectedTitle: "Personal — Coming soon — SpineWorkspace",
          expectedCanonical: "https://personal.spineworkspace.com/",
        },
        {
          host: "ops.spineworkspace.com",
          expectedTitle: "Ops — Coming soon — SpineWorkspace",
          expectedCanonical: "https://ops.spineworkspace.com/",
        },
      ];

      for (const c of cases) {
        mockedHost = c.host;
        const meta = await generateMetadata();

        expect(meta.title).toBe(c.expectedTitle);
        expect(meta.description).toBeTruthy();
        expect(meta.alternates?.canonical).toBe(c.expectedCanonical);
        expect(meta.openGraph?.title).toBe(c.expectedTitle);
        expect(meta.openGraph?.url).toBe(c.expectedCanonical);
      }
    });

    it("generates operations domain door metadata for businessops.spineworkspace.com", async () => {
      mockedHost = "businessops.spineworkspace.com";
      const meta = await generateMetadata();
      const content = domainDoorContent("operations");

      expect(meta.title).toBe(content.hero.title);
      expect(meta.description).toBe(content.hero.description);
      expect(meta.alternates?.canonical).toBe("https://businessops.spineworkspace.com/");
      expect(meta.openGraph?.title).toBe(content.hero.title);
      expect(meta.openGraph?.url).toBe("https://businessops.spineworkspace.com/");
    });

    it("generates apex brand metadata for apex domain and www subdomain", async () => {
      const apexHosts = ["spineworkspace.com", "www.spineworkspace.com"];
      for (const host of apexHosts) {
        mockedHost = host;
        const meta = await generateMetadata();

        expect(meta.title).toBe("SpineWorkspace — Humans Govern. AI Helps.");
        expect(meta.description).toBe(MARKETING_POSITIONING.summary);
        expect(meta.alternates?.canonical).toBe("/");
        expect(meta.openGraph?.title).toBe(MARKETING_POSITIONING.social.title);
        expect(meta.openGraph?.description).toBe(MARKETING_POSITIONING.social.description);
        expect(meta.openGraph?.url).toBe("/");
      }
    });

    it("handles adversarial host header inputs and falls back safely to apex metadata", async () => {
      const fallbackHosts = [
        "", // empty host
        null, // missing host
        "random-domain.spineworkspace.com", // unregistered subdomain
        "evil-attacker.com", // external attacker host header
        "localhost:5001", // localhost dev
        "127.0.0.1:3000", // ip host
        "app.spineworkspace.com", // web worker host hitting marketing
        "auth.spineworkspace.com", // auth host hitting marketing
      ];

      for (const host of fallbackHosts) {
        mockedHost = host;
        const meta = await generateMetadata();

        expect(meta.title).toBe("SpineWorkspace — Humans Govern. AI Helps.");
        expect(meta.description).toBe(MARKETING_POSITIONING.summary);
        expect(meta.alternates?.canonical).toBe("/");
      }
    });

    it("handles ports in host headers gracefully for launch domain doors", async () => {
      mockedHost = "sales.spineworkspace.com:3000";
      const meta = await generateMetadata();
      const content = domainDoorContent("sales");

      expect(meta.title).toBe(content.hero.title);
      expect(meta.alternates?.canonical).toBe("https://sales.spineworkspace.com/");
    });

    it("normalizes mixed-case host headers to lowercase for launch domain doors", async () => {
      mockedHost = "ReVoPs.SpineWorkspace.COM";
      const meta = await generateMetadata();
      const content = domainDoorContent("revops");

      expect(meta.title).toBe(content.hero.title);
      expect(meta.alternates?.canonical).toBe("https://revops.spineworkspace.com/");
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // Dimension 3: Subdomain-Only Auth & Middleware Redirects
  // ──────────────────────────────────────────────────────────────────────────
  describe("3. Subdomain-Only Auth & Middleware Redirects", () => {
    it("apex /login 302-redirects to app login", async () => {
      const cases = [
        "https://spineworkspace.com/login",
        "https://www.spineworkspace.com/login",
        "https://spineworkspace.com/login/subpath",
        "https://spineworkspace.com/login?workflow=sales",
        "https://www.spineworkspace.com/login?return=/workspace",
      ];

      for (const urlStr of cases) {
        const u = new URL(urlStr);
        const req = createRequest(u.hostname, u.pathname, u.search);
        const res = await middleware(req);

        expect(res.status, `${urlStr} must 302 redirect`).toBe(302);
        const location = res.headers.get("location");
        expect(location).toBe(
          u.searchParams.get("workflow") === "sales"
            ? lensSignInUrl("sales")
            : u.searchParams.get("return") === "/workspace"
              ? "https://app.spineworkspace.com/login?next=%2Fworkspace"
              : "https://app.spineworkspace.com/login?next=%2Fworkspace%2Fmy-work"
        );
      }
    });

    it("apex /signup 302-redirects to app signup", async () => {
      const cases = [
        "https://spineworkspace.com/signup",
        "https://www.spineworkspace.com/signup",
        "https://spineworkspace.com/signup/team",
        "https://spineworkspace.com/signup?plan=growth",
      ];

      for (const urlStr of cases) {
        const u = new URL(urlStr);
        const req = createRequest(u.hostname, u.pathname, u.search);
        const res = await middleware(req);

        expect(res.status, `${urlStr} must 302 redirect`).toBe(302);
        const location = res.headers.get("location");
        expect(location).toBe("https://app.spineworkspace.com/signup?next=%2Fworkspace%2Fmy-work");
      }
    });

    it("subdomain /login 302-redirects to lensSignInUrl with entry_domain across all 13 canonical doors", async () => {
      for (const domain of EXPECTED_13_CANONICAL_DOMAINS) {
        const hostname = `${domain}.spineworkspace.com`;
        const req = createRequest(hostname, "/login");
        const res = await middleware(req);

        expect(res.status, `${hostname}/login must 302`).toBe(302);
        const location = res.headers.get("location");
        expect(location).toBe(lensSignInUrl(domain));

        // Empirically inspect location URL parameters
        const destUrl = new URL(location!);
        expect(destUrl.origin).toBe("https://app.spineworkspace.com");
        expect(destUrl.pathname).toBe("/login");
        expect(destUrl.searchParams.get("entry_domain")).toBe(domain);
        expect(destUrl.searchParams.get("next")).toMatch(/^\/workspace\//);
      }
    });

    it("subdomain /signup 302-redirects to lensSignUpUrl with entry_domain across all 13 canonical doors", async () => {
      for (const domain of EXPECTED_13_CANONICAL_DOMAINS) {
        const hostname = `${domain}.spineworkspace.com`;
        const req = createRequest(hostname, "/signup");
        const res = await middleware(req);

        expect(res.status, `${hostname}/signup must 302`).toBe(302);
        const location = res.headers.get("location");
        expect(location).toBe(lensSignUpUrl(domain));

        // Empirically inspect location URL parameters
        const destUrl = new URL(location!);
        expect(destUrl.origin).toBe("https://app.spineworkspace.com");
        expect(destUrl.pathname).toBe("/signup");
        expect(destUrl.searchParams.get("entry_domain")).toBe(domain);
        expect(destUrl.searchParams.get("next")).toMatch(/^\/workspace\//);
      }
    });

    it("subdomain /login and /signup for compatibility lens aliases redirect with entry_domain", async () => {
      for (const alias of EXPECTED_3_COMPATIBILITY_ALIASES) {
        const hostname = `${alias}.spineworkspace.com`;
        const reqLogin = createRequest(hostname, "/login");
        const resLogin = await middleware(reqLogin);
        expect(resLogin.status).toBe(302);
        expect(resLogin.headers.get("location")).toBe(lensSignInUrl(alias));

        const reqSignup = createRequest(hostname, "/signup");
        const resSignup = await middleware(reqSignup);
        expect(resSignup.status).toBe(302);
        expect(resSignup.headers.get("location")).toBe(lensSignUpUrl(alias));
      }
    });

    it("subdomain /login with nested subpaths (/login/sso) still redirects to lensSignInUrl", async () => {
      const req = createRequest("sales.spineworkspace.com", "/login/sso");
      const res = await middleware(req);
      expect(res.status).toBe(302);
      expect(res.headers.get("location")).toBe(lensSignInUrl("sales"));
    });

    it("subdomain deep /workspace/ routes 302-redirect to SPINE_WORKSPACE_APP preserving path and search", async () => {
      const req = createRequest(
        "sales.spineworkspace.com",
        "/workspace/work/sales/dashboard",
        "?filter=active&sort=desc"
      );
      const res = await middleware(req);
      expect(res.status).toBe(302);
      expect(res.headers.get("location")).toBe(
        "https://app.spineworkspace.com/workspace/work/sales/dashboard?filter=active&sort=desc&entry_domain=sales"
      );
    });

    it("subdomain unknown paths 302-redirect back to subdomain root /", async () => {
      const req = createRequest("sales.spineworkspace.com", "/features/unknown-page");
      const res = await middleware(req);
      expect(res.status).toBe(302);
      expect(res.headers.get("location")).toBe("https://sales.spineworkspace.com/");
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // Dimension 4: DOM Conformance & Standard SaaS Entry
  // ──────────────────────────────────────────────────────────────────────────
  describe("4. DOM & Navigation Conformance: Standard SaaS Entry", () => {
    it("renders apex SiteHeader with normal login and domain-preserving signup discovery", () => {
      const html = renderToStaticMarkup(
        React.createElement<SiteHeaderProps>(SiteHeader, { variant: "default" })
      );

      // Must not render .ws-bar-signin class
      expect(html).not.toContain("ws-bar-signin");

      // Verify actions container
      expect(html).toContain("Solutions");
      expect(html).toContain("Get started");
      expect(html).toContain('href="/get-started"');
      expect(html).toContain(`href="${SITE_LINKS.app}/login"`);
      expect(html).toContain("Sign in");

      // The apex navigation uses the requested Sign in label and still omits generic signup.
      const hasGenericSignIn = />\s*Sign in\s*</i.test(html);
      const hasGenericSignUp = />\s*Sign up\s*</i.test(html);
      expect(hasGenericSignIn, "Apex SiteHeader must render the requested 'Sign in' link").toBe(
        true
      );
      expect(hasGenericSignUp, "Apex SiteHeader must not render generic 'Sign up' link").toBe(
        false
      );
    });

    it("offers a waitlist and existing-user login for a coming-soon solution", () => {
      const html = renderToStaticMarkup(
        React.createElement<SiteHeaderProps>(SiteHeader, {
          variant: "lens",
          lensHostLabel: "sales",
        })
      );
      expect(html).toContain(`href="${SITE_LINKS.app}/login"`);
      expect(html).toContain('href="#waitlist"');
      expect(html).toContain("Join the waitlist");
      expect(html).not.toContain(lensSignUpUrl("sales").replace(/&/g, "&amp;"));
    });

    it("offers design-partner entry and scoped login for Account Success", () => {
      const html = renderToStaticMarkup(
        React.createElement<SiteHeaderProps>(SiteHeader, {
          variant: "lens",
          lensHostLabel: "account-success",
        })
      );
      expect(html).toContain(lensSignInUrl("account-success").replace(/&/g, "&amp;"));
      expect(html).toContain('href="#design-partner"');
      expect(html).toContain("Apply as a design partner");
    });

    it("keeps a composition host's own label in the lens sign-in link", () => {
      const html = renderToStaticMarkup(
        React.createElement<SiteHeaderProps>(SiteHeader, {
          variant: "lens",
          lensHostLabel: "account-success",
          lensAuthHostLabel: "success",
        })
      );
      expect(html).toContain(lensSignInUrl("success").replace(/&/g, "&amp;"));
      expect(html).not.toContain(lensSignInUrl("account-success").replace(/&/g, "&amp;"));
      expect(html).toContain("Apply as a design partner");
    });

    it("keeps the generic sign-in for a coming-soon door on a composition host", () => {
      const html = renderToStaticMarkup(
        React.createElement<SiteHeaderProps>(SiteHeader, {
          variant: "lens",
          lensHostLabel: "sales",
          lensAuthHostLabel: "product",
        })
      );
      expect(html).toContain(`href="${SITE_LINKS.app}/login"`);
      expect(html).toContain('href="#waitlist"');
      expect(html).not.toContain(lensSignInUrl("product").replace(/&/g, "&amp;"));
    });

    it("renders product solution discovery, signup entry and returning-user login", () => {
      const html = renderToStaticMarkup(React.createElement(ProductOverviewPage));

      expect(html).toContain('href="/solutions"');
      expect(html).toContain("All solutions");
      expect(html).toContain('href="/get-started"');
      expect(html).toContain("Get started");

      // Must not contain links to /login or /signup
      expect(html).not.toContain('href="/login"');
      expect(html).not.toContain('href="/signup"');
      expect(html).toContain(`href="${SITE_LINKS.app}/login"`);
      expect(html).not.toContain("https://app.spineworkspace.com/signup");
    });
  });
});
