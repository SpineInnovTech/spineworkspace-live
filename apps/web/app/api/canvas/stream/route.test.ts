import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const gateway = vi.hoisted(() => vi.fn());
vi.mock("@/lib/server/gateway-transport", () => ({ resolveGatewayFetcher: async () => gateway }));
import { GET } from "./route";

const request = (headers: HeadersInit = {}) => new NextRequest("https://sales.spineworkspace.com/api/canvas/stream?domain=sales&tenant_id=untrusted", { headers });

beforeEach(() => { gateway.mockReset(); });
afterEach(() => vi.restoreAllMocks());

describe("Canvas stream uses the verified-session Workbench transport", () => {
  it("rejects anonymous access without opening a stream", async () => {
    const response = await GET(request({ "x-tenant-id": "untrusted" }));
    expect(response.status).toBe(401);
    expect(gateway).not.toHaveBeenCalled();
  });

  it.each(["__session", "iw_session"])("forwards the %s session and real Gateway events", async (cookie) => {
    const events = 'event: invalidation\ndata: {"tenant_id":"verified-tenant","entities":["work"]}\n\n';
    gateway.mockResolvedValue(new Response(events, { headers: { "content-type": "text/event-stream" } }));
    const response = await GET(request({ cookie: `${cookie}=fixture-session`, "x-tenant-id": "untrusted" }));
    expect(response.status).toBe(200);
    expect(await response.text()).toBe(events);
    const [url, init] = gateway.mock.calls[0];
    expect(String(url)).toMatch(/\/api\/v1\/workbench\/events\/stream$/);
    expect(new Headers(init.headers).get("authorization")).toBe("Bearer fixture-session");
    expect(new Headers(init.headers).has("x-tenant-id")).toBe(false);
    expect(String(url)).not.toContain("untrusted");
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it.each([401, 403, 503])("preserves upstream %s without a fabricated init or heartbeat", async (status) => {
    gateway.mockResolvedValue(new Response("service unavailable", { status }));
    const response = await GET(request({ cookie: "__session=fixture-session" }));
    expect(response.status).toBe(status);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(await response.text()).not.toContain("event: init");
  });

  it("reports transport failure as unavailable", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    gateway.mockRejectedValue(new Error("Gateway unreachable"));
    const response = await GET(request({ cookie: "iw_session=fixture-session" }));
    expect(response.status).toBe(502);
  });

  it("does not describe an HTML or bodyless success response as a connected stream", async () => {
    for (const upstream of [new Response("<h1>Sign in</h1>", { headers: { "content-type": "text/html" } }), new Response(null, { headers: { "content-type": "text/event-stream" } })]) {
      gateway.mockResolvedValueOnce(upstream);
      expect((await GET(request({ cookie: "__session=fixture-session" }))).status).toBe(502);
    }
  });
});
