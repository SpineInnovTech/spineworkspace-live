/**
 * L1/L2 → L3 (Open WebUI Twin Workbench) handoff.
 *
 * L3 is the canonical Twin surface: chat, voice, and Agent Zero execution
 * live inside Open WebUI. L1 passes entity context; L2 passes insight context.
 * Both write to sessionStorage so the OWUI tab can read the same handoff envelope.
 */

export const TWIN_OWUI_BASE_URL =
  (import.meta.env.VITE_TWIN_OWUI_URL as string | undefined)?.replace(/\/$/, "") ||
  "https://twin.integratewise.ai";

/**
 * OPERATIONS / FIRST-WIN TWIN (general startup ops on IW)
 * --------------------------------------------------------
 * Set VITE_TWIN_OWUI_URL=https://twin.operations.integratewise.ai (or pass at runtime)
 * to target the dedicated ops-branded L3 Twin instance.
 *
 * This is the surface for running the company's own operations (CS, TAM, daily signals,
 * triage, account health, etc.) on top of IW — the "IW on IW first win".
 *
 * Current production L3 (full Open WebUI + Agent Zero + voice) is at
 * https://twin.integratewise.ai (Hostinger).
 *
 * To make twin.operations.integratewise.ai resolve and serve the Twin:
 *   1. Add custom domain in CF for the subdomain (or a Worker with route).
 *   2. Either point Hostinger site to it, or deploy a thin CF Worker that
 *      redirects/passes the handoff params (iw_context, iw_prompt, etc.) to
 *      the real Twin while injecting ops context from Spine/MCP.
 *
 * When the ops Twin is live, it must read context exclusively via MCP →
 * Spine (no direct tool calls), per the ideal operating state.
 *
 * See: CONTINUITY_BRIDGE_DEPLOYMENT_STATUS.md and MCP_ADK docs.
 */

export type TwinHandoffSource = "l1" | "l2" | "insight" | "sidebar" | "command";

export interface TwinHandoffContext {
  entityId?: string;
  entityType?: string;
  entityName?: string;
  domain?: string;
  /** Pre-filled user message or /command for OWUI */
  prompt?: string;
  /** Insight title when launched from L2 popup */
  insightTitle?: string;
  source?: TwinHandoffSource;
  l1Path?: string;
  /** Founder personal mode: include personal_memory + preferences */
  personal?: boolean;
  /** Specific personal categories to surface (preference, behavior, context, decision) */
  personalCategories?: string[];
}

const HANDOFF_STORAGE_KEY = "iw_twin_handoff_v1";

export function writeTwinHandoffContext(ctx: TwinHandoffContext): TwinHandoffContext {
  const envelope: TwinHandoffContext & { writtenAt: string } = {
    ...ctx,
    l1Path: ctx.l1Path ?? (typeof window !== "undefined" ? window.location.pathname : undefined),
    writtenAt: new Date().toISOString(),
  };
  try {
    sessionStorage.setItem(HANDOFF_STORAGE_KEY, JSON.stringify(envelope));
  } catch {
    /* quota / private mode */
  }
  return envelope;
}

export function readTwinHandoffContext(): (TwinHandoffContext & { writtenAt?: string }) | null {
  try {
    const raw = sessionStorage.getItem(HANDOFF_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as TwinHandoffContext & { writtenAt?: string };
  } catch {
    return null;
  }
}

function buildContextToken(ctx: TwinHandoffContext): string | undefined {
  if (ctx.entityId && ctx.entityId !== "current") {
    const type = ctx.entityType || "entity";
    return `entity:${type}:${ctx.entityId}`;
  }
  return undefined;
}

function buildHandoffEnvelope(ctx: TwinHandoffContext): string {
  return `IW_HANDOFF:${JSON.stringify({
    entity_id: ctx.entityId,
    entity_type: ctx.entityType,
    entity_name: ctx.entityName,
    domain: ctx.domain,
    insight_title: ctx.insightTitle,
    source: ctx.source,
    personal: ctx.personal || false,
    personal_categories: ctx.personalCategories,
  })}\n\n`;
}

function buildInitialPrompt(ctx: TwinHandoffContext): string | undefined {
  const envelope = buildHandoffEnvelope(ctx);

  if (ctx.prompt?.trim()) return envelope + ctx.prompt.trim();

  if (ctx.entityId && ctx.entityId !== "current") {
    const name = ctx.entityName ? ` (${ctx.entityName})` : "";
    if (ctx.insightTitle) {
      return `${envelope}/entity\n\nEntity: ${ctx.entityId}${name}\n\nInsight from L2: ${ctx.insightTitle}\n\nHelp me understand this and recommend next steps. Propose only — I approve in L2.`;
    }
    return `${envelope}/entity\n\nEntity: ${ctx.entityId}${name}\n\nAssemble context and summarize what I should know.`;
  }

  if (ctx.insightTitle) {
    return `${envelope}I received this insight in my workbench: "${ctx.insightTitle}". Help me investigate.`;
  }

  if (ctx.source) {
    return `${envelope}/handoff\n\nOpened Twin Workbench from ${ctx.source}. What should I focus on in this workspace?`;
  }

  if (ctx.personal) {
    const cats = (ctx.personalCategories || ["preference", "behavior", "context", "decision"]).join(
      ", "
    );
    return `${envelope}/personal\n\nFounder personal mode. Surface relevant personal_memory (${cats}) + current Spine context. Help me operate my day across all connected tools through the unified memory.`;
  }

  return undefined;
}

/**
 * Build OWUI URL with handoff query params.
 * OWUI Week 4 filter `iw-entity-handoff` reads `iw_*` params on load.
 */
export function buildTwinOwuiUrl(ctx: TwinHandoffContext = {}): string {
  const url = new URL(TWIN_OWUI_BASE_URL);
  const contextToken = buildContextToken(ctx);

  if (contextToken) url.searchParams.set("iw_context", contextToken);
  if (ctx.entityName) url.searchParams.set("iw_entity_name", ctx.entityName);
  if (ctx.domain) url.searchParams.set("iw_domain", ctx.domain);
  if (ctx.source) url.searchParams.set("iw_source", ctx.source);
  if (ctx.personal) url.searchParams.set("iw_personal", "true");
  if (ctx.personalCategories?.length)
    url.searchParams.set("iw_personal_categories", ctx.personalCategories.join(","));

  const prompt = buildInitialPrompt(ctx);
  if (prompt) url.searchParams.set("iw_prompt", prompt);

  return url.toString();
}

/** Open L3 Twin Workbench in a new tab with synced context. */
export function openTwinWorkbench(ctx: TwinHandoffContext = {}): void {
  writeTwinHandoffContext(ctx);

  // Attempt gateway handoff for secure session creation.
  // Falls back to direct URL open if handoff fails (e.g., offline, no auth).
  _handoffViaBridge(ctx).catch(() => {
    // Fallback: direct URL open (legacy path — no launch JWT, no server session)
    const target = buildTwinOwuiUrl(ctx);
    window.open(target, "iw_twin_workbench", "noopener,noreferrer");
  });
}

/**
 * Secure handoff via Gateway: POST /v1/twin/handoff
 * Creates server-side session + one-time launch JWT.
 * Opens Twin with the server-provided URL (includes token + session params).
 */
async function _handoffViaBridge(ctx: TwinHandoffContext): Promise<void> {
  const { gatewayClient } = await import("./gateway-client");

  const response = await gatewayClient.post<{
    success: boolean;
    twinUrl: string;
    sessionId: string;
    contextKey: string;
    expiresAt: string;
  }>("/v1/twin/handoff", {
    source: ctx.source || "l1",
    domain: ctx.domain || "general",
    entityId: ctx.entityId,
    entityType: ctx.entityType,
    entityName: ctx.entityName,
    insightTitle: ctx.insightTitle,
    prompt: ctx.prompt,
  });

  if (response.success && response.twinUrl) {
    window.open(response.twinUrl, "iw_twin_workbench", "noopener,noreferrer");
  } else {
    throw new Error("Handoff response missing twinUrl");
  }
}
