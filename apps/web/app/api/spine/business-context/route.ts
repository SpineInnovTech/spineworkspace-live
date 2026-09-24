/**
 * Business Context API — GET /api/spine/business-context
 *
 * Returns the Business Context projection for the authenticated user's
 * workspace. Calls the gateway's Spine Tools (get_goals, get_kpis,
 * get_signals, get_work) and assembles the canonical hierarchy:
 *
 *   WHAT MATTERS → Goals/Objectives/Priorities
 *   WHY IT MATTERS → KPIs/Targets/Impact
 *   CURRENT STATE → Canonical business state
 *   ATTENTION → Signals/Risks/Deviations
 *   WORK → Active work items
 *
 * When the gateway is not available (preview/dev mode), returns honest
 * empty state — never fabricated data.
 */

import { NextResponse } from "next/server";

export const runtime = "nodejs";

function gatewayOrigin(): string {
  return (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    "http://localhost:8786"
  );
}

async function callSpineTool(
  toolName: string,
  args: Record<string, unknown>,
  sessionToken?: string
): Promise<unknown> {
  const origin = gatewayOrigin();
  try {
    const res = await fetch(`${origin}/api/v1/mcp/tools/call`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {}),
      },
      body: JSON.stringify({ name: toolName, arguments: args }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const sessionToken =
    cookieHeader.match(/iw_session=([^;]+)/)?.[1] ??
    cookieHeader.match(/DS=([^;]+)/)?.[1] ??
    undefined;

  // Call all 5 Business Context Spine Tools in parallel
  const [goalsResult, kpisResult, signalsResult, workResult, evidenceResult] =
    await Promise.all([
      callSpineTool("get_goals", { limit: 10 }, sessionToken),
      callSpineTool("get_kpis", { limit: 10 }, sessionToken),
      callSpineTool("get_signals", { status: "all", limit: 10 }, sessionToken),
      callSpineTool("get_work", { status: "active", limit: 10 }, sessionToken),
      callSpineTool("get_evidence", { limit: 5 }, sessionToken),
    ]);

  // Extract data from tool results (MCP response format)
  const extractItems = (result: unknown, key: string): unknown[] => {
    if (!result || typeof result !== "object") return [];
    const r = result as Record<string, unknown>;
    const content = r.content;
    if (!Array.isArray(content)) return [];
    for (const block of content) {
      if (block && typeof block === "object" && "text" in block) {
        try {
          const parsed = JSON.parse((block as { text: string }).text);
          if (Array.isArray(parsed[key])) return parsed[key];
          if (Array.isArray(parsed.items)) return parsed.items;
        } catch {}
      }
    }
    return [];
  };

  const goals = extractItems(goalsResult, "goals");
  const kpis = extractItems(kpisResult, "kpis");
  const signals = extractItems(signalsResult, "signals");
  const work = extractItems(workResult, "work");
  const evidence = extractItems(evidenceResult, "evidence");

  return NextResponse.json({
    businessContext: {
      goals,
      kpis,
      signals,
      work,
      evidence,
    },
    counts: {
      goals: goals.length,
      kpis: kpis.length,
      signals: signals.length,
      work: work.length,
      evidence: evidence.length,
    },
    source: goals.length > 0 ? "spine" : "empty",
    note:
      goals.length > 0
        ? "Live data from Spine"
        : "Gateway not available or no data — showing honest empty state",
  });
}
