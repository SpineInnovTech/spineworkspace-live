import type { Env, TwinContext } from "./types";

const TWIN_SCOPES = ["memory", "entity", "evidence", "knowledge", "capabilities"] as const;

async function resolveSecretString(raw: unknown): Promise<string> {
  if (typeof raw === "string") return raw;
  if (raw && typeof (raw as { get?: unknown }).get === "function") {
    return (raw as { get(): Promise<string> }).get();
  }
  return "";
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

/**
 * Twin Orient reads ActiveContextBundle through Gateway context:fetch.
 * Direct MCP / D1 / Neon / Vectorize reads are not Twin's assembly path.
 */
export async function buildTwinContext(env: Env, tenantId: string): Promise<TwinContext> {
  const now = new Date();
  const tid = tenantId.trim();
  if (!tid) {
    throw new Error("TENANT_REQUIRED: Twin has no verified tenant binding");
  }

  const principalId = (env.TWIN_SERVICE_PRINCIPAL_ID ?? "").trim();
  if (!principalId) {
    throw new Error("PRINCIPAL_REQUIRED: Twin has no verified service principal");
  }
  if (!env.GATEWAY) {
    throw new Error("GATEWAY_REQUIRED: Twin context assembly goes through Gateway");
  }

  const gatewayAuth = await resolveSecretString(env.GATEWAY_CONNECTOR_AUTH_SECRET);
  if (!gatewayAuth) {
    throw new Error("TWIN_GATEWAY_AUTH_UNAVAILABLE");
  }

  const response = await env.GATEWAY.fetch(
    new Request("http://gateway/internal/v1/twin/context:fetch", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-iw-gateway-auth": gatewayAuth,
        "x-tenant-id": tid,
      },
      body: JSON.stringify({
        tenantId: tid,
        requestedScopes: [...TWIN_SCOPES],
        returnState: { purpose: "twin_observe" },
      }),
    })
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`CONTEXT_FETCH_FAILED: Gateway returned ${response.status} ${detail.slice(0, 200)}`);
  }

  const assembled = asRecord(await response.json());
  const memory = asRecord(assembled.memory);
  const evidence = asRecord(assembled.evidence);
  const knowledge = asRecord(assembled.knowledge);
  const capabilities = asArray(assembled.capabilities);
  const freshness = asRecord(assembled.freshness);

  const timeTriggers = [];
  const hour = now.getHours();
  const lastBrief = await env.CACHE?.get("last_morning_brief");
  if (hour === 7 && (!lastBrief || !isToday(lastBrief))) {
    timeTriggers.push({ type: "morning_brief", reason: "7am schedule" });
  }

  return {
    timestamp: now.toISOString(),
    assembled,
    memory,
    signals: asArray(evidence.signals ?? assembled.signals),
    proposals: capabilities.filter((item) => asRecord(item).role === "agent_proposal"),
    spineChanges: assembled.canonicalSpine ?? assembled.entityContext ?? {},
    operationsHealth: {
      continuity_sessions: freshness.continuity_sessions ?? 0,
      pipeline_status: freshness.status ?? assembled.formation ?? "unknown",
    },
    timeTriggers,
    vectorSearch: asArray(knowledge.items ?? knowledge.results),
  };
}

function isToday(isoString: string): boolean {
  const d = new Date(isoString);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}
