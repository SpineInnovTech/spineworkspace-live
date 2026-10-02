import Supermemory from "supermemory";
import type { SearchMemoriesResponse } from "supermemory/resources/search";
import type { Env } from "../types";

const CONTAINER_TAG_MAX = 100;

/** SpineWorkspace per-user memory scope: one containerTag per tenant + user pair. */
export function buildTwinContainerTag(tenantId: string, userId: string): string {
  const sanitize = (value: string) => value.replace(/[^a-zA-Z0-9_-]/g, "_");
  const tag = `sw:tenant_${sanitize(tenantId)}:user_${sanitize(userId)}`;
  return tag.length <= CONTAINER_TAG_MAX ? tag : tag.slice(0, CONTAINER_TAG_MAX);
}

function createClient(env: Env): Supermemory | null {
  const apiKey = env.SUPERMEMORY_API_KEY;
  if (!apiKey) return null;
  return new Supermemory({ apiKey });
}

function formatMemoryResults(results: SearchMemoriesResponse.Result[]): string {
  const lines: string[] = [];
  for (const result of results) {
    const text = result.memory || result.chunk;
    if (!text) continue;
    lines.push(`- ${text.trim()}`);
  }
  if (!lines.length) return "";
  return `=== SUPERMEMORY (cross-session Twin recall) ===\n${lines.join("\n")}`;
}

export interface TwinMemorySearchResult {
  context: string;
  count: number;
}

/** POST /v4/search — recall extracted facts for this Twin user before answering. */
export async function searchTwinMemories(
  env: Env,
  tenantId: string,
  userId: string,
  query: string,
  limit = 8
): Promise<TwinMemorySearchResult> {
  const client = createClient(env);
  if (!client) return { context: "", count: 0 };

  try {
    const response = await client.search({
      q: query,
      containerTag: buildTwinContainerTag(tenantId, userId),
      limit,
      searchMode: "memories",
      rerank: true,
    });

    const results = response.results ?? [];
    return {
      context: formatMemoryResults(results),
      count: results.length,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn("[Supermemory] search failed:", message);
    return { context: "", count: 0 };
  }
}

export interface TwinProfileResult {
  staticFacts: string[];
  dynamicFacts: string[];
  context: string;
}

const SUPERMEMORY_API_BASE = "https://api.supermemory.ai";

/**
 * POST /v4/profile — static + dynamic profile for this Twin user.
 * Uses REST directly: SDK 4.25.4 has no profile method yet (lands in v5);
 * switch to `client.profile()` when the SDK is upgraded.
 */
export async function getTwinProfile(
  env: Env,
  tenantId: string,
  userId: string
): Promise<TwinProfileResult> {
  const apiKey = env.SUPERMEMORY_API_KEY;
  if (!apiKey) return { staticFacts: [], dynamicFacts: [], context: "" };

  try {
    const response = await fetch(`${SUPERMEMORY_API_BASE}/v4/profile`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ containerTag: buildTwinContainerTag(tenantId, userId) }),
    });
    if (!response.ok) {
      console.warn(`[Supermemory] profile fetch failed: ${response.status}`);
      return { staticFacts: [], dynamicFacts: [], context: "" };
    }

    const data = (await response.json()) as {
      profile?: { static?: string[]; dynamic?: string[] };
    };
    const staticFacts = data.profile?.static ?? [];
    const dynamicFacts = data.profile?.dynamic ?? [];
    if (!staticFacts.length && !dynamicFacts.length) {
      return { staticFacts, dynamicFacts, context: "" };
    }

    const lines = ["=== SUPERMEMORY PROFILE (learned user context) ==="];
    if (staticFacts.length) {
      lines.push("Long-term facts:");
      lines.push(...staticFacts.slice(0, 10).map((fact) => `- ${fact}`));
    }
    if (dynamicFacts.length) {
      lines.push("Recent context:");
      lines.push(...dynamicFacts.slice(0, 5).map((fact) => `- ${fact}`));
    }
    return { staticFacts, dynamicFacts, context: lines.join("\n") };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn("[Supermemory] profile fetch failed:", message);
    return { staticFacts: [], dynamicFacts: [], context: "" };
  }
}

export interface TwinTurnIngestParams {
  sessionId: string;
  userMessage: string;
  assistantReply: string;
  turnId: string;
}

/** POST /v3/documents (taskType memory) — persist each Twin exchange for future recall. */
export async function ingestTwinTurn(
  env: Env,
  tenantId: string,
  userId: string,
  params: TwinTurnIngestParams
): Promise<{ id?: string; status?: string } | null> {
  const client = createClient(env);
  if (!client) return null;

  try {
    const response = await client.add({
      content: `User: ${params.userMessage}\n\nTwin: ${params.assistantReply}`,
      containerTag: buildTwinContainerTag(tenantId, userId),
      taskType: "memory",
      customId: `twin-turn-${params.turnId}`,
      metadata: {
        session_id: params.sessionId,
        kind: "twin_session",
        tenant_id: tenantId,
        user_id: userId,
      },
    });
    return { id: response.id, status: response.status };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn("[Supermemory] ingest failed:", message);
    return null;
  }
}
