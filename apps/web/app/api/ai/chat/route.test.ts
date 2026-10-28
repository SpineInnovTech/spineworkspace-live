import { beforeEach, describe, expect, it, vi } from "vitest";
const { context, discover } = vi.hoisted(() => ({ context: vi.fn(), discover: vi.fn() }));
vi.mock("@/lib/ai-bounded-context", () => ({ fetchAiBoundedContext: context }));
vi.mock("@/lib/ai-model-discovery", () => ({ discoverAvailableModelRoutes: discover }));
import { POST } from "./route";
const route = {
  route_id: "host:model", model_id: "host-model", provider_id: "host", source_kind: "host",
  execution_mode: "host_execution", host_adapter: "connected-host", tenant_id: "t", actor_id: "u",
  connection_id: "c", execution_binding_id: "b", tier_class: "balanced", status: "ready",
  authorization_state: "authorized", attestation_level: "server_verified", health_status: "healthy",
  observed_at: new Date().toISOString(), discovered_via: "host_report",
};
const request = (body = {}) => new Request("https://app.spineworkspace.com/api/ai/chat", {
  method: "POST", headers: { authorization: "Bearer test", "content-type": "application/json" },
  body: JSON.stringify({ message: "Account summary", ...body }),
});
describe("chat admitted host boundary (real resolver)", () => {
  beforeEach(() => { vi.clearAllMocks(); context.mockResolvedValue({ status: "available", bundle: { tenantId: "t", principal: { principalId: "u" } } }); discover.mockResolvedValue({ routes: [] }); });
  it("requires verified identity", async () => {
    context.mockResolvedValue({ status: "available", bundle: {} });
    expect((await POST(request())).status).toBe(401); expect(discover).not.toHaveBeenCalled();
  });
  it("requires bounded context", async () => {
    context.mockResolvedValue({ status: "unavailable", code: "CONTEXT_UNAVAILABLE" });
    expect((await POST(request())).status).toBe(503); expect(discover).not.toHaveBeenCalled();
  });
  it("returns a separate host handoff state without a completed inference trace", async () => {
    discover.mockResolvedValue({ routes: [route] });
    const response = await POST(request({ modelId: route.model_id }));
    expect(response.status).toBe(202);
    const body = await response.json();
    expect(body).toMatchObject({ context_state: "host_handoff_required", targetHost: "connected-host" });
    expect(body.trace).toBeUndefined(); expect(body.provenance).toBeUndefined();
  });
  it("carries the verified workspace through discovery and route admission", async () => {
    context.mockResolvedValue({ status: "available", bundle: { tenantId: "t", principal: { principalId: "u", workspaceId: "workspace-verified" } } });
    discover.mockResolvedValue({ routes: [{ ...route, workspace_id: "workspace-verified" }] });
    const response = await POST(request({ routeId: route.route_id }));
    expect(discover).toHaveBeenCalledWith({ tenantId: "t", workspaceId: "workspace-verified", bearerToken: "Bearer test" });
    expect(response.status).toBe(202);
    expect(await response.json()).toMatchObject({ context_state: "host_handoff_required", targetHost: "connected-host" });
  });
  it("does not admit a route from another workspace", async () => {
    context.mockResolvedValue({ status: "available", bundle: { tenantId: "t", principal: { principalId: "u", workspaceId: "workspace-verified" } } });
    discover.mockResolvedValue({ routes: [{ ...route, workspace_id: "workspace-other" }] });
    expect((await POST(request({ routeId: route.route_id }))).status).toBe(409);
  });
  it.each(["workspaceId", "workspace_id"])("does not accept a caller %s override", async key => {
    const response = await POST(request({ [key]: "workspace-other" }));
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: "UNTRUSTED_IDENTITY_REJECTED", field: key });
    expect(context).not.toHaveBeenCalled();
    expect(discover).not.toHaveBeenCalled();
  });
  it.each([
    { authorization_state: "revoked" }, { status: "discovered" }, { tenant_id: "other" }, { actor_id: "other" },
  ])("explicit selection cannot bypass admission %j", async patch => {
    discover.mockResolvedValue({ routes: [{ ...route, ...patch }] });
    const response = await POST(request({ routeId: route.route_id }));
    expect(response.status).toBe(409); expect((await response.json()).trace).toBeUndefined();
  });
  it("does not substitute another host model for an unavailable selection", async () => {
    discover.mockResolvedValue({ routes: [route] });
    expect((await POST(request({ modelId: "not-connected" }))).status).toBe(409);
  });
  it("does not invent success or activate server keys for empty inventory", async () => {
    vi.stubEnv("OPENAI_API_KEY", "platform-key");
    try {
      const response = await POST(request());
      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({ response: "Your connected model is not ready yet.", context_state: "activation_required", authority: "trusted_server_context" });
    } finally { vi.unstubAllEnvs(); }
  });
});
