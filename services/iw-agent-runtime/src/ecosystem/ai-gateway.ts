import type { Env } from "../types";
import { withChat } from "../tracing";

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
  const targetModel: string =
    model ||
    (env.DEFAULT_CHAT_MODEL?.startsWith("@cf/") ? env.DEFAULT_CHAT_MODEL : null) ||
    CF_MODELS.PRIMARY;

  // Primary path: CF Workers AI binding (remote)
  // Fallback attempts below rely on automatic platform instrumentation for
  // their fetch/AI.run spans; only the primary invocation records payloads.
  if (env.AI) {
    try {
      const result = (await withChat(
        { model: targetModel, provider: "cloudflare-workers-ai", messages },
        () =>
          env.AI.run(targetModel as Parameters<typeof env.AI.run>[0], {
            messages,
            max_tokens: 1500,
          }),
        (res) => {
          const r = res as { response?: string; text?: string; choices?: any[] };
          const t = r.response || r.text || r.choices?.[0]?.message?.content || "";
          return t ? [{ role: "assistant", content: t }] : undefined;
        }
      )) as { response?: string; text?: string; choices?: any[] };

      const text =
        result.response || result.text || (result as any)?.choices?.[0]?.message?.content || "";
      if (text) return { reply: text, model: targetModel };
    } catch (primaryError: any) {
      console.error(
        `[AI Gateway] Primary model ${targetModel} via binding failed:`,
        primaryError.message
      );
      // Fallback 1: 8B fast model via binding
      if (targetModel !== CF_MODELS.FAST) {
        try {
          const fallback = (await env.AI.run(CF_MODELS.FAST, { messages, max_tokens: 1500 })) as {
            response?: string;
            text?: string;
          };
          const ft = fallback.response || fallback.text || "";
          if (ft) return { reply: ft, model: `${CF_MODELS.FAST} (fallback-1)` };
        } catch (f1: any) {
          console.error("[AI Gateway] Fallback-1 (8B) failed:", f1.message);
        }
      }
    }
  }

  // Fallback: Direct CF REST API (free tier, works in local dev without AI binding)
  // Uses CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_WORKERS_AI_TOKEN / CLOUDFLARE_API_TOKEN
  const accountId = (env as any).CLOUDFLARE_ACCOUNT_ID || (env as any).CF_ACCOUNT_ID;
  const token =
    (env as any).CLOUDFLARE_WORKERS_AI_TOKEN ||
    (env as any).CLOUDFLARE_API_TOKEN ||
    (env as any).CF_AI_GATEWAY_TOKEN;
  if (accountId && token) {
    for (const m of [targetModel, CF_MODELS.FAST]) {
      try {
        const resp = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${m}`,
          {
            method: "POST",
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
            body: JSON.stringify({ messages, max_tokens: 1500 }),
          }
        );
        const json: any = await resp.json();
        const txt =
          json?.result?.response ||
          json?.result?.choices?.[0]?.message?.content ||
          json?.result?.text ||
          "";
        if (txt && json.success !== false) return { reply: txt, model: `${m} (rest-free)` };
        console.error(`[AI Gateway] REST ${m} failed:`, JSON.stringify(json).slice(0, 300));
      } catch (e: any) {
        console.error(`[AI Gateway] REST ${m} error:`, e.message);
      }
      if (m === targetModel) continue;
    }
  }

  throw new Error(
    `AI_COMPLETION_ERROR: All CF Workers AI models failed (binding + REST). Ensure CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_WORKERS_AI_TOKEN are set.`
  );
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

  // Span covers stream establishment; delta consumption is traced by the
  // consumer's own spans (the stream outlives this callback).
  const stream = (await withChat(
    { model: targetModel, provider: "cloudflare-workers-ai", messages },
    () =>
      env.AI.run(targetModel as Parameters<typeof env.AI.run>[0], {
        messages,
        max_tokens: 1500,
        stream: true,
      })
  )) as ReadableStream<Uint8Array>;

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
