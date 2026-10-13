/**
 * The Agent runtime's provider-neutral LLM port.
 *
 * Route IDs are semantic. OpenRouter's free router is the bootstrap default,
 * not a product identity: hosts, MCP tools, Twin and agents never receive a
 * provider binding as authority. Explicit CF models remain an adapter choice.
 * There is NO silent cross-provider fallback and no AI-issued approval.
 */
import type { Env } from "../types";
import { withChat } from "../tracing";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/** Adapter-only legacy Cloudflare identifiers, not allowed in semantic intents. */
export const CF_MODELS = {
  PRIMARY: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  FAST: "@cf/meta/llama-3.1-8b-instruct",
  REASONING: "@cf/deepseek-ai/deepseek-r1-distill-qwen-32b",
  FUNCTION: "@cf/mistral/mistral-nemo-instruct-2407",
  CODE: "@cf/qwen/qwen2.5-coder-32b-instruct",
} as const;
export type CFModel = (typeof CF_MODELS)[keyof typeof CF_MODELS];

export const FREE_INTELLIGENCE_MODEL = "openrouter/free";
const ROUTE_ALIASES = new Set(["iw-fast", "iw-think", "iw-deep", "iw-triage-free", "fast", "strong"]);

/** Resolve only semantic aliases or explicitly approved adapter model selections. */
export function resolveIntelligenceModel(configured?: string): string {
  if (!configured || ROUTE_ALIASES.has(configured)) return FREE_INTELLIGENCE_MODEL;
  return configured;
}

async function completion(env: Env, messages: ChatMessage[], model: string, stream: boolean): Promise<Response> {
  if (!env.OPENROUTER_API_KEY) {
    throw new Error("MODEL_ROUTE_UNAVAILABLE: OpenRouter binding is not configured");
  }
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 1500,
      stream,
    }),
  });
  if (!response.ok) throw new Error(`MODEL_ROUTE_UNAVAILABLE: OpenRouter HTTP ${response.status}`);
  return response;
}

export async function gatewayChat(
  env: Env,
  messages: ChatMessage[],
  model?: string
): Promise<{ reply: string; model: string }> {
  const resolved = resolveIntelligenceModel(model ?? env.DEFAULT_CHAT_MODEL);
  if (resolved.startsWith("@cf/")) {
    if (!env.AI) throw new Error("MODEL_ROUTE_UNAVAILABLE: requested Workers AI adapter is unavailable");
    const result = (await withChat(
      { model: resolved, provider: "cloudflare-workers-ai", messages },
      () => env.AI.run(resolved as Parameters<typeof env.AI.run>[0], { messages, max_tokens: 1500 })
    )) as { response?: string; text?: string; choices?: Array<{message?: {content?: string}}> };
    const reply = result.response ?? result.text ?? result.choices?.[0]?.message?.content;
    if (!reply) throw new Error("MODEL_ROUTE_UNAVAILABLE: empty model response");
    return {reply, model: resolved};
  }

  const result = await withChat(
    {model: resolved, provider: "openrouter", messages},
    async () => {
      const response = await completion(env, messages, resolved, false);
      return await response.json() as {
        model?: string;
        choices?: Array<{ message?: { content?: string | null } }>;
      };
    }
  );
  const reply = result.choices?.[0]?.message?.content;
  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error("MODEL_ROUTE_UNAVAILABLE: no text response from selected model");
  }
  return {reply, model: result.model ?? resolved};
}

export async function gatewayChatStream(
  env: Env,
  messages: ChatMessage[],
  model?: string
): Promise<ReadableStream<Uint8Array>> {
  const resolved = resolveIntelligenceModel(model ?? env.DEFAULT_CHAT_MODEL);
  if (resolved.startsWith("@cf/")) {
    if (!env.AI) throw new Error("MODEL_ROUTE_UNAVAILABLE: requested Workers AI adapter is unavailable");
    return await withChat(
      { model: resolved, provider: "cloudflare-workers-ai", messages },
      () => env.AI.run(resolved as Parameters<typeof env.AI.run>[0], {
        messages, max_tokens: 1500, stream: true,
      })
    ) as ReadableStream<Uint8Array>;
  }
  const response = await completion(env, messages, resolved, true);
  if (!response.body) throw new Error("MODEL_ROUTE_UNAVAILABLE: stream unavailable");
  // OpenRouter's body is SSE; downstream consumers must parse SSE chunks.
  return response.body;
}

/**
 * Embedding generation — used by AI Search and semantic memory retrieval.
 */
export async function gatewayEmbed(
  env: Env,
  text: string | string[]
): Promise<{ embeddings: number[][] }> {
  if (!env.AI) {
    throw new Error("AI binding is not configured");
  }

  const input = Array.isArray(text) ? text : [text];
  const result = (await env.AI.run("@cf/baai/bge-base-en-v1.5", {
    text: input,
  })) as { data: number[][] };

  return { embeddings: result.data };
}
