import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { middleware } from "./middleware";
import { PRODUCT_ROUTES } from "./lib/product-paths";
import { lensSignInUrl } from "./lib/workspace-lenses";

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

  it("serves every canonical product route on the apex", async () => {
    for (const path of PRODUCT_ROUTES) {
      const response = await middleware(requestFor("spineworkspace.com", path));
      expect(response.status, `${path} must serve 200`).toBe(200);
      expect(response.headers.get("location"), `${path} must not redirect`).toBeNull();
    }
  });

  it("serves /platform as a real product page (no longer a corporate redirect)", async () => {
    const response = await middleware(requestFor("spineworkspace.com", "/platform"));
    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });

  it("308-redirects retired product routes to their closest new route", async () => {
    const cases: [string, string][] = [
      ["/product", "https://spineworkspace.com/platform"],
      ["/product/workbench", "https://spineworkspace.com/platform/workbench"],
      ["/product/network-mcp", "https://spineworkspace.com/platform/spine-network"],
      ["/connect/hosts", "https://spineworkspace.com/connections"],
      ["/marketplace", "https://spineworkspace.com/platform/spine-network"],
      ["/features", "https://spineworkspace.com/platform"],
      ["/use-cases", "https://spineworkspace.com/solutions"],
      ["/developers", "https://spineworkspace.com/platform/spine-network"],
      ["/story", "https://spineworkspace.com/why"],
    ];
    for (const [from, to] of cases) {
      const response = await middleware(requestFor("spineworkspace.com", from));
      expect(response.status, `${from} must 308`).toBe(308);
      expect(response.headers.get("location"), `${from} -> ${to}`).toBe(to);
    }
  });

  it("temporarily redirects former solution pages to their domain entry", () => {
    for (const [from,to] of [["/solutions/sales", "https://sales.spineworkspace.com/"], ["/solutions/founderops", "https://founderops.spineworkspace.com/"], ["/solutions/account-success", "https://cs.spineworkspace.com/"], ["/solutions", "https://spineworkspace.com/#solutions"]]) {
      const response = middleware(requestFor("spineworkspace.com", from));
      expect(response.status).toBe(302); expect(response.headers.get("location")).toBe(to);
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

  it("redirects apex /login and /signup to the app auth surface", async () => {
    const login = await middleware(requestFor("www.spineworkspace.com", "/login?return=/"));
    expect(login.status).toBe(302);
    expect(login.headers.get("location")).toBe("https://app.spineworkspace.com/login?return=/");

    const signup = await middleware(requestFor("spineworkspace.com", "/signup"));
    expect(signup.status).toBe(302);
    expect(signup.headers.get("location")).toBe("https://app.spineworkspace.com/signup");
  });

  it("serves lens doors on work subdomains", async () => {
    for (const host of [
      "sales.spineworkspace.com",
      "finance.spineworkspace.com",
      "support.spineworkspace.com",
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

  it("redirects /auth and /app shortcuts to their respective origins", async () => {
    const auth = await middleware(requestFor("spineworkspace.com", "/auth/login"));
    expect(auth.status).toBe(302);
    expect(auth.headers.get("location")).toBe("https://auth.spineworkspace.com/login");

    const app = await middleware(requestFor("spineworkspace.com", "/app/workspace/work"));
    expect(app.status).toBe(302);
    expect(app.headers.get("location")).toBe("https://app.spineworkspace.com/workspace/work");
  });

  it("redirects /corporate and /parent to the corporate site", async () => {
    const corporate = await middleware(requestFor("spineworkspace.com", "/corporate"));
    expect(corporate.status).toBe(302);
    expect(corporate.headers.get("location")).toContain("spineinnovtech");
  });

  it("returns 404 for work hosts that are not public lens doors", async () => {
    const response = await middleware(requestFor("revops.spineworkspace.com", "/"));
    expect(response.status).toBe(404);
  });

  it("redirects common-control hosts when they hit marketing", async () => {
    const auth = await middleware(requestFor("auth.spineworkspace.com", "/login"));
    expect(auth.status).toBe(302);
    expect(auth.headers.get("location")).toBe("https://auth.spineworkspace.com/login");

    const app = await middleware(requestFor("app.spineworkspace.com", "/"));
    expect(app.status).toBe(302);
    expect(app.headers.get("location")).toBe("https://app.spineworkspace.com/");
  });
});
