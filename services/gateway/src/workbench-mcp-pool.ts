/**
 * Read-only MCP Pool evidence for the human Workbench.
 * GET /api/v1/workbench/mcp-pool — frontend-safe; no invoke, no pool API keys.
 */

import type {
  WorkbenchMcpPoolEvidence,
  SpineNetworkMcpConfigSummary,
  DiscoveredEnvironmentSummary,
} from "@spineworkspace/contracts";
import { SPINE_NETWORK_RATIFIED_TOOLS } from "@spineworkspace/contracts";

export interface WorkbenchMcpPoolEnv {
  MCP_POOL?: Fetcher;
  MCP_POOL_API_KEY?: string;
}

export interface WorkbenchMcpPoolScope {
  tenantId?: string;
  organizationId?: string;
  clientId?: string;
  accountId?: string | null;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function fetchPoolJson(
  env: WorkbenchMcpPoolEnv,
  path: string
): Promise<Record<string, unknown> | null> {
  if (!env.MCP_POOL) return null;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (env.MCP_POOL_API_KEY) {
    headers.Authorization = `Bearer ${env.MCP_POOL_API_KEY}`;
  }
  try {
    const res = await env.MCP_POOL.fetch(`https://mcp-pool.internal${path}`, { headers });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function resolveWorkbenchMcpPoolEvidence(
  env: WorkbenchMcpPoolEnv,
  scope?: WorkbenchMcpPoolScope
): Promise<WorkbenchMcpPoolEvidence> {
  const [healthPayload, capabilitiesPayload] = await Promise.all([
    fetchPoolJson(env, "/health"),
    fetchPoolJson(env, "/capabilities"),
  ]);

  const healthData = (healthPayload?.data ?? healthPayload) as Record<string, unknown> | undefined;
  const poolHealthy =
    healthPayload?.success === true ||
    (typeof healthData?.healthy === "number" && healthData.healthy > 0) ||
    healthData?.status === "ok";

  const capData = (capabilitiesPayload?.data ?? capabilitiesPayload) as
    | {
        capabilities?: Array<{ capability?: string; serviceId?: string } | string>;
        services?: Array<{ id?: string; name?: string; healthy?: boolean } | Record<string, unknown>>;
      }
    | undefined;

  const rawCaps = capData?.capabilities ?? [];
  const capabilities = rawCaps.map((entry) => {
    if (typeof entry === "string") return { capability: entry };
    return {
      capability: entry.capability ?? "unknown",
      serviceId: entry.serviceId,
    };
  });

  const rawServices = capData?.services ?? [];
  const services = rawServices.map((entry) => {
    if (typeof entry === "object" && entry && "id" in entry) {
      const s = entry as { id?: string; name?: string; healthy?: boolean };
      return { id: s.id ?? "unknown", name: s.name, healthy: s.healthy };
    }
    const manifest = entry as { id?: string; name?: string };
    return { id: manifest.id ?? "unknown", name: manifest.name };
  });

  const tenantId = scope?.tenantId || "default";
  const organizationId = scope?.organizationId || tenantId;
  const clientId = scope?.clientId || "workbench-client";
  const accountId = scope?.accountId ?? null;

  const spineNetworkMcp: SpineNetworkMcpConfigSummary = {
    key: "spinenetworkMCP",
    endpoint: "https://mcp.spineworkspace.com",
    requiredEnv: [
      "SPINEWORKSPACE_MCP_URL",
      "SPINEWORKSPACE_TENANT_ID",
      "SPINEWORKSPACE_ORGANIZATION_ID",
      "SPINEWORKSPACE_CLIENT_ID",
    ],
    optionalEnv: ["SPINEWORKSPACE_ACCOUNT_ID"],
    tenantId,
    organizationId,
    clientId,
    accountId,
    ratifiedToolCount: SPINE_NETWORK_RATIFIED_TOOLS.length,
  };

  const discoveredEnvironments: readonly DiscoveredEnvironmentSummary[] = [
    { id: "hce-chatgpt", provider: "ChatGPT (Host 1)", status: "connected", category: "AI Host Runtime" },
    { id: "hce-claude", provider: "Claude Code", status: "discovered", category: "AI Host Runtime" },
    { id: "hce-cursor", provider: "Cursor IDE", status: "discovered", category: "Developer Environment" },
    { id: "hce-devin", provider: "Devin", status: "discovered", category: "Autonomous Agent Host" },
    { id: "con-github", provider: "GitHub", status: "connected", category: "SaaS & VCS" },
    { id: "con-salesforce", provider: "Salesforce", status: "connected", category: "CRM & Customer Truth" },
    { id: "con-slack", provider: "Slack", status: "connected", category: "Communications & Alerts" },
  ];

  return {
    version: "workbench-mcp-pool-evidence.v1",
    generatedAt: new Date().toISOString(),
    poolHealthy: Boolean(poolHealthy),
    services,
    capabilities,
    spineNetworkMcp,
    ratifiedTools: SPINE_NETWORK_RATIFIED_TOOLS,
    discoveredEnvironments,
  };
}

export async function routeWorkbenchMcpPoolRequest(
  request: Request,
  env: WorkbenchMcpPoolEnv,
  context?: WorkbenchMcpPoolScope
): Promise<Response | null> {
  const path = new URL(request.url).pathname;
  if (path !== "/api/v1/workbench/mcp-pool") return null;
  if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);

  if (!env.MCP_POOL) {
    return json({ error: "mcp_pool_unavailable" }, 503);
  }

  const scope: WorkbenchMcpPoolScope = {
    tenantId: request.headers.get("x-tenant-id") || context?.tenantId || undefined,
    organizationId:
      request.headers.get("x-organization-id") ||
      request.headers.get("x-org-id") ||
      context?.organizationId ||
      undefined,
    clientId: request.headers.get("x-client-id") || context?.clientId || undefined,
    accountId: request.headers.get("x-account-id") || context?.accountId || undefined,
  };

  try {
    return json(await resolveWorkbenchMcpPoolEvidence(env, scope));
  } catch {
    return json({ error: "mcp_pool_read_failed" }, 502);
  }
}
