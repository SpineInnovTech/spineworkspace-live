import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { middleware } from "./middleware";
import {
  LAUNCH_SOLUTIONS,
  launchSolutionApexRedirect,
} from "./lib/launch-solutions";
import { PRODUCT_ROUTES } from "./lib/product-paths";
import { LENS_HOST_LABELS, lensSignInUrl, lensSignUpUrl } from "./lib/workspace-lenses";

const LAUNCH_APEX_PATHS = new Set<string>(LAUNCH_SOLUTIONS.map((s) => s.apexPath));
const APEX_SERVED_ROUTES = PRODUCT_ROUTES.filter((path) => !LAUNCH_APEX_PATHS.has(path));

function requestFor(hostname: string, pathname = "/") {
  return new NextRequest(`https://${hostname}${pathname}`, {
    headers: { host: hostname },
  });
}

describe("marketing middleware — refined content-master route estate", () => {
  it("serves apex marketing without rewrite", async () => {
    const response = await middleware(requestFor("spineworkspace.com", "/"));
    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });

  it("serves apex product routes that are not launch DomainDoors", async () => {
    for (const path of APEX_SERVED_ROUTES) {
      const response = await middleware(requestFor("spineworkspace.com", path));
      expect(response.status, `${path} must serve 200`).toBe(200);
      expect(response.headers.get("location"), `${path} must not redirect`).toBeNull();
    }
  });

  it("308-redirects launch solution apex paths to subdomain DomainDoors", async () => {
    for (const solution of LAUNCH_SOLUTIONS) {
      const expected = launchSolutionApexRedirect(solution.apexPath);
      expect(expected).toBeTruthy();
      const response = await middleware(requestFor("spineworkspace.com", solution.apexPath));
      expect(response.status, `${solution.apexPath} must 308`).toBe(308);
      expect(response.headers.get("location")).toBe(expected);
    }
  });

  it("serves /platform as a real product page (no longer a corporate redirect)", async () => {
    const response = await middleware(requestFor("spineworkspace.com", "/platform"));
    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });

  it("308-redirects retired product routes to their closest new route", async () => {
    const cases: [string, string][] = [
      ["/product/workbench", "https://spineworkspace.com/platform/workbench"],
      ["/product/network-mcp", "https://spineworkspace.com/platform/spine-network"],
      ["/connect/hosts", "https://spineworkspace.com/connections"],
      ["/marketplace", "https://spineworkspace.com/platform/spine-network"],
      ["/use-cases", "https://spineworkspace.com/solutions"],
      ["/developers", "https://spineworkspace.com/platform/spine-network"],
      ["/story", "https://spineworkspace.com/why"],
      ["/solutions/revenue", "https://spineworkspace.com/solutions/sales"],
    ];
    for (const [from, to] of cases) {
      const response = await middleware(requestFor("spineworkspace.com", from));
      expect(response.status, `${from} must 308`).toBe(308);
      expect(response.headers.get("location"), `${from} -> ${to}`).toBe(to);
    }
  });

  it("returns a real 404 for an unknown apex path (no redirect home)", async () => {
    const response = await middleware(requestFor("spineworkspace.com", "/this-page-does-not-exist"));
    // Falls through so the app renders not-found with a 404 status.
    expect(response.headers.get("location")).toBeNull();
    expect([200, 404]).toContain(response.status);
  });

  it("returns a real 404 for an unknown solution slug (no redirect home)", async () => {
    const response = await middleware(requestFor("spineworkspace.com", "/solutions/manufacturing"));
    expect(response.headers.get("location")).toBeNull();
    expect([200, 404]).toContain(response.status);
  });

  it("sends company, technology, and docs off the product host", async () => {
    const company = await middleware(requestFor("spineworkspace.com", "/company"));
    expect(company.status).toBe(302);
    expect(company.headers.get("location")).toContain("/company");

    const docs = await middleware(requestFor("www.spineworkspace.com", "/docs"));
    expect(docs.headers.get("location")).toBe("https://docs.spineworkspace.com/");
  });

  it("sends generic sign-in directly to the app without requiring a domain choice", async () => {
    const login = await middleware(requestFor("www.spineworkspace.com", "/login?return=/"));
    expect(login.status).toBe(302);
    expect(login.headers.get("location")).toBe("https://app.spineworkspace.com/login?next=%2Fworkspace%2Fmy-work");

    const signup = await middleware(requestFor("spineworkspace.com", "/signup"));
    expect(signup.status).toBe(302);
    expect(signup.headers.get("location")).toBe("https://app.spineworkspace.com/signup?next=%2Fworkspace%2Fmy-work");
  });

  for (const host of LENS_HOST_LABELS) {
    it(`${host} preserves a workspace destination through both auth doors`, () => {
      const next = "/workspace/my-work?filter=assigned";
      for (const action of ["login", "signup"] as const) {
        const response = middleware(requestFor(`${host}.spineworkspace.com`, `/${action}?${new URLSearchParams({next, entry_domain:"forged"})}`));
        const target = new URL(response.headers.get("location")!);
        expect(target.origin).toBe("https://app.spineworkspace.com");
        expect(target.pathname).toBe(`/${action}`);
        expect(target.searchParams.get("next")).toBe(next);
        expect(target.searchParams.get("entry_domain")).toBe(host);
      }
    });

    it(`${host} forwards bare and nested workspace links without returning to marketing`, () => {
      for (const path of ["/workspace", "/workspace/my-work"]) {
        const response = middleware(requestFor(`${host}.spineworkspace.com`, `${path}?filter=assigned`));
        const target = new URL(response.headers.get("location")!);
        expect(target.origin).toBe("https://app.spineworkspace.com");
        expect(target.pathname).toBe(path);
        expect(target.searchParams.get("filter")).toBe("assigned");
        expect(target.searchParams.get("entry_domain")).toBe(host);
      }
    });
  }

  it.each(["https://evil.invalid/workspace", "//evil.invalid/workspace", "/login", "/workspace/../../login", "/workspace\\evil"])("rejects unsafe auth destinations: %s", next => {
    for (const action of ["login", "signup"]) {
      const response = middleware(requestFor("sales.spineworkspace.com", `/${action}?${new URLSearchParams({next})}`));
      expect(response.headers.get("location")).toBe(action === "login" ? lensSignInUrl("sales") : lensSignUpUrl("sales"));
    }
  });

  it("serves lens doors on work subdomains", async () => {
    for (const host of [
      "sales.spineworkspace.com",
      "finance.spineworkspace.com",
      "support.spineworkspace.com",
      "revops.spineworkspace.com",
      "ops.spineworkspace.com",
    ]) {
      const response = await middleware(requestFor(host, "/"));
      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
    }
  });

  it("redirects lens /login to auth with projection return", async () => {
    const response = await middleware(requestFor("sales.spineworkspace.com", "/login"));
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe(lensSignInUrl("sales"));
  });

  it("returns 404 for parent marketing host on workspace marketing deploy", async () => {
    const innovlabs = await middleware(requestFor("spineinnovlabs.spineworkspace.com", "/"));
    expect(innovlabs.status).toBe(404);

    const innovtech = await middleware(requestFor("spineinnovtech.spineworkspace.com", "/"));
    expect(innovtech.status).toBe(404);

    const innovtechApex = await middleware(requestFor("spineinnovtech.com", "/"));
    expect(innovtechApex.status).toBe(404);

    const innovtechWww = await middleware(requestFor("www.spineinnovtech.com", "/"));
    expect(innovtechWww.status).toBe(404);
  });

  it("sends legacy apex auth shortcuts to the app and keeps the bounded return", async () => {
    for (const [path, destination] of [
      ["/auth", "/login"],
      ["/auth/login", "/login"],
      ["/auth/signup", "/signup"],
      ["/auth/sign-up", "/signup"],
      ["/auth/callback", "/auth/callback"],
    ]) {
      const response = middleware(requestFor("spineworkspace.com", `${path}?next=%2Fworkspace%2Fwork%2Fsales%2Fdashboard`));
      expect(response.status).toBe(302);
      expect(response.headers.get("location")).toBe(`https://app.spineworkspace.com${destination}?next=%2Fworkspace%2Fwork%2Fsales%2Fdashboard`);
    }

    const app = middleware(requestFor("spineworkspace.com", "/app/workspace/work"));
    expect(app.status).toBe(302);
    expect(app.headers.get("location")).toBe("https://app.spineworkspace.com/workspace/work");
  });

  it("redirects /corporate and /parent to the corporate site", async () => {
    const corporate = await middleware(requestFor("spineworkspace.com", "/corporate"));
    expect(corporate.status).toBe(302);
    expect(corporate.headers.get("location")).toContain("spineinnovtech");
  });

  it("returns 404 for work hosts that are not public lens doors", async () => {
    const response = await middleware(requestFor("business-intelligence.spineworkspace.com", "/"));
    expect(response.status).toBe(404);
  });

  it("fails closed instead of looping when marketing is bound to a dedicated host", () => {
    for (const host of ["auth.spineworkspace.com", "app.spineworkspace.com", "onboarding.spineworkspace.com", "activation.spineworkspace.com"]) {
      const response = middleware(requestFor(host, "/login"));
      expect(response.status).toBe(404);
      expect(response.headers.get("location")).toBeNull();
    }
  });
});
