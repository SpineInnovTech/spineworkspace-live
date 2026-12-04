#!/usr/bin/env node
/**
 * Chooses the models for a Claude Code run on OpenRouter, so that nothing in the
 * session asks for a Claude model unless the user picks one.
 *
 * stdout: KEY=VALUE lines the bin script exports. They set the main model and
 *         point every Claude Code model tier (opus, sonnet, haiku, fable, the
 *         small background model, subagents) at an OpenRouter choice, with a
 *         name for each so /model shows what it really is.
 * stderr: one line saying what was chosen and why.
 * exit 1: nothing can run (no credits and no free requests left today).
 *
 * Main model, first match wins:
 *   1. IW_MODEL (or IW_FALLBACK_MODEL), used as given.
 *   2. No OpenRouter credits: openrouter/free.
 *   3. Otherwise openrouter/auto-code, OpenRouter's Auto Router for coding agents.
 */
import { pathToFileURL } from "node:url";

export const DEFAULT_MODEL = "openrouter/auto-code";
export const FREE_MODEL = "openrouter/free";
export const DEFAULT_API_BASE = "https://openrouter.ai/api";

/** What each Claude Code tier becomes when the account has credits. */
export const PAID_TIERS = {
  OPUS: { model: "openrouter/auto-code", name: "Auto Code (OpenRouter router)", description: "Routes each request to a cost-effective coding model" },
  SONNET: { model: "openrouter/pareto-code", name: "Pareto Code (OpenRouter router)", description: "Strong coding models ranked by coding benchmarks" },
  HAIKU: { model: "deepseek/deepseek-v4.1-flash-1017", name: "DeepSeek V4.1 Flash", description: "Low-cost fixed model; also used for background tasks" },
  FABLE: { model: FREE_MODEL, name: "Free router (OpenRouter)", description: "Free models only; daily request cap" },
};

const FREE_TIER = { model: FREE_MODEL, name: "Free router (OpenRouter)", description: "No OpenRouter credits: free models only" };

export function apiBase(env = process.env) {
  return String(env.IW_OPENROUTER_API_BASE || DEFAULT_API_BASE).replace(/\/+$/, "");
}

async function getJson(env, fetchImpl, path) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const response = await fetchImpl(`${apiBase(env)}${path}`, {
      headers: { Authorization: `Bearer ${env.OPENROUTER_API_KEY ?? ""}` },
      signal: controller.signal,
    });
    if (!response.ok) return new Error(`${path} answered HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    return new Error(`${path} failed: ${error?.name === "AbortError" ? "timed out" : (error?.message ?? error)}`);
  } finally {
    clearTimeout(timer);
  }
}

/** Remaining OpenRouter credits in USD, or an Error explaining why it is unknown. */
export async function remainingCredits(env = process.env, fetchImpl = fetch) {
  const body = await getJson(env, fetchImpl, "/v1/credits");
  if (body instanceof Error) return body;
  const total = Number(body?.data?.total_credits);
  const used = Number(body?.data?.total_usage);
  if (!Number.isFinite(total) || !Number.isFinite(used)) return new Error("/v1/credits returned no totals");
  return total - used;
}

/**
 * Today's free-model allowance, or null when unknown. OpenRouter allows 50 free
 * requests a day until $10 of credits have been bought (1,000 after); the count
 * resets at 00:00 UTC.
 */
export async function freeQuota(env = process.env, fetchImpl = fetch) {
  const body = await getJson(env, fetchImpl, "/v1/key");
  if (body instanceof Error) return null;
  const quota = body?.data?.free_model_daily_requests;
  const remaining = Number(quota?.remaining);
  const limit = Number(quota?.limit);
  return Number.isFinite(remaining) && Number.isFinite(limit) ? { remaining, limit } : null;
}

const isFree = (model) => model === FREE_MODEL || model.endsWith(":free");

export async function pickModel(env = process.env, fetchImpl = fetch) {
  const forced = String(env.IW_MODEL ?? env.IW_FALLBACK_MODEL ?? "").trim();
  const credits = await remainingCredits(env, fetchImpl);
  const noCredits = !(credits instanceof Error) && credits <= 0;
  const tiers = noCredits ? { OPUS: FREE_TIER, SONNET: FREE_TIER, HAIKU: FREE_TIER, FABLE: FREE_TIER } : PAID_TIERS;

  let model;
  let notice;
  if (forced) {
    model = forced;
    notice = `Using ${forced} (your choice).`;
    if (noCredits && !isFree(forced)) notice += " This account has no OpenRouter credits, so it will answer 402 unless it is free.";
  } else if (credits instanceof Error) {
    model = DEFAULT_MODEL;
    notice = `Could not read OpenRouter credits (${credits.message}); using ${DEFAULT_MODEL}. If it answers 402, run again with IW_MODEL=${FREE_MODEL}.`;
  } else if (noCredits) {
    const quota = await freeQuota(env, fetchImpl);
    if (quota && quota.remaining <= 0) {
      return {
        model: null,
        tiers,
        notice: `This OpenRouter account has no credits and today's free-model requests are used up (${quota.limit}/${quota.limit}; they reset at 00:00 UTC). Buy credits to continue now: $10 or more also raises the free allowance to 1,000 a day.`,
      };
    }
    model = FREE_MODEL;
    const left = quota ? ` ${quota.remaining} of ${quota.limit} free requests left today; each model turn uses one.` : "";
    notice = `This OpenRouter account has no credits, so paid models would answer 402: using ${FREE_MODEL} for everything.${left} Buy credits to use ${DEFAULT_MODEL}.`;
  } else {
    model = DEFAULT_MODEL;
    notice = `Using ${DEFAULT_MODEL} ($${credits.toFixed(2)} OpenRouter credit left). /model lists the other routed choices.`;
  }
  return { model, tiers, notice };
}

/** The environment that makes Claude Code use these models and no Claude model. */
export function assignments({ model, tiers }) {
  const lines = [`IW_MAIN_MODEL=${model}`, `ANTHROPIC_MODEL=${model}`, `CLAUDE_CODE_SUBAGENT_MODEL=${model}`];
  for (const [tier, choice] of Object.entries(tiers)) {
    lines.push(`ANTHROPIC_DEFAULT_${tier}_MODEL=${choice.model}`);
    lines.push(`ANTHROPIC_DEFAULT_${tier}_MODEL_NAME=${choice.name}`);
    lines.push(`ANTHROPIC_DEFAULT_${tier}_MODEL_DESCRIPTION=${choice.description}`);
  }
  lines.push(`ANTHROPIC_SMALL_FAST_MODEL=${tiers.HAIKU.model}`);
  return lines;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const picked = await pickModel();
  process.stderr.write(`[iw-fallback] ${picked.notice}\n`);
  if (!picked.model) process.exit(1);
  process.stdout.write(`${assignments(picked).join("\n")}\n`);
}
