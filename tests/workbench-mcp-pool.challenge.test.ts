/**
 * Empirical Challenge: Gateway MCP Pool Projection & Contracts Parity
 *
 * Rigorously stress-tests:
 * 1. Exact 29-tool parity between SPINE_NETWORK_RATIFIED_TOOLS (@spineworkspace/contracts)
 *    and PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS (services/mcp-connector/src/continuity-bridge.ts).
 * 2. Governance approval flags (prepare_action, approve_action, store_in_spine).
 * 3. Scope resolution in resolveWorkbenchMcpPoolEvidence:
 *    - Full scope (tenantId, organizationId, clientId, accountId)
 *    - Partial scope (missing accountId -> null)
 *    - Omitted organizationId -> defaults to tenantId
 *    - Empty scope -> defaults
 *    - Direct call without MCP_POOL binding -> degraded poolHealthy: false
 * 4. routeWorkbenchMcpPoolRequest HTTP handling:
 *    - Missing MCP_POOL binding -> 503 mcp_pool_unavailable
 *    - Method not allowed -> 405
 *    - Non-matching paths -> returns null
 *    - Query parameters on path -> correctly matches
 *    - Upstream fetch error / rejection -> handled safely (poolHealthy: false)
 *    - Header extraction with mixed casing (X-Tenant-ID, X-Organization-Id, etc.)
 *    - Context fallback when headers are missing
 *    - Header precedence when both header and context are present
 *    - API key forwarding via Authorization header
 * 5. Discovered environments contract compliance.
 */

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
      expect(uniqueBridge.has(toolName), `Tool ${toolName} in contracts is missing from continuity-bridge`).toBe(true);
    }

    // Every tool in continuity bridge must be in contracts
    for (const toolName of bridgeToolNames) {
      expect(uniqueContracts.has(toolName), `Tool ${toolName} in continuity-bridge is missing from contracts`).toBe(true);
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
    expect(continuityContextTools.length + businessContextTools.length + twinGovernedTools.length).toBe(29);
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
        expect(def.annotations?.destructiveHint, `${def.name} must be destructive/governed in continuity-bridge`).toBe(true);
      } else {
        expect(def.annotations?.destructiveHint, `${def.name} must NOT be destructive in continuity-bridge`).toBe(false);
      }
    }
  });
});

describe("Empirical Challenge: resolveWorkbenchMcpPoolEvidence Stress Testing", () => {
  const createMockEnv = (overrides?: {
    healthOk?: boolean;
    services?: Array<{ id: string; name?: string; healthy?: boolean }>;
    capabilities?: Array<{ capability: string; serviceId?: string } | string>;
    onRequest?: (url: string, headers: Record<string, string>) => void;
  }): WorkbenchMcpPoolEnv => {
    const fetch = vi.fn(async (url: string, init?: RequestInit) => {
      const headers = (init?.headers ?? {}) as Record<string, string>;
      overrides?.onRequest?.(url, headers);

      if (url.endsWith("/health")) {
        return new Response(
          JSON.stringify({
            success: overrides?.healthOk ?? true,
            data: { status: overrides?.healthOk === false ? "degraded" : "ok" },
          })
        );
      }
      if (url.endsWith("/capabilities")) {
        return new Response(
          JSON.stringify({
            data: {
              capabilities: overrides?.capabilities ?? [{ capability: "crm.account.read", serviceId: "svc-1" }],
              services: overrides?.services ?? [{ id: "svc-1", name: "Demo", healthy: true }],
            },
          })
        );
      }
      return new Response("not found", { status: 404 });
    });

    return {
      MCP_POOL: { fetch } as unknown as Fetcher,
    };
  };

  it("handles full scope parameterization with all 4 properties", async () => {
    const env = createMockEnv();
    const evidence = await resolveWorkbenchMcpPoolEvidence(env, {
      tenantId: "tenant-acme",
      organizationId: "org-acme-corp",
      clientId: "client-custom-web",
      accountId: "acc-12345",
    });

    expect(evidence.spineNetworkMcp).toBeDefined();
    expect(evidence.spineNetworkMcp?.key).toBe("spinenetworkMCP");
    expect(evidence.spineNetworkMcp?.endpoint).toBe("https://mcp.spineworkspace.com");
    expect(evidence.spineNetworkMcp?.tenantId).toBe("tenant-acme");
    expect(evidence.spineNetworkMcp?.organizationId).toBe("org-acme-corp");
    expect(evidence.spineNetworkMcp?.clientId).toBe("client-custom-web");
    expect(evidence.spineNetworkMcp?.accountId).toBe("acc-12345");
    expect(evidence.spineNetworkMcp?.ratifiedToolCount).toBe(29);
    expect(evidence.spineNetworkMcp?.requiredEnv).toEqual([
      "SPINEWORKSPACE_MCP_URL",
      "SPINEWORKSPACE_TENANT_ID",
      "SPINEWORKSPACE_ORGANIZATION_ID",
      "SPINEWORKSPACE_CLIENT_ID",
    ]);
    expect(evidence.spineNetworkMcp?.optionalEnv).toEqual(["SPINEWORKSPACE_ACCOUNT_ID"]);
  });

  it("handles partial scope with omitted or undefined accountId -> accountId becomes null", async () => {
    const env = createMockEnv();
    const evidenceWithoutAccountId = await resolveWorkbenchMcpPoolEvidence(env, {
      tenantId: "tenant-beta",
      organizationId: "org-beta",
      clientId: "client-beta",
    });

    expect(evidenceWithoutAccountId.spineNetworkMcp?.tenantId).toBe("tenant-beta");
    expect(evidenceWithoutAccountId.spineNetworkMcp?.organizationId).toBe("org-beta");
    expect(evidenceWithoutAccountId.spineNetworkMcp?.clientId).toBe("client-beta");
    expect(evidenceWithoutAccountId.spineNetworkMcp?.accountId).toBeNull();

    const evidenceWithExplicitNull = await resolveWorkbenchMcpPoolEvidence(env, {
      tenantId: "tenant-beta",
      organizationId: "org-beta",
      clientId: "client-beta",
      accountId: null,
    });
    expect(evidenceWithExplicitNull.spineNetworkMcp?.accountId).toBeNull();
  });

  it("handles scope with omitted organizationId -> defaults to tenantId", async () => {
    const env = createMockEnv();
    const evidence = await resolveWorkbenchMcpPoolEvidence(env, {
      tenantId: "tenant-gamma",
    });

    expect(evidence.spineNetworkMcp?.tenantId).toBe("tenant-gamma");
    expect(evidence.spineNetworkMcp?.organizationId).toBe("tenant-gamma");
    expect(evidence.spineNetworkMcp?.clientId).toBe("workbench-client");
    expect(evidence.spineNetworkMcp?.accountId).toBeNull();
  });

  it("handles completely empty scope or omitted scope argument -> applies default fallback values", async () => {
    const env = createMockEnv();
    const evidenceEmptyScope = await resolveWorkbenchMcpPoolEvidence(env, {});
    expect(evidenceEmptyScope.spineNetworkMcp?.tenantId).toBe("default");
    expect(evidenceEmptyScope.spineNetworkMcp?.organizationId).toBe("default");
    expect(evidenceEmptyScope.spineNetworkMcp?.clientId).toBe("workbench-client");
    expect(evidenceEmptyScope.spineNetworkMcp?.accountId).toBeNull();

    const evidenceOmittedScope = await resolveWorkbenchMcpPoolEvidence(env);
    expect(evidenceOmittedScope.spineNetworkMcp?.tenantId).toBe("default");
    expect(evidenceOmittedScope.spineNetworkMcp?.organizationId).toBe("default");
    expect(evidenceOmittedScope.spineNetworkMcp?.clientId).toBe("workbench-client");
    expect(evidenceOmittedScope.spineNetworkMcp?.accountId).toBeNull();
  });

  it("handles missing MCP_POOL binding without throwing -> returns degraded poolHealthy: false", async () => {
    const emptyEnv: WorkbenchMcpPoolEnv = {};
    const evidence = await resolveWorkbenchMcpPoolEvidence(emptyEnv, {
      tenantId: "tenant-fallback",
    });

    expect(evidence.version).toBe("workbench-mcp-pool-evidence.v1");
    expect(evidence.poolHealthy).toBe(false);
    expect(evidence.services).toEqual([]);
    expect(evidence.capabilities).toEqual([]);
    expect(evidence.spineNetworkMcp?.tenantId).toBe("tenant-fallback");
    expect(evidence.ratifiedTools?.length).toBe(29);
    expect(evidence.discoveredEnvironments?.length).toBe(7);
  });

  it("handles upstream pool rejection/network error without throwing -> degrades gracefully", async () => {
    const rejectingEnv: WorkbenchMcpPoolEnv = {
      MCP_POOL: {
        fetch: vi.fn(async () => {
          throw new Error("Pool worker unreachable");
        }),
      } as unknown as Fetcher,
    };

    const evidence = await resolveWorkbenchMcpPoolEvidence(rejectingEnv);
    expect(evidence.poolHealthy).toBe(false);
    expect(evidence.services).toEqual([]);
    expect(evidence.capabilities).toEqual([]);
    expect(evidence.ratifiedTools?.length).toBe(29);
  });

  it("handles raw string capabilities and varied service payload structures", async () => {
    const env = createMockEnv({
      capabilities: ["raw.tool.one", { capability: "raw.tool.two", serviceId: "svc-2" }],
      services: [{ id: "svc-custom", name: "Custom Service", healthy: true }],
    });

    const evidence = await resolveWorkbenchMcpPoolEvidence(env);
    expect(evidence.capabilities).toEqual([
      { capability: "raw.tool.one" },
      { capability: "raw.tool.two", serviceId: "svc-2" },
    ]);
    expect(evidence.services).toEqual([
      { id: "svc-custom", name: "Custom Service", healthy: true },
    ]);
  });
});

describe("Empirical Challenge: routeWorkbenchMcpPoolRequest HTTP Stress Testing", () => {
  const createMockPoolFetcher = () => {
    return vi.fn(async (url: string) => {
      if (url.endsWith("/health")) {
        return new Response(JSON.stringify({ success: true, data: { status: "ok" } }));
      }
      if (url.endsWith("/capabilities")) {
        return new Response(JSON.stringify({ data: { capabilities: [], services: [] } }));
      }
      return new Response("not found", { status: 404 });
    });
  };

  it("returns 503 mcp_pool_unavailable when MCP_POOL binding is missing", async () => {
    const request = new Request("https://gateway.test/api/v1/workbench/mcp-pool");
    const response = await routeWorkbenchMcpPoolRequest(request, {});
    expect(response).not.toBeNull();
    expect(response?.status).toBe(503);
    const body = await response?.json();
    expect(body).toEqual({ error: "mcp_pool_unavailable" });
  });

  it("returns null for non-matching endpoints", async () => {
    const fetch = createMockPoolFetcher();
    const env: WorkbenchMcpPoolEnv = { MCP_POOL: { fetch } as unknown as Fetcher };

    const req1 = new Request("https://gateway.test/api/v1/workbench/something-else");
    const res1 = await routeWorkbenchMcpPoolRequest(req1, env);
    expect(res1).toBeNull();

    const req2 = new Request("https://gateway.test/health");
    const res2 = await routeWorkbenchMcpPoolRequest(req2, env);
    expect(res2).toBeNull();
  });

  it("routes successfully when URL includes query parameters", async () => {
    const fetch = createMockPoolFetcher();
    const env: WorkbenchMcpPoolEnv = { MCP_POOL: { fetch } as unknown as Fetcher };

    const request = new Request("https://gateway.test/api/v1/workbench/mcp-pool?refresh=true&format=compact");
    const response = await routeWorkbenchMcpPoolRequest(request, env);
    expect(response?.status).toBe(200);
  });

  it("returns 405 method_not_allowed for non-GET methods", async () => {
    const fetch = createMockPoolFetcher();
    const env: WorkbenchMcpPoolEnv = { MCP_POOL: { fetch } as unknown as Fetcher };

    for (const method of ["POST", "PUT", "DELETE", "PATCH"]) {
      const request = new Request("https://gateway.test/api/v1/workbench/mcp-pool", { method });
      const response = await routeWorkbenchMcpPoolRequest(request, env);
      expect(response?.status).toBe(405);
      const body = await response?.json();
      expect(body).toEqual({ error: "method_not_allowed" });
    }
  });

  it("extracts scoped headers with varied/mixed casing (HTTP case-insensitivity)", async () => {
    const fetch = createMockPoolFetcher();
    const env: WorkbenchMcpPoolEnv = { MCP_POOL: { fetch } as unknown as Fetcher };

    const request = new Request("https://gateway.test/api/v1/workbench/mcp-pool", {
      headers: {
        "X-Tenant-ID": "case-tenant-1",
        "X-ORGANIZATION-ID": "case-org-1",
        "X-Client-Id": "case-client-1",
        "X-Account-Id": "case-acc-1",
      },
    });

    const response = await routeWorkbenchMcpPoolRequest(request, env);
    expect(response?.status).toBe(200);
    const body = (await response?.json()) as WorkbenchMcpPoolEvidence;
    expect(body.spineNetworkMcp?.tenantId).toBe("case-tenant-1");
    expect(body.spineNetworkMcp?.organizationId).toBe("case-org-1");
    expect(body.spineNetworkMcp?.clientId).toBe("case-client-1");
    expect(body.spineNetworkMcp?.accountId).toBe("case-acc-1");
  });

  it("falls back to context when request headers are not present", async () => {
    const fetch = createMockPoolFetcher();
    const env: WorkbenchMcpPoolEnv = { MCP_POOL: { fetch } as unknown as Fetcher };

    const request = new Request("https://gateway.test/api/v1/workbench/mcp-pool");
    const context = {
      tenantId: "ctx-tenant",
      organizationId: "ctx-org",
      clientId: "ctx-client",
      accountId: "ctx-acc",
    };

    const response = await routeWorkbenchMcpPoolRequest(request, env, context);
    expect(response?.status).toBe(200);
    const body = (await response?.json()) as WorkbenchMcpPoolEvidence;
    expect(body.spineNetworkMcp?.tenantId).toBe("ctx-tenant");
    expect(body.spineNetworkMcp?.organizationId).toBe("ctx-org");
    expect(body.spineNetworkMcp?.clientId).toBe("ctx-client");
    expect(body.spineNetworkMcp?.accountId).toBe("ctx-acc");
  });

  it("prioritizes request headers over context (header precedence)", async () => {
    const fetch = createMockPoolFetcher();
    const env: WorkbenchMcpPoolEnv = { MCP_POOL: { fetch } as unknown as Fetcher };

    const request = new Request("https://gateway.test/api/v1/workbench/mcp-pool", {
      headers: {
        "x-tenant-id": "header-tenant-wins",
        "x-organization-id": "header-org-wins",
      },
    });
    const context = {
      tenantId: "ctx-tenant-loses",
      organizationId: "ctx-org-loses",
      clientId: "ctx-client-preserved",
      accountId: "ctx-acc-preserved",
    };

    const response = await routeWorkbenchMcpPoolRequest(request, env, context);
    expect(response?.status).toBe(200);
    const body = (await response?.json()) as WorkbenchMcpPoolEvidence;
    expect(body.spineNetworkMcp?.tenantId).toBe("header-tenant-wins");
    expect(body.spineNetworkMcp?.organizationId).toBe("header-org-wins");
    expect(body.spineNetworkMcp?.clientId).toBe("ctx-client-preserved");
    expect(body.spineNetworkMcp?.accountId).toBe("ctx-acc-preserved");
  });

  it("forwards MCP_POOL_API_KEY as Authorization Bearer header to upstream pool", async () => {
    let capturedAuthHeader: string | undefined;
    const fetch = vi.fn(async (url: string, init?: RequestInit) => {
      const headers = (init?.headers ?? {}) as Record<string, string>;
      capturedAuthHeader = headers.Authorization || headers.authorization;
      if (url.endsWith("/health")) {
        return new Response(JSON.stringify({ success: true }));
      }
      if (url.endsWith("/capabilities")) {
        return new Response(JSON.stringify({ data: { capabilities: [], services: [] } }));
      }
      return new Response("not found", { status: 404 });
    });

    const env: WorkbenchMcpPoolEnv = {
      MCP_POOL: { fetch } as unknown as Fetcher,
      MCP_POOL_API_KEY: "secret-mcp-pool-key-777",
    };

    const request = new Request("https://gateway.test/api/v1/workbench/mcp-pool");
    const response = await routeWorkbenchMcpPoolRequest(request, env);
    expect(response?.status).toBe(200);
    expect(capturedAuthHeader).toBe("Bearer secret-mcp-pool-key-777");
  });
});

describe("Empirical Challenge: Discovered Connected Environments", () => {
  it("projects all 7 canonical connected environments with valid status and categories", () => {
    const fetch = vi.fn(async (url: string) => {
      if (url.endsWith("/health")) return new Response(JSON.stringify({ success: true }));
      return new Response(JSON.stringify({ data: { capabilities: [], services: [] } }));
    });
    const env: WorkbenchMcpPoolEnv = { MCP_POOL: { fetch } as unknown as Fetcher };

    return resolveWorkbenchMcpPoolEvidence(env).then((evidence) => {
      expect(evidence.discoveredEnvironments).toBeDefined();
      expect(evidence.discoveredEnvironments?.length).toBe(7);

      const envMap = new Map(evidence.discoveredEnvironments?.map((e) => [e.id, e]));

      expect(envMap.get("hce-chatgpt")).toEqual({
        id: "hce-chatgpt",
        provider: "ChatGPT (Host 1)",
        status: "connected",
        category: "AI Host Runtime",
      });

      expect(envMap.get("hce-claude")).toEqual({
        id: "hce-claude",
        provider: "Claude Code",
        status: "discovered",
        category: "AI Host Runtime",
      });

      expect(envMap.get("hce-cursor")).toEqual({
        id: "hce-cursor",
        provider: "Cursor IDE",
        status: "discovered",
        category: "Developer Environment",
      });

      expect(envMap.get("hce-devin")).toEqual({
        id: "hce-devin",
        provider: "Devin",
        status: "discovered",
        category: "Autonomous Agent Host",
      });

      expect(envMap.get("con-github")).toEqual({
        id: "con-github",
        provider: "GitHub",
        status: "connected",
        category: "SaaS & VCS",
      });

      expect(envMap.get("con-salesforce")).toEqual({
        id: "con-salesforce",
        provider: "Salesforce",
        status: "connected",
        category: "CRM & Customer Truth",
      });

      expect(envMap.get("con-slack")).toEqual({
        id: "con-slack",
        provider: "Slack",
        status: "connected",
        category: "Communications & Alerts",
      });
    });
  });
});
