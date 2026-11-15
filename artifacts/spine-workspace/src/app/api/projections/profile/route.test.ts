import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

const fetchMock = vi.fn();

beforeEach(() => {
  for (const name of ["VERCEL", "SPINE_VERCEL_SERVICES", "GATEWAY_INTERNAL_URL"]) vi.stubEnv(name, undefined);
  vi.stubEnv("IW_GATEWAY_URL", "https://gateway.test.spineworkspace.com");
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const req = (headers: Record<string, string>) =>
  new NextRequest("https://account-success.test.spineworkspace.com/api/projections/profile?view=dashboard&projection=account-success", { headers });

describe("GET /api/projections/profile (BFF)", () => {
  it("fails closed without a session credential", async () => {
    const res = await GET(req({}));
    expect(res.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("promotes the DS cookie to Bearer and forwards query + requested domain", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ profile: { status: "configured" } }), { status: 200, headers: { "content-type": "application/json" } }));
    const res = await GET(req({ cookie: "DS=session-jwt", "x-spine-domain": "account-success" }));
    expect(res.status).toBe(200);
    const [target, init] = fetchMock.mock.calls[0];
    expect(String(target)).toBe("https://gateway.test.spineworkspace.com/api/v1/projections/profile?view=dashboard&projection=account-success");
    const headers = new Headers(init.headers);
    expect(headers.get("authorization")).toBe("Bearer session-jwt");
    expect(headers.get("x-spine-domain")).toBe("account-success");
    expect(headers.get("cookie")).toBeNull();
  });

  it("passes the Gateway's denial through unchanged", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ error: "DOMAIN_NOT_PERMITTED" }), { status: 403 }));
    const res = await GET(req({ cookie: "DS=session-jwt" }));
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "DOMAIN_NOT_PERMITTED" });
  });

  it("uses the private HTTP canvas with the user's session and actual application origin on Vercel", async () => {
    vi.stubEnv("VERCEL", "1"); vi.stubEnv("GATEWAY_INTERNAL_URL", "http://gateway.private:8080/base");
    fetchMock.mockResolvedValue(Response.json({ status: 403, body: { error: "DOMAIN_NOT_PERMITTED" } }, { status: 403 }));
    const res = await GET(new NextRequest("http://localhost:36859/api/projections/profile?view=dashboard&projection=account-success", {
      headers: { cookie: "iw_session=actual-user-session", "x-spine-domain": "account-success", host: "[::1]:36859",
        "x-forwarded-host": "account-success.spineworkspace.com", "x-forwarded-proto": "https" },
    }));
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "DOMAIN_NOT_PERMITTED" });
    const [target, init] = fetchMock.mock.calls[0];
    expect(String(target)).toBe("http://gateway.private:8080/base/api/v1/workspace/canvas");
    expect(new Headers(init.headers).get("authorization")).toBe("Bearer actual-user-session");
    expect(new Headers(init.headers).get("x-request-origin")).toBe("https://account-success.spineworkspace.com");
    expect(JSON.parse(init.body)).toEqual({ op: "projections", path: "/profile?view=dashboard&projection=account-success" });
  });

  it("rejects a foreign Origin before requesting a projection from the private service", async () => {
    vi.stubEnv("VERCEL", "1"); vi.stubEnv("GATEWAY_INTERNAL_URL", "http://gateway.private:8080");
    const response = await GET(new NextRequest("http://localhost:36859/api/projections/profile", {
      headers: { cookie: "iw_session=actual-user-session", origin: "https://evil.example",
        "x-forwarded-host": "app.spineworkspace.com", "x-forwarded-proto": "https" },
    }));
    expect(response.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
