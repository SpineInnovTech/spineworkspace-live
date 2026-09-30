export interface TwinHandoffContext {
  [key: string]: unknown;
}

export const TWIN_CONTEXT_EVENT = "spineworkspace:twin-context";

// Handoff into the AI Workbench per ADR-2026-08-31-01 — Twin operates inside it, it is not the environment itself.
export function openAIWorkbench(context?: TwinHandoffContext) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(TWIN_CONTEXT_EVENT, { detail: context ?? {} }));
}

/** @alias openAIWorkbench — consumers may import either name */
export const openTwinWorkbench = openAIWorkbench;
