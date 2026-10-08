import type { Env, TwinContext } from "./types";

// MCP tool invocation envelope
function mcpInvoke(tenantId: string, toolName: string, args: Record<string, unknown>) {
  return {
    request_id: `twin-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    actor: {
      tenant_id: tenantId,
      user_id: "twin-orchestrator",
      roles: ["Admin"] as const,
    },
    tool: {
      name: toolName,
      arguments: args,
    },
  };
}

// Service binding headers (cf-worker = internal trust assertion)
const SERVICE_HEADERS = {
  "cf-worker": "twin-orchestrator",
};

interface MCPResponse<T> {
  [key: string]: T;
}

export async function buildTwinContext(env: Env, tenantId: string): Promise<TwinContext> {
  const now = new Date();
  const tid = tenantId.trim();
  if (!tid) {
    throw new Error("TENANT_REQUIRED: Twin has no verified tenant binding");
  }

  // Parallel queries to infrastructure (Twin only reads)
  const [memory, signals, proposals, spineHealth, continuityState, vectorSearch] =
    await Promise.all([
      // Query MCP: org memory search via /invoke
      env.MCP_CONNECTOR.fetch(
        new Request("http://internal/invoke", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-tenant-id": tid, ...SERVICE_HEADERS },
          body: JSON.stringify(mcpInvoke(tid, "memory.search_org", { tenant_id: tid, limit: 20 })),
        })
      )
        .then((r) => r.json() as Promise<MCPResponse<any[]>>)
        .catch(() => ({ results: [] })),

      // Query MCP: pending signals via /invoke
      env.MCP_CONNECTOR.fetch(
        new Request("http://internal/invoke", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-tenant-id": tid, ...SERVICE_HEADERS },
          body: JSON.stringify(
            mcpInvoke(tid, "spine.list_signals", { tenant_id: tid, status: "pending", limit: 50 })
          ),
        })
      )
        .then((r) => r.json() as Promise<MCPResponse<any[]>>)
        .catch(() => ({ signals: [] })),

      // Query MCP: active proposals via /invoke
      env.MCP_CONNECTOR.fetch(
        new Request("http://internal/invoke", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-tenant-id": tid, ...SERVICE_HEADERS },
          body: JSON.stringify(
            mcpInvoke(tid, "spine.list_proposals", { tenant_id: tid, status: "pending", limit: 20 })
          ),
        })
      )
        .then((r) => r.json() as Promise<MCPResponse<any[]>>)
        .catch(() => ({ proposals: [] })),

      // Query Pipeline: spine health / recent changes
      env.PIPELINE.fetch(
        new Request("http://internal/v1/spine/health", {
          method: "GET",
          headers: { "x-tenant-id": tid, ...SERVICE_HEADERS },
        })
      )
        .then((r) => r.json() as Promise<Record<string, unknown>>)
        .catch(() => ({ status: "unknown" })),

      // Query Continuity: session state
      env.CONTINUITY.fetch(
        new Request("http://internal/v1/state", {
          method: "GET",
          headers: { "x-tenant-id": tid, ...SERVICE_HEADERS },
        })
      )
        .then((r) => r.json() as Promise<Record<string, unknown>>)
        .catch(() => ({ sessions: 0 })),

      // Vector semantic search over memory/knowledge (new)
      (async () => {
        if (!env.VECTORIZE_INDEX) return { matches: [] };
        try {
          const query = "recent changes pending objectives strategic decisions";
          // Embed query using Workers AI
          if (!env.AI) return { matches: [] };
          const embeddingResponse = await env.AI.run("@cf/baai/bge-base-en-v1.5", {
            text: [query],
          });
          // Handle Workers AI response structure
          const embedding = embeddingResponse as any;
          const vector = embedding?.data?.[0] || new Array(768).fill(0);
          const results = await env.VECTORIZE_INDEX.query(vector, {
            topK: 10,
            returnMetadata: true,
          });
          return { matches: results?.matches || [] };
        } catch {
          return { matches: [] };
        }
      })(),
    ]);

  // Determine time-based triggers
  const timeTriggers = [];
  const hour = now.getHours();
  const lastBrief = await env.TWIN_KV?.get("last_morning_brief");

  if (hour === 7 && (!lastBrief || !isToday(lastBrief))) {
    timeTriggers.push({ type: "morning_brief", reason: "7am schedule" });
  }

  // Check for stale items (older than 24h)
  const signalsData = signals as { signals?: any[] };
  const pendingItems = (signalsData.signals || []).filter((s: any) => {
    const age = now.getTime() - new Date(s.created_at).getTime();
    return age > 24 * 60 * 60 * 1000;
  });

  if (pendingItems.length > 0) {
    timeTriggers.push({
      type: "staleness_review",
      count: pendingItems.length,
      reason: "Items pending > 24h",
    });
  }

  return {
    timestamp: now.toISOString(),
    memory,
    signals: signalsData.signals || [],
    proposals: (proposals as { proposals?: any[] }).proposals || [],
    spineChanges: spineHealth,
    operationsHealth: {
      continuity_sessions: (continuityState as { sessions?: number }).sessions || 0,
      pipeline_status: (spineHealth as { status?: string }).status,
    },
    timeTriggers,
    vectorSearch: (vectorSearch as { matches?: any[] }).matches || [],
  };
}

function isToday(isoString: string): boolean {
  const d = new Date(isoString);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}
