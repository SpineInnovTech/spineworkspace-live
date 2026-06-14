import type { Env, EcosystemCallParams } from "../types";
import { gatewayChat } from "./ai-gateway";
import { aiSearch, conversationalSearch, contextFromHits } from "./ai-search";
import { emitTriageInput } from "./memory-pipeline";
import { mcpSearch, mcpToolCall } from "./mcp";
import { spineHealth, spineReadMemory, spineReadEngineering } from "./spine";

export async function retrieveContext(env: Env, tenantId: string, query: string) {
  const [aiHits, convHits, mcpHits] = await Promise.all([
    aiSearch(env, query, 6).catch(() => []),
    conversationalSearch(env, tenantId, query, 4).catch(() => []),
    mcpSearch(env, tenantId, query, 4).catch(() => []),
  ]);

  const all = [...convHits, ...aiHits, ...mcpHits];

  return {
    hits: all,
    context: contextFromHits(all),
    count: all.length,
    transports: {
      ai_search: env.KNOWLEDGE ? "KNOWLEDGE service binding" : "unavailable",
      conversational: env.CACHE ? "CACHE KV binding" : "unavailable",
      mcp: env.CONNECTOR ? "CONNECTOR service binding" : "unavailable",
    },
  };
}

export async function ecosystemCall(env: Env, call: EcosystemCallParams): Promise<unknown> {
  const tenantId = call.tenant_id || env.DEFAULT_TENANT_ID;

  switch (call.target) {
    case "intelligence":
    case "ai-gateway":
      return gatewayChat(
        env,
        (call.params?.messages as Array<{
          role: "system" | "user" | "assistant";
          content: string;
        }>) || [],
        call.params?.model as string
      );
    case "continuity":
    case "memory-pipeline": {
      const logParams = {
        session_id: String(call.params?.session_id || ""),
        agent_id: String(call.params?.agent_id || "twin-agent"),
        content: String(call.params?.content || ""),
        kind: (call.params?.kind as any) || "ai_chat",
      };
      return emitTriageInput(env, tenantId, logParams, Boolean(call.params?.sync));
    }
    case "mcp":
    case "connector":
      return mcpToolCall(env, tenantId, call.action || "", { ...(call.params || {}) });
    case "spine":
    case "pipeline":
      if (call.action === "health") return spineHealth(env);
      if (call.action === "read_memory")
        return spineReadMemory(env, tenantId, Number(call.params?.limit || 10));
      if (call.action === "read_engineering") return spineReadEngineering(env, tenantId);
      throw new Error(`Unknown spine action: ${call.action}`);
    case "ai-search":
      return retrieveContext(env, tenantId, String(call.params?.query || ""));
    default:
      throw new Error(`Unknown ecosystem target: ${call.target}`);
  }
}

export { gatewayChat, emitTriageInput, mcpToolCall };
