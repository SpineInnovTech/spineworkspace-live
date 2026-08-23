import type { Env } from "../types";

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
 * Primary chat completion using Cloudflare Workers AI directly.
 *
 * Model selection order:
 *   1. model param (explicit override)
 *   2. env.DEFAULT_CHAT_MODEL (wrangler.toml var)
 *   3. CF_MODELS.PRIMARY (hardcoded fallback)
 *
 * No OpenRouter. All inference runs on the CF edge via the AI binding.
 */
export async function gatewayChat(
  env: Env,
  messages: ChatMessage[],
  model?: string
): Promise<{ reply: string; model: string }> {
  if (!env.AI) {
    throw new Error("AI binding is not configured — ensure [ai] binding = 'AI' in wrangler.toml");
  }

  const targetModel: string =
    model ||
    (env.DEFAULT_CHAT_MODEL?.startsWith("@cf/") ? env.DEFAULT_CHAT_MODEL : null) ||
    CF_MODELS.PRIMARY;

  // Primary path: CF Workers AI
  try {
    const result = (await env.AI.run(targetModel as Parameters<typeof env.AI.run>[0], {
      messages,
      max_tokens: 1500,
    })) as { response?: string; text?: string };

    return {
      reply: result.response || result.text || "",
      model: targetModel,
    };
  } catch (primaryError: any) {
    console.error(`[AI Gateway] Primary model ${targetModel} failed:`, primaryError.message);

    // Fallback 1: 8B fast model
    if (targetModel !== CF_MODELS.FAST) {
      try {
        const fallback = (await env.AI.run(CF_MODELS.FAST, { messages, max_tokens: 1500 })) as {
          response?: string;
          text?: string;
        };
        return {
          reply: fallback.response || fallback.text || "",
          model: `${CF_MODELS.FAST} (fallback-1)`,
        };
      } catch (f1: any) {
        console.error("[AI Gateway] Fallback-1 (8B) failed:", f1.message);
      }
    }

    throw new Error(
      `AI_COMPLETION_ERROR: All CF Workers AI models failed. Last: ${primaryError.message}`
    );
  }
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

  const targetModel: string =
    model ||
    (env.DEFAULT_CHAT_MODEL?.startsWith("@cf/") ? env.DEFAULT_CHAT_MODEL : null) ||
    CF_MODELS.PRIMARY;

  const stream = (await env.AI.run(targetModel as Parameters<typeof env.AI.run>[0], {
    messages,
    max_tokens: 1500,
    stream: true,
  })) as ReadableStream<Uint8Array>;

  return stream;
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
