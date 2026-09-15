/**
 * Global declarations for the visual-QA harness.
 *
 * The suite injects a WorkbenchProjection fixture onto `window` via
 * `addInitScript`, and the Account routes/domain views read it in
 * `__WORKBENCH_QA_MODE__`. Declaring the keys once keeps every spec
 * free of `as any` casts (eslint `no-explicit-any`).
 */
declare global {
  interface Window {
    __WORKBENCH_PROJECTION__?: unknown;
    __WORKBENCH_QA_MODE__?: boolean;
  }
}

export {};
