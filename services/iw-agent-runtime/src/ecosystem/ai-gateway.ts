import type { Env } from "../types";
import { chatComplete, parseModelId } from "./model-router";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/**
 * CF Workers AI model catalogue — all models available via the AI binding.
 * Primary: llama-3.3-70b-instruct-fp8-fast (best speed/quality on CF edge).
 * Fallback chain: 70b → 8b → deepseek-r1.
 * No OpenRouter. No external providers.
 */
export const CF_MODELS = {
  /** Fast 70B — primary reasoning model for Twin and intelligence agents */
  PRIMARY: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  /** Lightweight 8B — low-latency, signal triage, draft generation */
  FAST: "@cf/meta/llama-3.1-8b-instruct",
  /** DeepSeek R1 distilled — structured reasoning, spine analysis */
  REASONING: "@cf/deepseek-ai/deepseek-r1-distill-qwen-32b",
  /** Mistral Nemo — function-calling, tool use, MCP orchestration */
  FUNCTION: "@cf/mistral/mistral-nemo-instruct-2407",
  /** Qwen 2.5 — code generation, engineering assistant */
  CODE: "@cf/qwen/qwen2.5-coder-32b-instruct",
} as const;

export type CFModel = (typeof CF_MODELS)[keyof typeof CF_MODELS];

/**
 * Primary chat completion — provider-agnostic.
 *
 * Delegates to the model router, which honors the requested model whatever its
 * provider (`@cf/…` → Cloudflare Workers AI; `openrouter/…`, `anthropic/…`,
 * `openai/…`, `x-ai/…` → OpenRouter) with an explicit, reported fallback chain.
 * The previous CF-only path silently ignored any non-`@cf/` DEFAULT_CHAT_MODEL;
 * that override is gone.
 */
export async function gatewayChat(
  env: Env,
  messages: ChatMessage[],
  model?: string
): Promise<{ reply: string; model: string }> {
  const { reply, model: served } = await chatComplete(env, messages, model);
  return { reply, model: served };
}

/**
 * Streaming chat completion — returns an AsyncIterable of text deltas.
 * Used by the Twin agent for real-time response streaming.
 */
export async function gatewayChatStream(
  env: Env,
  messages: ChatMessage[],
  model?: string
): Promise<ReadableStream<Uint8Array>> {
  if (!env.AI) {
    throw new Error("AI binding is not configured");
  }

  const requested = model || env.DEFAULT_CHAT_MODEL || CF_MODELS.PRIMARY;
  const { provider, model: resolved } = parseModelId(requested);

  // Cloudflare Workers AI streams natively.
  if (provider === "cloudflare") {
    return (await env.AI.run(resolved as Parameters<typeof env.AI.run>[0], {
      messages,
      max_tokens: 1500,
      stream: true,
    })) as ReadableStream<Uint8Array>;
  }

  // Non-CF providers: complete via the router, then emit as a single chunk so
  // callers keep one streaming contract regardless of provider.
  const { reply } = await chatComplete(env, messages, requested);
  return new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(reply));
      controller.close();
    },
  });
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
