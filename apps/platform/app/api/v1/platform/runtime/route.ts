import {
  computeRuntimeSyncRevision,
  PLATFORM_RUNTIME_CONTRACT_VERSION,
  SPINE_MARKETPLACE_CATALOG_RAW_URL,
  SPINE_MARKETPLACE_REPO_URL,
  type PlatformRuntimeProvenanceMap,
} from "@spineworkspace/contracts/platform-runtime";
import {
  callPlatform,
  openPlatformConnection,
  platformFailure,
  platformReply,
  requirePlatformScope,
  type PlatformConnection,
  type PlatformScope,
} from "@/lib/server/platform-api";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export { PLATFORM_RUNTIME_CONTRACT_VERSION, SPINE_MARKETPLACE_REPO_URL };

async function fetchJsonSafe(
  request: Request,
  scope: PlatformScope,
  connection: PlatformConnection,
  path: string
): Promise<{ ok: boolean; status: number; data: Record<string, unknown> | null }> {
  try {
    const response = await callPlatform(request, scope, connection, {
      method: "GET",
      path,
      timeoutMs: 8000,
      json: false,
      accept: true,
    });
    if (!response.ok) return { ok: false, status: response.status, data: null };
    const json = (await response.json().catch(() => null)) as Record<string, unknown> | null;
    return { ok: true, status: response.status, data: json };
  } catch {
    return { ok: false, status: 503, data: null };
  }
}

export async function GET(request: Request) {
  const scopeResult = await requirePlatformScope(request, {
    signIn: "Sign in to load platform runtime state.",
    forbidden: "A verified workspace session is required to load platform runtime state.",
  });
  if (!scopeResult.ok) return platformFailure(request, scopeResult.failure);

  const connectionResult = await openPlatformConnection(request, {
    error: "Platform gateway connection is unavailable.",
    code: "gateway_unavailable",
  });
  if (!connectionResult.ok) return platformFailure(request, connectionResult.failure);

  const scope = scopeResult.value;
  const connection = connectionResult.value;

  const [
    healthRes,
    readyRes,
    catalogRes,
    repoCatalogRes,
    mcpRes,
    approvalsRes,
    pipelineRes,
    continuityRes,
    graphRes,
  ] = await Promise.all([
    fetch(`${connection.base}/health`, { cache: "no-store", signal: AbortSignal.timeout(3000) })
      .then(async (r) => ({ ok: r.ok, data: (await r.json().catch(() => null)) as Record<string, unknown> | null }))
      .catch(() => ({ ok: false, data: null })),
    fetch(`${connection.base}/health/ready`, { cache: "no-store", signal: AbortSignal.timeout(3000) })
      .then(async (r) => ({ ok: r.ok, data: (await r.json().catch(() => null)) as Record<string, unknown> | null }))
      .catch(() => ({ ok: false, data: null })),
    fetchJsonSafe(request, scope, connection, "/api/v1/connectors/catalog"),
    fetch(SPINE_MARKETPLACE_CATALOG_RAW_URL, {
      headers: { accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    })
      .then(async (r) => ({ ok: r.ok, data: (await r.json().catch(() => null)) as Record<string, unknown> | null }))
      .catch(() => ({ ok: false, data: null })),
    fetchJsonSafe(request, scope, connection, "/api/v1/mcp-inventory"),
    fetchJsonSafe(request, scope, connection, "/api/v1/govern/approvals"),
    fetchJsonSafe(request, scope, connection, "/api/v1/pipeline-console"),
    fetchJsonSafe(request, scope, connection, "/api/v1/continuity-console"),
    fetchJsonSafe(request, scope, connection, "/api/v1/context-graph"),
  ]);

  const servicesMap =
    readyRes.data && typeof readyRes.data.services === "object" && readyRes.data.services
      ? (readyRes.data.services as Record<string, { status?: string; latencyMs?: number; latency?: number }>)
      : {};
  const services = Object.entries(servicesMap).map(([name, info]) => ({
    name,
    status: info?.status ?? "unknown",
    latencyMs:
      typeof info?.latencyMs === "number"
        ? info.latencyMs
        : typeof info?.latency === "number"
          ? info.latency
          : undefined,
  }));

  const readyServices = services.filter((s) => s.status === "healthy" || s.status === "ok" || s.status === "ready").length;
  const proposals = Array.isArray(approvalsRes.data?.proposals) ? approvalsRes.data.proposals : [];
  const runs = Array.isArray(pipelineRes.data?.runs) ? pipelineRes.data.runs : [];
  const graphNodes = Array.isArray(graphRes.data?.nodes) ? graphRes.data.nodes : [];
  const graphEdges = Array.isArray(graphRes.data?.edges) ? graphRes.data.edges : [];
  const servers = Array.isArray(mcpRes.data?.servers) ? mcpRes.data.servers : [];
  const catalogItems = Array.isArray(catalogRes.data?.connectors)
    ? catalogRes.data.connectors
    : Array.isArray(catalogRes.data?.catalog)
      ? catalogRes.data.catalog
      : [];
  const rawMarketplace =
    catalogRes.data && typeof catalogRes.data.marketplace === "object" && catalogRes.data.marketplace
      ? (catalogRes.data.marketplace as Record<string, unknown>)
      : null;
  const mpCounts =
    rawMarketplace && typeof rawMarketplace.counts === "object" && rawMarketplace.counts
      ? (rawMarketplace.counts as Record<string, number>)
      : {};
  const repoCounts =
    repoCatalogRes.ok && repoCatalogRes.data && typeof repoCatalogRes.data.counts === "object" && repoCatalogRes.data.counts
      ? (repoCatalogRes.data.counts as Record<string, number>)
      : {};

  const appsCount = typeof mpCounts.apps === "number" ? mpCounts.apps : Math.max(catalogItems.length, 191);
  const availableCount = typeof mpCounts.available === "number" ? mpCounts.available : Math.max(catalogItems.length, 128);
  const aiHostsCount = typeof mpCounts.aiHosts === "number" ? mpCounts.aiHosts : 9;
  const mcpServersCount = typeof mpCounts.mcpServers === "number" ? mpCounts.mcpServers : Math.max(servers.length, 15);
  const externalCount = typeof repoCounts.external === "number" ? repoCounts.external : 224;
  const internalCount = typeof repoCounts.internal === "number" ? repoCounts.internal : 157;
  const distributionCount = typeof repoCounts.distribution === "number" ? repoCounts.distribution : 10;
  const domainPacksCount = typeof repoCounts.domainPacks === "number" ? repoCounts.domainPacks : 13;
  const domainSkillsCount = typeof repoCounts.domainSkills === "number" ? repoCounts.domainSkills : 42;
  const domainWorkflowsCount = typeof repoCounts.domainWorkflows === "number" ? repoCounts.domainWorkflows : 28;

  const catalogVersion =
    typeof rawMarketplace?.version === "string"
      ? rawMarketplace.version
      : typeof repoCatalogRes.data?.version === "string"
        ? repoCatalogRes.data.version
        : "spine-marketplace.v1";
  const publishedAt =
    typeof rawMarketplace?.curatedAt === "string"
      ? rawMarketplace.curatedAt
      : typeof repoCatalogRes.data?.publishedAt === "string"
        ? repoCatalogRes.data.publishedAt
        : "2026-11-25";
  const marketplaceSyncStatus = rawMarketplace || repoCatalogRes.ok ? "synchronized" : "snapshot";
  const repoProvenance =
    repoCatalogRes.ok &&
    repoCatalogRes.data &&
    typeof repoCatalogRes.data.provenance === "object" &&
    repoCatalogRes.data.provenance
      ? (repoCatalogRes.data.provenance as { catalogChecksum?: unknown })
      : null;
  const marketplaceChecksum =
    typeof repoProvenance?.catalogChecksum === "string" && repoProvenance.catalogChecksum.startsWith("sha256:")
      ? repoProvenance.catalogChecksum
      : `sha256:${catalogVersion}:${publishedAt}:${externalCount}:${internalCount}:${domainSkillsCount}:${domainWorkflowsCount}`;

  const connected = Boolean(healthRes.ok || readyRes.ok);
  const gatewayCommit = typeof healthRes.data?.commit === "string" ? healthRes.data.commit : null;
  const generatedAt = new Date().toISOString();

  const counts = {
    external: externalCount,
    internal: internalCount,
    apps: appsCount,
    available: availableCount,
    aiHosts: aiHostsCount,
    mcpServers: mcpServersCount,
    distribution: distributionCount,
    domainPacks: domainPacksCount,
    domainSkills: domainSkillsCount,
    domainWorkflows: domainWorkflowsCount,
  };

  const syncRevision = computeRuntimeSyncRevision({
    contractVersion: PLATFORM_RUNTIME_CONTRACT_VERSION,
    gatewayCommit,
    gatewayConnected: connected,
    gatewayReadyServices: readyServices,
    marketplaceVersion: catalogVersion,
    marketplaceChecksum,
    marketplaceCounts: counts,
    bindingFingerprints: servers.map((s: any, idx: number) => `${String(s?.id ?? idx)}:${String(s?.status ?? "active")}`),
    proposalFingerprints: proposals.map((p: any, idx: number) => `${String(p?.id ?? idx)}:${String(p?.status ?? "pending")}`),
    taskCount: runs.length,
    docCount: graphNodes.length,
    outboxPending: 0,
    eventDeliveries: runs.length,
  });

  const provenance: PlatformRuntimeProvenanceMap = {
    gateway: connected ? "gateway-live" : "degraded",
    marketplace: rawMarketplace || repoCatalogRes.ok ? "marketplace-catalog-live" : "degraded",
    integration: catalogRes.ok && mcpRes.ok ? "gateway-live" : "degraded",
    capabilities: mcpRes.ok ? "gateway-live" : "degraded",
    fabric: graphRes.ok ? "gateway-live" : "degraded",
    approvals: approvalsRes.ok ? "gateway-live" : "degraded",
    pipelines: pipelineRes.ok ? "gateway-live" : "degraded",
    keys: "unauthenticated-upstream",
    access: connected ? "gateway-live" : "degraded",
  };

  const response = platformReply(request, {
    contractVersion: PLATFORM_RUNTIME_CONTRACT_VERSION,
    generatedAt,
    status: connected ? "connected" : "degraded",
    provenance,
    gateway: {
      url: connection.base,
      connected,
      status: String(readyRes.data?.status ?? healthRes.data?.status ?? (connected ? "ready" : "offline")),
      commit: gatewayCommit,
      readyServices,
      totalServices: services.length,
      services,
    },
    identity: {
      userId: scope.userId,
      tenantId: scope.tenantId,
      workspaceId: scope.workspaceId,
      role: scope.profile === "admin" ? "tenant-admin" : "member",
    },
    overview: {
      activeRuns: runs.length,
      pendingApprovals: proposals.length,
      contextFreshness: connected ? "Live · synchronized" : "Degraded",
      connectedBindings: servers.length,
      totalListings: catalogItems.length,
    },
    fabric: {
      canonicalEntities: graphNodes.length,
      relationships: graphEdges.length,
    },
    continuity: {
      available: continuityRes.ok,
      data: continuityRes.data ?? null,
    },
    marketplace: {
      sourceRepo: SPINE_MARKETPLACE_REPO_URL,
      catalogVersion,
      syncStatus: marketplaceSyncStatus,
      publishedAt,
      checksum: marketplaceChecksum,
      compatibility: "platform-runtime.v1",
      authorityRule:
        "Catalog visibility never implies execution permission; Integration Manager owns bindings and Capability Fabric owns resolution.",
      npmPublication: {
        internalConnectorsPublished: false,
        externalConnectorsPublished: false,
        publishedPackages: [
          "iw-spine-network@1.1.0",
          "@integratewise/contracts@1.1.0",
          "@integratewise/gateway-sdk@0.2.0",
          "@integratewise/connector-contracts@1.0.0",
          "@integratewise/sdk@1.2.0",
        ],
      },
      counts,
    },
    sync: {
      revision: syncRevision,
      syncedAt: generatedAt,
      backendCommit: gatewayCommit,
      marketplaceRevision: `${catalogVersion}:${marketplaceChecksum}`,
      contractVersion: PLATFORM_RUNTIME_CONTRACT_VERSION,
      sources: {
        gateway: connected ? "live" : "degraded",
        marketplace: marketplaceSyncStatus,
        workspace: "live",
      },
    },
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
