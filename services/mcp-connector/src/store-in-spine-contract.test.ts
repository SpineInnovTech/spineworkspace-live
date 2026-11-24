import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { AjvJsonSchemaValidator } from "@modelcontextprotocol/sdk/validation/ajv";
import {
  createContinuityBridgeServer,
  type ContinuityBridgeActor,
} from "./continuity-bridge";

const observation = {
  content_type: "external_signal",
  source_plane: "host",
  host: "chatgpt",
  provider: "github",
  provider_object_type: "pull_request",
  provider_object_id: "https://github.com/example/repository/pull/7",
  title: "Fixture pull request",
  body: "A source record submitted for review.",
  observation: { title: "Fixture pull request" },
  evidence_refs: ["https://github.com/example/repository/pull/7"],
};
const observerScope = "mcp:tools mcp:resources continuity:read continuity:observe";
const sessions: Array<{ client: Client; server: ReturnType<typeof createContinuityBridgeServer> }> = [];

async function discover(overrides: Partial<ContinuityBridgeActor> = {}) {
  const actor: ContinuityBridgeActor = {
    tenant_id: "tenant-fixture",
    workspace_id: "workspace-fixture",
    user_id: "user-fixture",
    roles: ["member"],
    scope: observerScope,
    ...overrides,
  };
  const send = vi.fn(async (_message: unknown) => {});
  const run = vi.fn(async () => ({ success: true }));
  const bind = vi.fn(() => ({ run }));
  const prepare = vi.fn((_sql: string) => ({ bind }));
  const server = createContinuityBridgeServer(actor, {
    PIPELINE_QUEUE: { send }, DB: { prepare },
  } as any, { info: vi.fn(), warn: vi.fn(), error: vi.fn() } as any);
  const client = new Client({ name: "store-contract-fixture", version: "1" });
  sessions.push({ client, server });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([client.connect(clientTransport), server.connect(serverTransport)]);
  // Discovery populates the real SDK's result validators. Calling a tool before
  // this step would miss a mismatch between its advertised schema and receipt.
  const { tools } = await client.listTools();
  return { actor, client, tools, send, prepare, bind, run };
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(() => { throw new Error("Unexpected external request"); }));
});
afterEach(async () => {
  for (const { client, server } of sessions.splice(0)) {
    await client.close();
    await server.close();
  }
  vi.unstubAllGlobals();
});

describe("store_in_spine discovered MCP response contract", () => {
  for (const host_adapter of [undefined, "chatgpt"]) {
    it(`accepts the full observation-only queued receipt with ${host_adapter ?? "no verified host"}`, async () => {
      const { client, tools, actor, send, prepare, run } = await discover({ host_adapter });
      expect(tools.some(tool => tool.name === "store_in_spine")).toBe(true);
      expect(tools.some(tool => tool.name === "approve_action")).toBe(false);
      const response = await client.callTool({ name: "store_in_spine", arguments: observation });
      expect(response.isError).not.toBe(true);
      expect(response.structuredContent).toEqual({
        status: "observation_queued", trace_id: expect.any(String),
        provider: "github", host: host_adapter ?? null,
        governance_state: "pending_review", canonical: false,
        message: "Observation queued for review. This receipt does not confirm canonical data or authorize a connection.",
      });
      expect(response.content).toEqual([{ type: "text", text: JSON.stringify(response.structuredContent) }]);
      expect(send).toHaveBeenCalledOnce();
      expect(send.mock.calls[0][0]).toMatchObject({
        tenant_id: actor.tenant_id, source: "ai:mcp:github", source_type: "host_observation",
        payload: { flow_type: "C", observation: observation.observation, evidence_refs: observation.evidence_refs },
        metadata: { actor_id: actor.user_id, workspace_id: actor.workspace_id, source_plane: "host" },
      });
      expect(run).not.toHaveBeenCalled();
      expect(prepare.mock.calls.filter(([sql]) => /^\s*(INSERT|UPDATE|DELETE)\b/i.test(String(sql)))).toEqual([]);
    });
  }

  it("accepts the ordinary memory proposal receipt under the write grant", async () => {
    const { client, actor, send, bind, run } = await discover({ scope: "continuity:write" });
    const response = await client.callTool({
      name: "store_in_spine",
      arguments: { content_type: "insight", title: "Fixture insight", body: "Propose memory for review." },
    });
    expect(response.isError).not.toBe(true);
    expect(response.structuredContent).toEqual({ id: expect.any(String), status: "pending_review", created_at: expect.any(String) });
    expect(bind.mock.calls[0]).toContain(actor.tenant_id);
    expect(run).toHaveBeenCalledOnce();
    expect(send).not.toHaveBeenCalled();
  });

  it("keeps the advertised contract strict about pending governance and receipt fields", async () => {
    const { client, tools } = await discover();
    const response = await client.callTool({ name: "store_in_spine", arguments: observation });
    const schema = tools.find(tool => tool.name === "store_in_spine")!.outputSchema!;
    const validate = new AjvJsonSchemaValidator().getValidator(schema);
    const receipt = response.structuredContent as Record<string, unknown>;
    expect(validate(receipt).valid).toBe(true);
    for (const invalid of [
      { ...receipt, canonical: true },
      { ...receipt, governance_state: "approved" },
      { status: "observation_queued" },
      { ...receipt, provider_token: "not-a-real-token" },
      { id: "proposal-fixture", status: "approved", created_at: "2026-11-01T00:00:00Z" },
    ]) expect(validate(invalid).valid).toBe(false);
  });

  it("continues to reject ordinary proposals under the observation-only grant", async () => {
    const { client, send, prepare, run } = await discover();
    const response = await client.callTool({
      name: "store_in_spine", arguments: { content_type: "insight", title: "Fixture", body: "Not a host observation." },
    });
    expect(response.isError).toBe(true);
    expect(send).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
    expect(prepare.mock.calls.filter(([sql]) => /^\s*(INSERT|UPDATE|DELETE)\b/i.test(String(sql)))).toEqual([]);
  });

  it("continues to reject host observations without a verified workspace", async () => {
    const { client, send, prepare, run } = await discover({ workspace_id: undefined });
    const response = await client.callTool({ name: "store_in_spine", arguments: observation });
    expect(response.isError).toBe(true);
    expect(response.content).toEqual([{ type: "text", text: JSON.stringify({ error: "verified_workspace_required" }) }]);
    expect(send).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
    expect(prepare.mock.calls.filter(([sql]) => /^\s*(INSERT|UPDATE|DELETE)\b/i.test(String(sql)))).toEqual([]);
  });
});
