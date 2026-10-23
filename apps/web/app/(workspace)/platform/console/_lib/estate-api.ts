/**
 * Web operator-console client. Existing Platform and Gateway services own the
 * control APIs; the web server adapter verifies estate access before forwarding.
 * - ZERO fabricated fallback lists: render only genuine data returned by Gateway and Platform,
 *   with honest empty states when down or disconnected.
 * - ZERO invented fields: do not fabricate plans, regions, renamed tenants, emails, MFA claims,
 *   latencies, tool counts, or fake 'healthy' indicators when the APIs do not return them.
 * - Credentialed requests: send credentials: "include" and forward bearer tokens when present.
 */

import type {
  Organization,
  WorkspaceItem,
  PlatformUser,
  ConnectionInstance,
  McpServer,
  ServiceHealth,
  HealthStatus,
  Alert,
  PendingApproval,
  ApprovalState,
  ChangeEntry,
} from "./types";

// Browser calls only the authenticated, allowlisted server adapter.
const DIRECT_GATEWAY_URL = "the connected Gateway";
const DIRECT_PLATFORM_URL = "the platform service";
function getPlatformBase(): string { return "/api/estate/platform"; }
function getGatewayBase(): string { return "/api/estate/gateway"; }
function getAuthHeaders(): Record<string, string> { return { Accept: "application/json" }; }

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function asNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

async function fetchPlatformJson(path: string): Promise<unknown | null> {
  const res = await fetch(`${getPlatformBase()}${path}`, {
    cache: "no-store",
    credentials: "include",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error(res.status === 401 || res.status === 403 ? "Access denied." : "Console service unavailable.");
  return await res.json();

}

export interface ConsoleContext {
  organization?: string;
  workspace?: string;
  environment?: string;
}

/**
 * Header context from workspace discovery. Organization and workspace are the
 * returned identifiers. Environment is set only when discovery reports one.
 */
export async function getConsoleContext(): Promise<ConsoleContext> {
  const data = asRecord(await fetchPlatformJson("/workspace/discovery"));
  if (!data) return {};
  const tenant = asRecord(data.tenant);
  const workspace = asRecord(data.workspace);
  return {
    organization: asString(tenant?.name) ?? asString(data.tenantId),
    workspace: asString(workspace?.name) ?? asString(data.workspaceId),
    environment: asString(data.environment),
  };
}

function discoveryStatus(state: unknown): Organization["status"] | undefined {
  if (state === "ready") return "active";
  if (state === "degraded" || state === "pending") return "pending";
  if (state === "partial") return "inactive";
  return undefined;
}

function connectedCount(data: Record<string, unknown>): number | undefined {
  const nested = asRecord(asRecord(data.data)?.connectors);
  if (typeof nested?.connected === "number") return nested.connected;
  const direct = data.connectors;
  if (Array.isArray(direct)) return direct.length > 0 ? direct.length : undefined;
  const record = asRecord(direct);
  return typeof record?.connected === "number" ? record.connected : undefined;
}

const HEALTH_VALUES = new Set(["healthy", "degraded", "critical", "unknown", "maintenance"]);
const RISK_VALUES = new Set(["low", "medium", "high", "critical"]);
const ENTITY_STATUS = new Set(["active", "inactive", "pending", "suspended", "archived"]);

const SERVICE_DISPLAY_NAMES: Record<string, string> = {
  connector: "Connected Ecosystem & Sync (services/connector)",
  pipeline: "Pipeline & Canonical Writer (services/pipeline)",
  intelligence: "Intelligence Runtime & Agents (services/intelligence)",
  knowledge: "Knowledge Context Engine (services/knowledge)",
  bff: "Workspace BFF & Workflow Runtime (services/bff)",
  "webhook-ingress": "Webhook Ingress & Real-time Broadcaster",
  "hub-controller": "Hub Controller & Orchestration",
  "folder-watcher": "Local Folder Watcher",
};

export interface EstateOverviewData {
  metrics: {
    label: string;
    value: string;
    status: "excellent" | "good" | "fair" | "poor" | "critical";
  }[];
  alerts: Alert[];
  recentChanges: ChangeEntry[] | null;
}

/**
 * Fetch estate overview & health metrics from live Gateway and Platform probes
 */
export async function getEstateOverview(): Promise<EstateOverviewData> {
  let isGatewayLive = false;
  let isGatewayDegraded = false;
  let isPlatformLive = false;
  let isPlatformAuthRequired = false;

  const gwBase = getGatewayBase();
  const pfBase = getPlatformBase();

  // 1. Probe Gateway: handle both 200 (ready) and 503 (degraded)
  try {
    const res = await fetch(`${gwBase}/health/ready`, {
      cache: "no-store",
      credentials: "include",
      headers: getAuthHeaders(),
    });
    if (res.status === 200 || res.status === 503) {
      const data = await res.json().catch(() => null);
      if (data && typeof data === "object") {
        isGatewayLive = true;
        isGatewayDegraded = asRecord(data)?.status === "degraded" || res.status === 503;
      }
    } else {
      const hRes = await fetch(`${gwBase}/health`, {
        cache: "no-store",
        credentials: "include",
      });
      if (hRes.ok) isGatewayLive = true;
    }
  } catch {
    try {
      const hRes = await fetch(`${gwBase}/health`, {
        cache: "no-store",
        credentials: "include",
      });
      if (hRes.ok) isGatewayLive = true;
    } catch {
      isGatewayLive = false;
    }
  }

  // 2. Probe Platform
  try {
    const pRes = await fetch(`${pfBase}/workspace/discovery`, {
      cache: "no-store",
      credentials: "include",
      headers: getAuthHeaders(),
    });
    if (pRes.ok) {
      isPlatformLive = true;
    } else if (pRes.status === 401) {
      isPlatformLive = true;
      isPlatformAuthRequired = true;
    }
  } catch {
    isPlatformLive = false;
  }

  // 3. Query live downstream datasets without fallbacks
  const [connections, servers, approvals, users] = await Promise.all([
    getConnectors(),
    getMcpServers(),
    getPendingApprovals(),
    getUsers(),
  ]);

  const metrics = [
    {
      label: "API Gateway Availability",
      value: isGatewayLive
        ? isGatewayDegraded
          ? "Degraded (HTTP 503)"
          : "Operational (Online)"
        : "Offline (Unreachable)",
      status: isGatewayLive
        ? isGatewayDegraded
          ? ("fair" as const)
          : ("excellent" as const)
        : ("critical" as const),
    },
    {
      label: "Platform Control Plane",
      value: !isPlatformLive
        ? "Unavailable"
        : isPlatformAuthRequired
          ? "Auth Required (401)"
          : "Online",
      status: !isPlatformLive
        ? ("critical" as const)
        : isPlatformAuthRequired
          ? ("fair" as const)
          : ("excellent" as const),
    },
    {
      label: "Connected Ecosystem",
      value: isPlatformLive
        ? isPlatformAuthRequired
          ? "Session Required"
          : `${connections.length} Active Connection${connections.length === 1 ? "" : "s"}`
        : "Unavailable",
      status: !isPlatformLive || isPlatformAuthRequired
        ? ("fair" as const)
        : connections.length > 0
          ? ("excellent" as const)
          : ("fair" as const),
    },
    {
      label: "Spine Network MCP",
      value: isPlatformLive
        ? isPlatformAuthRequired
          ? "Session Required"
          : `${servers.length} Registered Server${servers.length === 1 ? "" : "s"}`
        : "Unavailable",
      status: !isPlatformLive || isPlatformAuthRequired
        ? ("fair" as const)
        : servers.length > 0
          ? ("excellent" as const)
          : ("fair" as const),
    },
    {
      label: "Pending Consequential Approvals",
      value: isGatewayLive ? `${approvals.length} Pending` : "Unavailable",
      status: approvals.length > 0 ? ("fair" as const) : ("excellent" as const),
    },
    {
      label: "Signed-in Session",
      value: users.length > 0 ? `${users.length} Signed in` : "No session",
      status: users.length > 0 ? ("excellent" as const) : ("fair" as const),
    },
  ];

  const observedAt = new Date().toISOString();
  const alerts: Alert[] = [];

  if (!isGatewayLive) {
    alerts.push({
      id: "alt-gw-offline",
      severity: "critical",
      title: "API Gateway Unreachable",
      description: `Cannot reach Gateway at ${DIRECT_GATEWAY_URL}. Ensure services/gateway is running.`,
      service: "API Gateway",
      triggeredAt: observedAt,
      status: "firing",
    });
  } else if (isGatewayDegraded) {
    alerts.push({
      id: "alt-gw-degraded",
      severity: "warning",
      title: "API Gateway Degraded",
      description: "One or more downstream services failed readiness probes.",
      service: "API Gateway",
      triggeredAt: observedAt,
      status: "firing",
    });
  }

  if (!isPlatformLive) {
    alerts.push({
      id: "alt-pf-offline",
      severity: "critical",
      title: "Platform Control Plane Offline",
      description: `Cannot reach Platform control APIs at ${DIRECT_PLATFORM_URL}.`,
      service: "apps/platform",
      triggeredAt: observedAt,
      status: "firing",
    });
  } else if (isPlatformAuthRequired) {
    alerts.push({
      id: "alt-pf-auth-required",
      severity: "warning",
      title: "Platform Authentication Required",
      description: "Sign in with a verified platform operator session.",
      service: "apps/platform",
      triggeredAt: observedAt,
      status: "firing",
    });
  }

  if (approvals.length > 0) {
    alerts.push({
      id: "alt-approvals-pending",
      severity: "warning",
      title: `${approvals.length} Consequential Proposal${approvals.length === 1 ? "" : "s"} Pending`,
      description: "Mutating actions prepared by AI Twins require human founder approval before execution.",
      service: "Governance",
      triggeredAt: observedAt,
      status: "firing",
    });
  }

  if (isGatewayLive && !isGatewayDegraded && isPlatformLive && !isPlatformAuthRequired) {
    alerts.push({
      id: "alt-sync-ok",
      severity: "info",
      title: "Estate Control Plane Synchronized",
      description: `Live connection established to Gateway (${DIRECT_GATEWAY_URL}) and Platform (${DIRECT_PLATFORM_URL}).`,
      service: "Control Plane",
      triggeredAt: observedAt,
      status: "resolved",
    });
  }

  // No verified change-history integration currently exists.
  const recentChanges = null;

  return { metrics, alerts, recentChanges };
}

/**
 * Fetch tenant organizations from Gateway / Platform discovery
 * Returns only genuine organization records; rejects unavailable or denied reads.
 */
export async function getOrganizations(): Promise<Organization[]> {
  const data = asRecord(await fetchPlatformJson("/workspace/discovery"));
  const tenantId = asString(data?.tenantId);
  if (!data || !tenantId) return [];
  const tenant = asRecord(data.tenant);
  const entitlement = asString(data.entitlement);
  return [
    {
      id: tenantId,
      name: asString(tenant?.name) ?? tenantId,
      slug: tenantId,
      plan: entitlement && entitlement !== "unknown" ? entitlement : undefined,
      status: discoveryStatus(data.state),
      tenantCount: asNumber(data.tenantCount),
      createdAt: asString(data.createdAt),
      region: asString(data.region),
    },
  ];

}

/**
 * Fetch platform users & active operators from session
 * Returns only genuine authenticated identity; rejects unavailable or denied reads.
 */
export async function getUsers(): Promise<PlatformUser[]> {
  const data = asRecord(await fetchPlatformJson("/auth/session"));
  const userId = asString(data?.userId);
  if (!data || data.authenticated !== true || !userId) return [];
  const reportedStatus = asString(data.status);
  return [
    {
      id: userId,
      email: asString(data.email) ?? (userId.includes("@") ? userId : undefined),
      name: asString(data.name) ?? userId,
      role: asString(data.profile) ?? asString(data.role),
      status: reportedStatus && ENTITY_STATUS.has(reportedStatus)
        ? (reportedStatus as PlatformUser["status"])
        : undefined,
      orgId: asString(data.tenantId),
      lastSeen: asString(data.lastSeen),
      mfaEnabled: typeof data.mfaEnabled === "boolean" ? data.mfaEnabled : undefined,
      identityProvider: asString(data.via),
    },
  ];

}

/**
 * Fetch estate operational status & downstream service health from Gateway /health/ready
 * Preserves 503 degraded responses; never fabricates P50/P99 or uptime constants.
 */
function serviceProbe(svc: Record<string, unknown>): ServiceHealth | null {
  const name = asString(svc.name);
  if (!name) return null;
  const httpStatus = asNumber(svc.status);
  let status: HealthStatus = "unknown";
  if (svc.healthy === true) status = "healthy";
  else if (httpStatus !== undefined && httpStatus >= 500) status = "critical";
  else if (svc.healthy === false) status = "degraded";
  const error = asString(svc.error);
  return {
    service: SERVICE_DISPLAY_NAMES[name] ?? name,
    status,
    sampleMs: asNumber(svc.latency_ms),
    detail: error ?? (httpStatus !== undefined ? `HTTP ${httpStatus}` : undefined),
  };
}

export async function getEstateStatus(): Promise<ServiceHealth[]> {
  const gwBase = getGatewayBase();
  const pfBase = getPlatformBase();

  try {
    const res = await fetch(`${gwBase}/health/ready`, {
      cache: "no-store",
      credentials: "include",
      headers: getAuthHeaders(),
    });

    // Accept both 200 (ready) and 503 (degraded) without discarding payload.
    if (res.status === 200 || res.status === 503) {
      const data = asRecord(await res.json().catch(() => null));
      if (data) {
        const isGwDegraded = data.status === "degraded" || res.status === 503;
        const results: ServiceHealth[] = [
          {
            service: "API Gateway (services/gateway)",
            status: isGwDegraded ? "degraded" : "healthy",
            detail: `HTTP ${res.status}`,
          },
        ];

        if (Array.isArray(data.services)) {
          for (const svc of data.services) {
            const row = serviceProbe(asRecord(svc) ?? {});
            if (row) results.push(row);
          }
        }

        try {
          const pRes = await fetch(`${pfBase}/workspace/discovery`, {
            cache: "no-store",
            credentials: "include",
            headers: getAuthHeaders(),
          });
          results.push({
            service: "Platform Control Plane (apps/platform - port 3002)",
            status: pRes.ok ? "healthy" : pRes.status === 401 ? "degraded" : "critical",
            detail: `HTTP ${pRes.status}`,
          });
        } catch {
          results.push({
            service: "Platform Control Plane (apps/platform - port 3002)",
            status: "critical",
            detail: "Unreachable",
          });
        }

        return results;
      }
    }
  } catch {
    // Gateway is completely offline
  }

  throw new Error("Console status unavailable or access denied.");
}

/**
 * Fetch workspaces from Gateway / Platform discovery
 * Returns only genuine discovered workspaces; rejects unavailable or denied reads.
 */
export async function getWorkspaces(): Promise<WorkspaceItem[]> {
  const data = asRecord(await fetchPlatformJson("/workspace/discovery"));
  const workspaceId = asString(data?.workspaceId);
  if (!data || !workspaceId) return [];
  const workspace = asRecord(data.workspace);
  return [
    {
      id: workspaceId,
      tenantId: asString(data.tenantId),
      name: asString(workspace?.name) ?? workspaceId,
      status: discoveryStatus(data.state),
      profile: asString(data.profile),
      connectedConnectors: connectedCount(data),
      createdAt: asString(data.createdAt),
    },
  ];

}

/**
 * Fetch shared connections from apps/platform connection control
 * Returns only genuine connections; rejects unavailable or denied reads.
 */
function connectionKey(row: Record<string, unknown>): string | undefined {
  const id = asString(row.id) ?? asString(row.connectionId);
  if (id) return id;
  const provider = asString(row.provider);
  const tenantId = asString(row.tenantId);
  if (provider && tenantId) return `${tenantId}:${provider}`;
  return provider;
}

export async function getConnectors(): Promise<ConnectionInstance[]> {
  const data = asRecord(await fetchPlatformJson("/connections"));
  if (!data || !Array.isArray(data.connections)) return [];
  return data.connections.flatMap((entry) => {
    const row = asRecord(entry);
    if (!row) return [];
    const provider = asString(row.provider);
    const id = connectionKey(row);
    if (!provider || !id) return [];
    const status = asString(row.status) ?? "unknown";
    const health = status === "connected" ? "healthy" : status === "error" ? "unhealthy" : "unknown";
    return [
      {
        id,
        connectorId: provider,
        connectorName: asString(row.name) ?? provider,
        tenantId: asString(row.tenantId),
        tenantName: asString(row.tenantName),
        status,
        health,
        lastSync: asString(row.connectedAt),
        errorMessage: asString(row.errorMessage) ?? asString(row.error),
      },
    ];
  });

}

/**
 * Fetch MCP servers & tool exposure from apps/platform
 * Returns only genuine servers from manifest; rejects unavailable or denied reads.
 */
export async function getMcpServers(): Promise<McpServer[]> {
  const data = asRecord(await fetchPlatformJson("/connectors/mcp-pool"));
  if (!data || !Array.isArray(data.servers)) return [];
  return data.servers.flatMap((entry) => {
    const server = asRecord(entry);
    const id = asString(server?.id);
    if (!server || !id) return [];
    const reportedHealth = asString(server.health);
    return [
      {
        id,
        name: asString(server.name) ?? id,
        type: asString(server.category),
        status: server.enabled === true ? "active" : server.enabled === false ? "inactive" : undefined,
        health:
          reportedHealth && HEALTH_VALUES.has(reportedHealth)
            ? (reportedHealth as McpServer["health"])
            : undefined,
        toolCount: Array.isArray(server.tools) ? server.tools.length : undefined,
        activeConnections: asNumber(server.activeConnections),
        lastHeartbeat: asString(server.lastHeartbeat),
        version: asString(server.version),
      },
    ];
  });

}

/**
 * Fetch pending consequential proposals awaiting founder approval from Gateway intelligence/govern
 * Returns genuine proposal rows or []; never fabricates sample approvals.
 */
function approvalState(status: unknown): ApprovalState | undefined {
  if (status === "approved") return "approved";
  if (status === "rejected" || status === "denied") return "denied";
  if (status === "pending" || status === "pending_review") return "pending";
  if (status === "expired") return "expired";
  return undefined;
}

function proposalRisk(row: Record<string, unknown>): PendingApproval["risk"] | undefined {
  const raw = asString(row.risk) ?? asString(row.risk_level) ?? asString(row.signal_severity);
  return raw && RISK_VALUES.has(raw) ? (raw as PendingApproval["risk"]) : undefined;
}

function mapProposal(entry: unknown): PendingApproval | null {
  const row = asRecord(entry);
  const id = asString(row?.id) ?? asString(row?.proposal_id);
  if (!row || !id) return null;
  return {
    id,
    title: asString(row.title) ?? asString(row.action_description) ?? asString(row.action_type),
    description:
      asString(row.description) ??
      asString(row.detail) ??
      asString(row.reasoning_summary) ??
      asString(row.reasoning),
    requestedBy: asString(row.requested_by) ?? asString(row.agent_id),
    requestedAt: asString(row.requested_at) ?? asString(row.created_at),
    capability: asString(row.capability) ?? asString(row.target_capability) ?? asString(row.action_type),
    risk: proposalRisk(row),
    confidence: asNumber(row.confidence),
    state: approvalState(row.status),
    tenantId: asString(row.tenant_id),
  };
}

export async function getPendingApprovals(): Promise<PendingApproval[]> {
  const gwBase = getGatewayBase();

  const res = await fetch(`${gwBase}/api/v1/intelligence/proposals?status=pending_review`, {
    cache: "no-store",
    credentials: "include",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Approval service unavailable.");
  const json = await res.json();
  const record = asRecord(json);
  const list = Array.isArray(record?.data) ? record.data : Array.isArray(json) ? json : [];
  return list.flatMap((entry) => {
    const row = mapProposal(entry);
    return row ? [row] : [];
  });

}

/**
 * Submit founder decision (approve or deny) on a pending consequential proposal.
 * Routes to Gateway intelligence/govern.
 */
export async function decideProposal(
  id: string,
  decision: "approved" | "denied",
  reviewNotes?: string
): Promise<{ success: boolean; error?: string }> {
  const gwBase = getGatewayBase();
  const endpoint = decision === "approved" ? "approve" : "reject";
  const note = reviewNotes?.trim();
  const body = note ? { review_notes: note } : {};

  try {
    const res = await fetch(
      `${gwBase}/api/v1/intelligence/proposals/${encodeURIComponent(id)}/${endpoint}`,
      {
        method: "POST",
        cache: "no-store",
        credentials: "include",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    if (res.ok) {
      return { success: true };
    }
    const errJson = await res.json().catch(() => null);
    return { success: false, error: asString(asRecord(errJson)?.error) || `HTTP ${res.status}` };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to reach gateway" };
  }
}
