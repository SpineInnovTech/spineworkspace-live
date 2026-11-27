#!/usr/bin/env node
/**
 * Picks the OpenRouter model for a fallback run and says why on stderr.
 * stdout carries only the model id, so the bin script can capture it.
 *
 * Order, first match wins:
 *   1. IW_FALLBACK_MODEL, when set: used as given, no network call.
 *   2. The account has no credits left: openrouter/free (paid models answer HTTP 402).
 *   3. Otherwise: openrouter/auto-code, OpenRouter's Auto Router for coding agents.
 * If the credit check itself fails, the default is kept and the failure is said out loud.
 */
import { pathToFileURL } from "node:url";

export const DEFAULT_MODEL = "openrouter/auto-code";
export const FREE_MODEL = "openrouter/free";
export const DEFAULT_API_BASE = "https://openrouter.ai/api";

export function apiBase(env = process.env) {
  return String(env.IW_OPENROUTER_API_BASE || DEFAULT_API_BASE).replace(/\/+$/, "");
}

/** Remaining OpenRouter credits in USD, or an Error explaining why it is unknown. */
export async function remainingCredits(env = process.env, fetchImpl = fetch) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const response = await fetchImpl(`${apiBase(env)}/v1/credits`, {
      headers: { Authorization: `Bearer ${env.OPENROUTER_API_KEY ?? ""}` },
      signal: controller.signal,
    });
    if (!response.ok) return new Error(`credit check answered HTTP ${response.status}`);
    const body = await response.json();
    const total = Number(body?.data?.total_credits);
    const used = Number(body?.data?.total_usage);
    if (!Number.isFinite(total) || !Number.isFinite(used)) return new Error("credit check returned no totals");
    return total - used;
  } catch (error) {
    return new Error(`credit check failed: ${error?.name === "AbortError" ? "timed out" : (error?.message ?? error)}`);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Today's free-model request allowance from GET /v1/key, or null when unknown.
 * OpenRouter allows 50 free-model requests a day until $10 of credits have been
 * bought (1,000 after); the count resets at 00:00 UTC.
 */
export async function freeQuota(env = process.env, fetchImpl = fetch) {
  try {
    const response = await fetchImpl(`${apiBase(env)}/v1/key`, {
      headers: { Authorization: `Bearer ${env.OPENROUTER_API_KEY ?? ""}` },
    });
    if (!response.ok) return null;
    const quota = (await response.json())?.data?.free_model_daily_requests;
    const remaining = Number(quota?.remaining);
    const limit = Number(quota?.limit);
    return Number.isFinite(remaining) && Number.isFinite(limit) ? { remaining, limit } : null;
  } catch {
    return null;
  }
}

export async function pickModel(env = process.env, fetchImpl = fetch) {
  const forced = String(env.IW_FALLBACK_MODEL ?? "").trim();
  if (forced) return { model: forced, notice: `Using IW_FALLBACK_MODEL=${forced}.` };

  const remaining = await remainingCredits(env, fetchImpl);
  if (remaining instanceof Error) {
    return {
      model: DEFAULT_MODEL,
      notice: `Could not read OpenRouter credits (${remaining.message}); using ${DEFAULT_MODEL}. If it answers 402, run again with IW_FALLBACK_MODEL=${FREE_MODEL}.`,
    };
  }
  if (remaining <= 0) {
    const quota = await freeQuota(env, fetchImpl);
    if (quota && quota.remaining <= 0) {
      return {
        model: null,
        notice: `This OpenRouter account has no credits and today's free-model requests are used up (${quota.limit}/${quota.limit}; they reset at 00:00 UTC). Buy credits to continue now: $10 or more also raises the free allowance to 1,000 a day.`,
      };
    }
    const left = quota ? ` ${quota.remaining} of ${quota.limit} free requests left today; each model turn uses one.` : "";
    return {
      model: FREE_MODEL,
      notice: `This OpenRouter account has no credits, so paid models would answer 402: using ${FREE_MODEL} (free models only).${left} Buy credits to use ${DEFAULT_MODEL}.`,
    };
  }
  return { model: DEFAULT_MODEL, notice: `Using ${DEFAULT_MODEL} ($${remaining.toFixed(2)} OpenRouter credit left).` };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { model, notice } = await pickModel();
  process.stderr.write(`[iw-fallback] ${notice}\n`);
  if (!model) process.exit(1);
  process.stdout.write(`${model}\n`);
}
