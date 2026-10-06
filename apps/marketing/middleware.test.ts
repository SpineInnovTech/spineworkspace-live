import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { middleware } from "./middleware";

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
    expect(response.headers.get("x-middleware-rewrite")).toBeNull();
  });

  it("redirects apex /login and /signup to One Access", async () => {
    const login = await middleware(requestFor("www.spineworkspace.com", "/login?return=/"));
    expect(login.status).toBe(302);
    expect(login.headers.get("location")).toBe(
      "https://auth.spineworkspace.com/login?return=/"
    );

    const signup = await middleware(requestFor("spineworkspace.com", "/signup"));
    expect(signup.status).toBe(302);
    expect(signup.headers.get("location")).toBe("https://auth.spineworkspace.com/signup");
  });

  it("does not rewrite work-domain subdomains to /solutions/*", async () => {
    for (const host of [
      "sales.spineworkspace.com",
      "finance.spineworkspace.com",
      "marketing.spineworkspace.com",
      "technical-account-success.spineworkspace.com",
    ]) {
      const response = await middleware(requestFor(host, "/"));
      expect(response.headers.get("x-middleware-rewrite")).toBeNull();
      expect(response.status).toBe(404);
    }
  });

  it("redirects common-control hosts when they hit marketing", async () => {
    const auth = await middleware(requestFor("auth.spineworkspace.com", "/login"));
    expect(auth.status).toBe(302);
    expect(auth.headers.get("location")).toBe("https://auth.spineworkspace.com/login");

    const app = await middleware(requestFor("app.spineworkspace.com", "/"));
    expect(app.headers.get("location")).toBe("https://app.spineworkspace.com/");
  });
});
