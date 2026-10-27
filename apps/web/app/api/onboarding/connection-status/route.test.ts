import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { GET } from "./route";
const mocks = vi.hoisted(() => ({ identity: vi.fn(), gateway: vi.fn(), projection: vi.fn() }));
vi.mock("@/lib/server/workspace-identity", () => ({ readWorkspaceIdentity: mocks.identity }));
vi.mock("@/lib/server/gateway-transport", () => ({
  configuredGatewayOrigin: () => "https://gateway.example.test",
  resolveGatewayFetcher: async () => mocks.gateway,
}));
vi.mock("@/lib/projection-route-loader", () => ({ loadProjectionRoute: mocks.projection }));
const request = () =>
  new NextRequest("https://app.test/api/onboarding/connection-status", {
    headers: { cookie: "iw_session=fixture" },
  });
beforeEach(() => {
  mocks.identity.mockResolvedValue({
    status: 200,
    user: { tenantId: "org", workProfile: { projectionId: "sales", role: "sales-rep" } },
  });
  mocks.gateway.mockResolvedValue(
    Response.json({ hosts: [{ id: "chatgpt", state: "not_reported" }] })
  );
  mocks.projection.mockResolvedValue({
    status: "ready",
    payload: { workbench: { entities: { account: [] } } },
  });
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(
        Response.json({ custom_connector: { server_url: "https://gateway.example.test/mcp" } })
      )
  );
});
afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});
it("requires an authenticated membership before reading host or projection evidence", async () => {
  expect(
    (await GET(new NextRequest("https://app.test/api/onboarding/connection-status"))).status
  ).toBe(401);
  expect(mocks.identity).not.toHaveBeenCalled();
  expect(mocks.gateway).not.toHaveBeenCalled();
});
it("keeps empty projected data distinct from a host report and uses the public descriptor origin", async () => {
  const response = await GET(request());
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    host: { name: "ChatGPT", serverUrl: "https://gateway.example.test/mcp", report: "waiting" },
    projection: { status: "ready", records: 0 },
  });
  expect(fetch).toHaveBeenCalledWith(
    "https://gateway.example.test/connectors/chatgpt",
    expect.objectContaining({ headers: {} })
  );
  expect(mocks.projection).toHaveBeenCalledWith(
    expect.objectContaining({ projectionId: "sales", viewPath: "dashboard" })
  );
});
it("does not infer a host connection from existing business data", async () => {
  mocks.projection.mockResolvedValue({
    status: "ready",
    payload: { workbench: { entities: { account: [{}, {}] } } },
  });
  const body = await (await GET(request())).json();
  expect(body.projection.records).toBe(2);
  expect(body.host.report).toBe("waiting");
});
it("requires a persisted report receipt, not just a reported flag", async () => {
  mocks.gateway.mockResolvedValue(Response.json({ hosts: [{ id: "chatgpt", state: "reported" }] }));
  expect((await (await GET(request())).json()).host.report).toBe("waiting");
});
it.each(["openai-chatgpt", "chatgpt"])("reports persisted %s evidence without implying a data sync", async (hostId) => {
  mocks.gateway.mockResolvedValue(
    Response.json({
      hosts: [
        { id: hostId, state: "reported", report_id: "r", received_at: "2026-10-27T00:00:00Z" },
      ],
    })
  );
  expect(await (await GET(request())).json()).toMatchObject({
    host: { report: "received" },
    projection: { records: 0 },
  });
});
it("does not turn unavailable or forbidden projections into zero records", async () => {
  mocks.gateway.mockRejectedValue(new Error("offline"));
  mocks.projection.mockResolvedValue({ status: "forbidden" });
  expect(await (await GET(request())).json()).toMatchObject({
    host: { report: "unavailable" },
    projection: { status: "forbidden", records: null },
  });
});
it("rejects internal or unrelated connector URLs", async () => {
  vi.mocked(fetch).mockResolvedValue(
    Response.json({ custom_connector: { server_url: "https://gateway.internal/mcp" } })
  );
  expect((await (await GET(request())).json()).host.serverUrl).toBeNull();
});

it("checks the requested authorized domain and view, independently of the saved profile", async () => {
  await GET(
    new NextRequest(
      "https://app.test/api/onboarding/connection-status?next=" +
        encodeURIComponent("/workspace/work/marketing/campaigns"),
      { headers: { cookie: "iw_session=fixture" } }
    )
  );
  expect(mocks.projection).toHaveBeenCalledWith(
    expect.objectContaining({ projectionId: "marketing", viewPath: "campaigns" })
  );
});

it("does not guess a ChatGPT connection from an arbitrary dynamic client receipt", async()=>{
  mocks.gateway.mockResolvedValue(Response.json({hosts:[{id:"dyn_openai_lookalike",state:"reported",report_id:"r",received_at:"2026-10-27T00:00:00Z"}]}));
  expect((await (await GET(request())).json()).host.report).toBe("waiting");
});
