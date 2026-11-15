import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
const upstream = vi.hoisted(() => vi.fn());
vi.mock("@/lib/server/gateway-transport", () => ({ configuredGatewayOrigin: () => "http://127.0.0.1:5061", resolveGatewayFetcher: async () => upstream }));
afterEach(() => vi.resetAllMocks());
const request = () => new NextRequest("http://localhost/api/onboarding/host-discovery", { headers: { cookie: "iw_session=local-unit-fixture" } });
describe("host discovery response contract", () => {
  it("does not invent zero counts when a verified report omitted tool counts", async () => {
    upstream.mockResolvedValue(Response.json({ hosts: [{ id: "grok", kind: "ai-agent", state: "reported", summary: { plugins: 2 } }] }));
    const response = await GET(request());
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.hosts[0]).toMatchObject({ status: "discovered", mcpServers: null, skills: null, plugins: 2, agents: null });
    expect(body.resources.map((resource: { type: string }) => resource.type)).toEqual(["plugin"]);
  });
  it.each([{}, { hosts: null }, { hosts: [{ id: "chatgpt", kind: "ai-agent", state: "invented" }] }, { hosts: [{ id: "grok", kind: "ai-agent", state: "reported", summary: { plugins: -1 } }] }])("does not turn malformed upstream success %j into empty discovery", async (body) => {
    upstream.mockResolvedValue(Response.json(body));
    const response = await GET(request());
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "host_estate_unavailable" });
  });
  it("keeps a verified empty report distinct from registered unreported hosts", async () => {
    upstream.mockResolvedValueOnce(Response.json({ hosts: [] })).mockResolvedValueOnce(Response.json({ hosts: [{ id: "chatgpt", kind: "ai-agent", state: "not_reported" }] }));
    expect((await (await GET(request())).json()).hosts).toEqual([]);
    const response = await GET(request());
    expect(response.status).toBe(200);
    expect((await response.json()).hosts[0]).toMatchObject({ id: "chatgpt", status: "declared" });
  });
});

it("displays canonical OAuth receipt counts without claiming other host resources were discovered", async()=>{
 upstream.mockResolvedValue(Response.json({hosts:[{id:"openai-chatgpt",kind:"ai-host",state:"reported",attestation:"oauth_exchange",summary:{mcp_servers:1,capabilities:1}}]}));
 const response=await GET(request());expect(response.status).toBe(200);
 const body=await response.json();expect(body.hosts[0]).toMatchObject({id:"openai-chatgpt",mcpServers:1,skills:null,plugins:null,agents:null});
 expect(body.resources.map((r:{type:string})=>r.type)).toEqual(["mcp_server"]);
});
