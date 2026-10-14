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

  it("redirects apex interior paths to home", async () => {
    const response = await middleware(requestFor("spineworkspace.com", "/solutions/sales"));
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("https://spineworkspace.com/");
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
    expect(app.headers.get("location")).toBe("https://app.spineworkspace.com/");
  });
});
