import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import type { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { AjvJsonSchemaValidator } from "@modelcontextprotocol/sdk/validation/ajv";
import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import { createSpineMcpServer } from "../../../packages/spine-network/src/index";
import { createContinuityBridgeServer, type ContinuityBridgeActor } from "./continuity-bridge";

type BridgeEnv = Parameters<typeof createContinuityBridgeServer>[1];

// These identities and bindings are local fixtures, not proof of OAuth admission
// or a connected provider. All global network access fails unless a test replaces it.
const actor: ContinuityBridgeActor = {
  tenant_id: "tenant-contract",
  workspace_id: "workspace-contract",
  user_id: "user-contract",
  host_adapter: "chatgpt",
  roles: ["member"],
  scope: "continuity:read continuity:think continuity:write continuity:approve",
};
const log = { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() };
const validator = new AjvJsonSchemaValidator();
const sessions: Array<{ client: Client; server: Server }> = [];
const action = { capability_id: "issue.update", intent: "Update the selected issue" };
const fields = {
  target_id: "issue-contract",
  fields: { title: "Reviewed issue", labels: ["reviewed"], estimate: 0, archived: false, due_at: null },
};

async function connect(server: Server) {
  const client = new Client({ name: "prepare-action-contract-test", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  sessions.push({ client, server });
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  const { tools } = await client.listTools();
  return { client, tools, prepare: tools.find(tool => tool.name === "prepare_action")! };
}

function bridge(env: Record<string, unknown> = {}, scopedActor = actor) {
  return connect(createContinuityBridgeServer(scopedActor, env as BridgeEnv, log));
}

function packaged() {
  return connect(createSpineMcpServer({
    gatewayUrl: "https://gateway.example.test",
    apiKey: "fixture-access-token",
    tenantId: actor.tenant_id,
  }));
}

function hostDb(owningHost = "chatgpt") {
  return { prepare: () => ({ bind: () => ({
    all: async () => ({ results: [{
      provider_config_key: "github",
      status: "active",
      workspace_id: actor.workspace_id,
      metadata: JSON.stringify({ origin: "host_composed", host: owningHost }),
    }] }),
    first: async () => null,
  }) }) };
}

function assertOutput(tool: Tool, value: unknown) {
  expect(tool.outputSchema).toBeDefined();
  const result = validator.getValidator(tool.outputSchema!)(value);
  expect(result.valid, result.errorMessage).toBe(true);
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(() => { throw new Error("Unexpected external network request"); }));
});

afterEach(async () => {
  for (const { client, server } of sessions.splice(0)) {
    await client.close();
    await server.close();
  }
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("prepare_action advertised MCP contract", () => {
  it("keeps both actual public catalogs at 29 tools and advertises the same input schema", async () => {
    const canonical = await bridge();
    const distribution = await packaged();
    expect(canonical.tools).toHaveLength(29);
    expect(distribution.tools.map(tool => tool.name)).toEqual(canonical.tools.map(tool => tool.name));
    expect(distribution.prepare.inputSchema).toEqual(canonical.prepare.inputSchema);
    for (const { prepare } of [canonical, distribution]) {
      const validate = validator.getValidator(prepare.inputSchema);
      for (const args of [action, { ...action, input: {} }, { ...action, input: fields }]) {
        const result = validate(args);
        expect(result.valid, result.errorMessage).toBe(true);
      }
    }
  });

  it.each([
    ["array input", { ...action, input: [] }],
    ["null input", { ...action, input: null }],
    ["scalar input", { ...action, input: "issue-contract" }],
    ["empty capability", { ...action, capability_id: "" }],
    ["empty intent", { ...action, intent: "" }],
    ["overlong intent", { ...action, intent: "a".repeat(4001) }],
    ["caller tenant", { ...action, tenant_id: "other-tenant" }],
    ["caller workspace", { ...action, workspace_id: "other-workspace" }],
    ["caller principal", { ...action, user_id: "other-user" }],
    ["caller host", { ...action, host_adapter: "other-host" }],
    ["caller approval", { ...action, execution_plan_ref: "approved-plan" }],
  ])("rejects %s in both advertised schemas and the actual handler", async (_label, args) => {
    const governFetch = vi.fn();
    const canonical = await bridge({ GOVERN: { fetch: governFetch } });
    const distribution = await packaged();
    for (const { prepare } of [canonical, distribution]) {
      expect(validator.getValidator(prepare.inputSchema)(args).valid).toBe(false);
    }
    const result = await canonical.client.callTool({ name: "prepare_action", arguments: args });
    expect(result.isError).toBe(true);
    expect(result.structuredContent).toBeUndefined();
    expect(governFetch).not.toHaveBeenCalled();
  });

  it.each(["issue.update", "host.github.read"])(
    "accepts the real %s handler response and sends exact input to Govern under the resolved identity",
    async capabilityId => {
      const provenance = { provider: "fixture-provider", connection_id: "connection-contract", risk_class: "low" };
      const governFetch = vi.fn(async (_request: Request) => Response.json({
        execution_plan: { id: "plan-contract" },
        governance_decision: {
          id: "decision-contract", decision: "approval_required", reasonCodes: ["human_approval_required"],
        },
        provenance,
      }));
      const { client, prepare } = await bridge({
        DB: hostDb(), GOVERN: { fetch: governFetch }, GOVERN_SERVICE_SECRET: "fixture-service-assertion",
      });
      const result = await client.callTool({
        name: "prepare_action", arguments: { ...action, capability_id: capabilityId, input: fields },
      });
      expect(result.isError).not.toBe(true);
      expect(result.structuredContent).toMatchObject({
        status: "approval_required", capability_id: capabilityId, intent: action.intent,
        reconnection_required: false, execution_plan_ref: "plan-contract",
        governance_decision_ref: "decision-contract", reason_codes: ["human_approval_required"], provenance,
      });
      assertOutput(prepare, result.structuredContent);
      expect(result.structuredContent).toMatchObject({ message: expect.stringContaining("It has not been executed") });
      expect(governFetch).toHaveBeenCalledOnce();
      const request = governFetch.mock.calls[0][0];
      expect(new URL(request.url).pathname).toBe("/v1/capability/prepare");
      expect(request.headers.get("x-tenant-id")).toBe(actor.tenant_id);
      expect(request.headers.get("x-workspace-id")).toBe(actor.workspace_id);
      expect(request.headers.get("x-actor-id")).toBe(actor.user_id);
      expect(request.headers.get("x-service-secret")).toBe("fixture-service-assertion");
      expect(await request.json()).toMatchObject({
        capability_id: capabilityId, input: fields,
        expected_effects: [{ description: action.intent }], origin: "mcp",
      });
      expect(fetch).not.toHaveBeenCalled();
    }
  );

  it("preserves omitted-input compatibility and optional Govern response fields", async () => {
    const governFetch = vi.fn(async (_request: Request) => Response.json({}));
    const { client, prepare } = await bridge({ GOVERN: { fetch: governFetch } });
    const result = await client.callTool({ name: "prepare_action", arguments: action });
    expect(result.structuredContent).toMatchObject({ status: "unknown", reason_codes: [], reconnection_required: false });
    expect((result.structuredContent as Record<string, unknown>)?.execution_plan_ref).toBeUndefined();
    assertOutput(prepare, result.structuredContent);
    expect(await governFetch.mock.calls[0][0].json()).toMatchObject({ input: {} });
  });

  it.each([
    ["governance unavailable", {}, actor, action, "unavailable", false, ["governance_unavailable"]],
    ["workspace unresolved", { GOVERN: { fetch: vi.fn() } }, { ...actor, workspace_id: undefined }, action,
      "unavailable", false, ["workspace_not_resolved"]],
    ["host connection missing", {}, actor, { ...action, capability_id: "host.github.read" },
      "not_executable", true, ["no_reachable_host_route"]],
    ["host route not delegated", { DB: hostDb("claude") }, actor, { ...action, capability_id: "host.github.read" },
      "not_executable", false, ["host_credential_not_delegated", "no_reachable_host_route"]],
  ] as const)("validates the actual %s response without a fabricated plan", async (
    _label, env, scopedActor, args, status, reconnectionRequired, reasonCodes
  ) => {
    const { client, prepare } = await bridge(env, scopedActor);
    const result = await client.callTool({ name: "prepare_action", arguments: args });
    expect(result.isError).not.toBe(true);
    expect(result.structuredContent).toMatchObject({ status, reconnection_required: reconnectionRequired, reason_codes: reasonCodes });
    expect((result.structuredContent as Record<string, unknown>)?.execution_plan_ref).toBeUndefined();
    assertOutput(prepare, result.structuredContent);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("returns a tool error when Govern denies the binding", async () => {
    const governFetch = vi.fn(async () => Response.json({ error: "capability_unbound" }, { status: 403 }));
    const { client } = await bridge({ GOVERN: { fetch: governFetch } });
    const result = await client.callTool({ name: "prepare_action", arguments: action });
    expect(result.isError).toBe(true);
    expect(result.structuredContent).toBeUndefined();
    expect(JSON.stringify(result.content)).toContain("capability_unbound");
    expect(governFetch).toHaveBeenCalledOnce();
  });

  it("keeps output validation strict at the response boundary", async () => {
    const { prepare } = await bridge();
    const validate = validator.getValidator(prepare.outputSchema!);
    const response = { status: "unavailable", capability_id: action.capability_id, intent: action.intent,
      reconnection_required: false, reason_codes: ["governance_unavailable"], message: "Unavailable" };
    expect(validate(response).valid).toBe(true);
    for (const invalid of [
      { ...response, reconnection_required: "false" },
      { ...response, reason_codes: [1] },
      { ...response, provenance: [] },
      { ...response, execution_plan_ref: 1 },
      { ...response, authority: { execute: true } },
    ]) expect(validate(invalid).valid).toBe(false);
  });

  it("does not give ordinary read-only OAuth or unscoped actors preparation authority", async () => {
    for (const scope of ["mcp:tools mcp:resources continuity:read", undefined]) {
      const governFetch = vi.fn();
      const { client, tools } = await bridge({ GOVERN: { fetch: governFetch } }, { ...actor, scope });
      expect(tools.some(tool => tool.name === "prepare_action")).toBe(false);
      const result = await client.callTool({ name: "prepare_action", arguments: { ...action, input: fields } });
      expect(result.isError).toBe(true);
      expect(JSON.stringify(result.content)).toContain("Forbidden: insufficient scope");
      expect(governFetch).not.toHaveBeenCalled();
    }
  });

  it("forwards structured input unchanged through the packaged MCP client", async () => {
    const requests: Request[] = [];
    vi.stubGlobal("fetch", async (input: string | URL | Request, init?: RequestInit) => {
      requests.push(new Request(input, init));
      return Response.json({ status: "approval_required", execution_plan_ref: "plan-contract" });
    });
    const { client } = await packaged();
    const args = { ...action, input: fields };
    const result = await client.callTool({ name: "prepare_action", arguments: args });
    expect(result.isError).not.toBe(true);
    expect(requests).toHaveLength(1);
    expect(requests[0].url).toBe("https://gateway.example.test/api/v1/spine-network/tools/prepare_action");
    expect(requests[0].method).toBe("POST");
    expect(requests[0].headers.get("authorization")).toBe("Bearer fixture-access-token");
    expect(await requests[0].json()).toEqual({ arguments: args });
  });
});
