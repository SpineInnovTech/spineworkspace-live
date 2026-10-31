import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

const fetchMock = vi.fn();

beforeEach(() => {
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
    const res = await GET(req({ cookie: "__session=session-jwt", "x-spine-domain": "account-success" }));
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
    const res = await GET(req({ cookie: "__session=session-jwt" }));
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "DOMAIN_NOT_PERMITTED" });
  });
});
