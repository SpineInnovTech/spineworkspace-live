import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { middleware } from "./middleware";
import { lensSignInUrl } from "./lib/workspace-lenses";

function requestFor(hostname: string, pathname = "/") {
  return new NextRequest(`https://${hostname}${pathname}`, {
    headers: { host: hostname },
  });
}

describe("marketing middleware — URL estate", () => {
  it("serves apex marketing without rewrite", async () => {
    const response = await middleware(requestFor("spineworkspace.com", "/"));
    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });

  it("serves the product story and solution doors on the apex", async () => {
    for (const path of ["/", "/product", "/how-it-works", "/why", "/solutions", "/solutions/sales"]) {
      const response = await middleware(requestFor("spineworkspace.com", path));
      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
    }
  });

  it("redirects unknown apex paths to home", async () => {
    const response = await middleware(requestFor("spineworkspace.com", "/this-page-does-not-exist"));
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("https://spineworkspace.com/");
  });

  it("serves the new product-site pages on the apex", async () => {
    for (const path of [
      "/product/workbench",
      "/product/platform",
      "/connect/hosts",
      "/security",
      "/pricing",
      "/features",
      "/faq",
      "/contact",
      "/solutions/account-success",
    ]) {
      const response = await middleware(requestFor("spineworkspace.com", path));
      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
    }
  });

  it("sends an unknown solution slug home", async () => {
    const response = await middleware(requestFor("spineworkspace.com", "/solutions/manufacturing"));
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("https://spineworkspace.com/");
  });

  it("sends company, technology, and docs off the product host", async () => {
    const company = await middleware(requestFor("spineworkspace.com", "/company"));
    expect(company.status).toBe(302);
    expect(company.headers.get("location")).toBe("https://spineinnovtech.spineworkspace.com/company");

    const platform = await middleware(requestFor("spineworkspace.com", "/platform"));
    expect(platform.headers.get("location")).toBe("https://spineinnovtech.spineworkspace.com/platform");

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
    const response = await middleware(requestFor("spineinnovlabs.spineworkspace.com", "/"));
    expect(response.status).toBe(404);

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
