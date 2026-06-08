/**
 * L1/L2 → L3 (Open WebUI Twin Workbench) handoff.
 *
 * L3 is the canonical Twin surface: chat, voice, and Agent Zero execution
 * live inside Open WebUI. L1 passes entity context; L2 passes insight context.
 * Both write to sessionStorage so the OWUI tab can read the same handoff envelope.
 */

export const TWIN_OWUI_BASE_URL =
  (import.meta.env.VITE_TWIN_OWUI_URL as string | undefined)?.replace(/\/$/, "") ||
  "https://twin.operations.integratewise.ai";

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

  const prompt = buildInitialPrompt(ctx);
  if (prompt) url.searchParams.set("iw_prompt", prompt);

  return url.toString();
}

/** Open L3 Twin Workbench in a new tab with synced context. */
export function openTwinWorkbench(ctx: TwinHandoffContext = {}): void {
  writeTwinHandoffContext(ctx);
  const target = buildTwinOwuiUrl(ctx);
  window.open(target, "iw_twin_workbench", "noopener,noreferrer");
}
