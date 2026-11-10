/** Shared tool parity and verified-scope MCP evidence contract. */
import { describe, it, expect, vi } from "vitest";
import {
  SPINE_NETWORK_RATIFIED_TOOLS,
  type WorkbenchMcpPoolEvidence,
} from "../packages/contracts/src/platform/workbench-mcp-pool-evidence";
import { PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS } from "../services/mcp-connector/src/continuity-bridge";
import {
  resolveWorkbenchMcpPoolEvidence,
  routeWorkbenchMcpPoolRequest,
  type WorkbenchMcpPoolEnv,
} from "../services/gateway/src/workbench-mcp-pool";

describe("Empirical Challenge: Tool Parity between Contracts and Continuity Bridge", () => {
  it("verifies SPINE_NETWORK_RATIFIED_TOOLS contains exactly 29 tools", () => {
    expect(SPINE_NETWORK_RATIFIED_TOOLS).toBeDefined();
    expect(Array.isArray(SPINE_NETWORK_RATIFIED_TOOLS)).toBe(true);
    expect(SPINE_NETWORK_RATIFIED_TOOLS.length).toBe(29);
  });

  it("verifies PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS contains exactly 29 tools", () => {
    expect(PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS).toBeDefined();
    expect(Array.isArray(PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS)).toBe(true);
    expect(PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS.length).toBe(29);
  });

  it("verifies 100% two-way name parity between contracts and continuity bridge", () => {
    const contractsToolNames = SPINE_NETWORK_RATIFIED_TOOLS.map((t) => t.name);
    const bridgeToolNames = PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS.map((t) => t.name);

    // Verify no duplicates in either list
    const uniqueContracts = new Set(contractsToolNames);
    const uniqueBridge = new Set(bridgeToolNames);
    expect(uniqueContracts.size).toBe(29);
    expect(uniqueBridge.size).toBe(29);

    // Every tool in contracts must be in continuity bridge
    for (const toolName of contractsToolNames) {
      expect(
        uniqueBridge.has(toolName),
        `Tool ${toolName} in contracts is missing from continuity-bridge`
      ).toBe(true);
    }

    // Every tool in continuity bridge must be in contracts
    for (const toolName of bridgeToolNames) {
      expect(
        uniqueContracts.has(toolName),
        `Tool ${toolName} in continuity-bridge is missing from contracts`
      ).toBe(true);
    }
  });

  it("verifies tool category breakdown conforms to canonical 3-tier architecture", () => {
    const continuityContextTools = SPINE_NETWORK_RATIFIED_TOOLS.filter(
      (t) => t.category === "Continuity & Context"
    );
    const businessContextTools = SPINE_NETWORK_RATIFIED_TOOLS.filter(
      (t) => t.category === "Business Context & KPIs/Signals/Work"
    );
    const twinGovernedTools = SPINE_NETWORK_RATIFIED_TOOLS.filter(
      (t) => t.category === "Twin & Governed Actions"
    );

    expect(continuityContextTools.length).toBe(13);
    expect(businessContextTools.length).toBe(8);
    expect(twinGovernedTools.length).toBe(8);
    expect(
      continuityContextTools.length + businessContextTools.length + twinGovernedTools.length
    ).toBe(29);
  });

  it("verifies governance approval flags match destructive/governed actions", () => {
    // Exactly three tools must require approval per canonical governance law:
    // prepare_action, approve_action, store_in_spine
    const approvalTools = SPINE_NETWORK_RATIFIED_TOOLS.filter((t) => t.requiresApproval === true);
    const approvalToolNames = approvalTools.map((t) => t.name).sort();

    expect(approvalToolNames).toEqual(["approve_action", "prepare_action", "store_in_spine"]);

    // In continuity-bridge, these exact 3 tools must have destructiveHint: true
    for (const def of PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS) {
      if (["prepare_action", "approve_action", "store_in_spine"].includes(def.name)) {
        expect(
          def.annotations?.destructiveHint,
          `${def.name} must be destructive/governed in continuity-bridge`
        ).toBe(true);
      } else {
        expect(
          def.annotations?.destructiveHint,
          `${def.name} must NOT be destructive in continuity-bridge`
        ).toBe(false);
      }
    }
  });
});

const scope = {
  tenantId: "tenant-fixture",
  organizationId: "org-fixture",
  clientId: "client-fixture",
  accountId: "account-fixture",
};
function poolEnv(capabilities: unknown[] = [], services: unknown[] = []): WorkbenchMcpPoolEnv {
  return {
    IW_MCP_URL: "https://mcp.fixture/mcp",
    MCP_POOL: {
      fetch: vi.fn(async (url: string) =>
        Response.json(
          url.endsWith("/health")
            ? { success: true, data: { status: "ok" } }
            : { data: { capabilities, services } }
        )
      ),
    } as unknown as Fetcher,
  };
}
const request = (headers?: Record<string, string>) =>
  new Request("https://gateway.fixture/api/v1/workbench/mcp-pool", { headers });

describe("verified MCP evidence scope and availability", () => {
  it("preserves all verified scope properties with a configured endpoint", async () => {
    const evidence = await resolveWorkbenchMcpPoolEvidence(poolEnv(), scope);
    expect(evidence.spineNetworkMcp).toMatchObject({
      ...scope,
      key: "spinenetworkMCP",
      endpoint: "https://mcp.fixture/mcp",
      ratifiedToolCount: 29,
    });
    expect(evidence.ratifiedTools).toEqual(SPINE_NETWORK_RATIFIED_TOOLS);
  });
  it("represents an omitted account as null without inventing a principal", async () => {
    const evidence = await resolveWorkbenchMcpPoolEvidence(poolEnv(), { tenantId: scope.tenantId });
    expect(evidence.spineNetworkMcp).toMatchObject({ tenantId: scope.tenantId, accountId: null });
    expect(evidence.spineNetworkMcp?.organizationId).toBeUndefined();
    expect(evidence.spineNetworkMcp?.clientId).toBeUndefined();
  });
  it("rejects omitted or empty scope rather than assigning a default tenant", async () => {
    await expect(resolveWorkbenchMcpPoolEvidence(poolEnv())).rejects.toThrow(
      "mcp_pool_scope_required"
    );
    await expect(resolveWorkbenchMcpPoolEvidence(poolEnv(), {})).rejects.toThrow(
      "mcp_pool_scope_required"
    );
  });
  it("does not invent an endpoint when configuration is absent", async () => {
    const env = poolEnv();
    delete env.IW_MCP_URL;
    expect((await resolveWorkbenchMcpPoolEvidence(env, scope)).spineNetworkMcp).toBeUndefined();
  });
  it("rejects missing pool evidence instead of presenting an empty inventory", async () => {
    await expect(resolveWorkbenchMcpPoolEvidence({}, scope)).rejects.toThrow(
      "mcp_pool_read_failed"
    );
  });
  it("reports upstream failures explicitly", async () => {
    const env = {
      MCP_POOL: {
        fetch: vi.fn(async () => {
          throw new Error("unreachable");
        }),
      } as unknown as Fetcher,
    };
    const result = await routeWorkbenchMcpPoolRequest(request(), env, scope);
    expect(result?.status).toBe(502);
    expect(await result?.json()).toEqual({ error: "mcp_pool_read_failed" });
  });
  it("retains supported raw and structured capability entries", async () => {
    const capabilities = ["raw.tool.one", { capability: "raw.tool.two", serviceId: "svc-2" }];
    const services = [{ id: "svc-2", name: "Fixture", healthy: true }];
    const evidence = await resolveWorkbenchMcpPoolEvidence(poolEnv(capabilities, services), scope);
    expect(evidence.capabilities).toEqual([{ capability: "raw.tool.one" }, capabilities[1]]);
    expect(evidence.services).toEqual(services);
  });
});

describe("MCP evidence HTTP boundary", () => {
  it("returns 503 when the pool is not configured", async () => {
    const response = await routeWorkbenchMcpPoolRequest(request(), {}, scope);
    expect(response?.status).toBe(503);
  });
  it("does not claim unrelated routes", async () => {
    expect(
      await routeWorkbenchMcpPoolRequest(
        new Request("https://gateway.fixture/health"),
        poolEnv(),
        scope
      )
    ).toBeNull();
  });
  it("permits a query on the known read route without changing scope", async () => {
    const response = await routeWorkbenchMcpPoolRequest(
      new Request("https://gateway.fixture/api/v1/workbench/mcp-pool?refresh=true"),
      poolEnv(),
      scope
    );
    expect(response?.status).toBe(200);
  });
  it("rejects mutation methods", async () => {
    for (const method of ["POST", "PUT", "DELETE", "PATCH"]) {
      const response = await routeWorkbenchMcpPoolRequest(
        new Request(request(), { method }),
        poolEnv(),
        scope
      );
      expect(response?.status).toBe(405);
    }
  });
  it("does not accept caller identity headers without verified context", async () => {
    const response = await routeWorkbenchMcpPoolRequest(
      request({ "X-Tenant-ID": "forged", "X-Client-ID": "forged" }),
      poolEnv()
    );
    expect(response?.status).toBe(403);
  });
  it("uses verified context when scope headers are absent", async () => {
    const response = await routeWorkbenchMcpPoolRequest(request(), poolEnv(), scope);
    const body = (await response?.json()) as WorkbenchMcpPoolEvidence;
    expect(body.spineNetworkMcp).toMatchObject(scope);
  });
  it("does not let caller headers override verified context", async () => {
    const response = await routeWorkbenchMcpPoolRequest(
      request({ "x-tenant-id": "forged", "x-organization-id": "forged", "x-account-id": "forged" }),
      poolEnv(),
      scope
    );
    const body = (await response?.json()) as WorkbenchMcpPoolEvidence;
    expect(body.spineNetworkMcp).toMatchObject(scope);
  });
  it("forwards the service credential only to the pool", async () => {
    const env = poolEnv();
    env.MCP_POOL_API_KEY = "fixture-pool-token";
    const response = await routeWorkbenchMcpPoolRequest(request(), env, scope);
    expect(env.MCP_POOL?.fetch).toHaveBeenCalledWith(
      expect.stringContaining("mcp-pool.internal"),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer fixture-pool-token" }),
      })
    );
    expect(JSON.stringify(await response?.json())).not.toContain("fixture-pool-token");
  });
  it("does not derive connected hosts from pool health", async () => {
    expect(
      (await resolveWorkbenchMcpPoolEvidence(poolEnv(), scope)).discoveredEnvironments
    ).toEqual([]);
  });
});
