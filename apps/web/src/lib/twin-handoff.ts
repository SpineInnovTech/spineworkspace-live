/**
 * Contextual work handoff.
 *
 * Existing callers keep this compatibility seam, while the workspace receives a
 * typed context event and remains on the person's current work. It deliberately
 * never falls back to a generic Twin or AI-chat route.
 */

export const TWIN_CONTEXT_EVENT = "iw:twin-context";

export type TwinHandoffSource = "l1" | "l2" | "insight" | "sidebar" | "command";

/**
 * The four Twin interaction verbs from the L1 work surface:
 * - ask:    question answered from live entity context (entity360, signals)
 * - assign: delegate a task the Twin executes via OODA and reports back
 * - assist: collaborative help on what the human is doing right now
 * - report: full structured briefing (verdict, fit, problem, current solution)
 */
export type TwinMode = "ask" | "assign" | "assist" | "report";

export interface TwinHandoffContext {
  /** Which of the four Twin verbs initiated this handoff */
  mode?: TwinMode;
  entityId?: string;
  entityType?: string;
  entityName?: string;
  domain?: string;
  /** Pre-filled user message or /command */
  prompt?: string;
  /** Insight title when launched from L2 popup */
  insightTitle?: string;
  source?: TwinHandoffSource;
  l1Path?: string;
  /** Founder personal mode: include personal_memory + preferences */
  personal?: boolean;
  /** Specific personal categories to surface */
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

/**
 * Preserve the active context for every legacy Twin handoff. The name and
 * optional navigate callback remain for source compatibility, but no handoff
 * navigates away from the active work surface.
 */
export function openTwinWorkbench(
  ctx: TwinHandoffContext = {},
  _navigate?: (path: string) => void
): void {
  const envelope = writeTwinHandoffContext(ctx);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(TWIN_CONTEXT_EVENT, { detail: envelope }));
  }
}
