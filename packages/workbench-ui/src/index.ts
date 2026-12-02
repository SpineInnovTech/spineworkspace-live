/**
 * @spineworkspace/workbench-ui — experience package (ADR-2026-12-02-03).
 *
 * The shared Human Workbench foundation every domain repository builds on: work management, communications, goals, Application Mode views and Canvas.
 *
 * Code arrives here by moving it out of SpineInnovTech/human-workbench (Human Workbench) once it is built there; never as a parallel copy.
 * Rules: SDK-bound slices for use in context, not whole route trees; the host passes the SDK client and the
 * verified context; no session reading, no Platform Admin code, no imports from any app.
 */
export const EXPERIENCE_PACKAGE = {
  name: "@spineworkspace/workbench-ui",
  extractsFrom: "SpineInnovTech/human-workbench",
  status: "boundary" as const,
};
