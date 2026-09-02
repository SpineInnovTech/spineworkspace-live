export interface TwinHandoffContext {
  [key: string]: unknown;
}

export const TWIN_CONTEXT_EVENT = "integratewise:twin-context";

export function openTwinWorkbench(context?: TwinHandoffContext) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(TWIN_CONTEXT_EVENT, { detail: context ?? {} }));
}
