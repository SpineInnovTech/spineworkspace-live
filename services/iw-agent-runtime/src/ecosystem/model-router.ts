/**
 * Provider-agnostic model router.
 *
 * IntegrateWise is model- and provider-agnostic. A model id is namespaced
 * `provider/model` and routed to the right backend behind ONE interface:
 *
 *   - `@cf/...`        → Cloudflare Workers AI (env.AI, free, no key)
 *   - `openrouter/...` → OpenRouter (strip the prefix)
 *   - anything else    → OpenRouter (itself a multi-provider aggregator, so
 *                        `anthropic/claude-…`, `openai/gpt-…`, `x-ai/grok-…`
 *                        all resolve without a provider name in app logic)
 *
 * Selection is config-driven (requested → env.DEFAULT_CHAT_MODEL → CF primary)
 * with an EXPLICIT, reported fallback chain — never a silent substitution.
 * Provider names never leak into caller code; the key is a secret binding.
 */
import type { Env } from "../types";
import { CF_MODELS } from "./ai-gateway";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export type Provider = "cloudflare" | "openrouter";

/** Namespaced `provider/model` → concrete { provider, model }. */
export function parseModelId(id: string | undefined): { provider: Provider; model: string } {
  if (!id) return { provider: "cloudflare", model: CF_MODELS.PRIMARY };
  if (id.startsWith("@cf/")) return { provider: "cloudflare", model: id };
  if (id.startsWith("openrouter/")) {
    return { provider: "openrouter", model: id.slice("openrouter/".length) };
  }
  // Bare `anthropic/…`, `openai/…`, `x-ai/…` etc. go through OpenRouter.
  return { provider: "openrouter", model: id };
}

async function resolveSecret(v?: string | { get(): Promise<string> }): Promise<string | undefined> {
  if (!v) return undefined;
  return typeof v === "string" ? v : await v.get();
}

async function cfChat(env: Env, model: string, messages: ChatMessage[]): Promise<string> {
  // Required only on the Cloudflare path: an OpenRouter-only deployment has no
  // AI binding and must still complete.
  if (!env.AI) {
    throw new Error("AI binding is not configured — ensure [ai] binding = 'AI' in wrangler.toml");
  }
  const r = (await env.AI.run(model, { messages, max_tokens: 1500 })) as {
    response?: string;
    text?: string;
  };
  return r.response || r.text || "";
}

async function openrouterChat(env: Env, model: string, messages: ChatMessage[]): Promise<string> {
  const key = await resolveSecret(env.OPENROUTER_API_KEY);
  if (!key) throw new Error("OPENROUTER_API_KEY not configured");
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages, max_tokens: 1500 }),
  });
  if (!res.ok) {
    throw new Error(`OpenRouter ${res.status}: ${await res.text()}`);
  }
  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return data.choices?.[0]?.message?.content ?? "";
}

async function callProvider(
  env: Env,
  provider: Provider,
  model: string,
  messages: ChatMessage[]
): Promise<string> {
  return provider === "cloudflare"
    ? cfChat(env, model, messages)
    : openrouterChat(env, model, messages);
}

/** Ordered, de-duplicated fallback chain: requested → env default → CF primary → CF fast. */
export function buildFallbackChain(env: Env, requestedModel?: string): string[] {
  const chain: string[] = [];
  for (const candidate of [
    requestedModel,
    env.DEFAULT_CHAT_MODEL,
    CF_MODELS.PRIMARY,
    CF_MODELS.FAST,
  ]) {
    if (candidate && !chain.includes(candidate)) chain.push(candidate);
  }
  return chain;
}

/**
 * Provider-agnostic chat completion. Returns the served model + provider so no
 * substitution is ever silent (the previous code silently forced CF Llama).
 */
export async function chatComplete(
  env: Env,
  messages: ChatMessage[],
  requestedModel?: string
): Promise<{ reply: string; model: string; provider: Provider }> {
  const chain = buildFallbackChain(env, requestedModel);
  let lastError: unknown;
  for (let i = 0; i < chain.length; i++) {
    const { provider, model } = parseModelId(chain[i]);
    try {
      const reply = await callProvider(env, provider, model, messages);
      return { reply, model: i === 0 ? chain[i] : `${chain[i]} (fallback-${i})`, provider };
    } catch (err) {
      lastError = err;
      console.error(`[model-router] ${chain[i]} failed:`, (err as Error)?.message);
    }
  }
  throw new Error(
    `AI_COMPLETION_ERROR: all providers failed. Last: ${(lastError as Error)?.message}`
  );
}
