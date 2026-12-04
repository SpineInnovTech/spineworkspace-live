/**
 * @spineworkspace/agentic-home-ui — experience package (ADR-2026-12-02-03).
 *
 * Agentic Home experiences embeddable in other customer applications: the contextual Twin inspector, proposals, tools, agents and workflows in context.
 *
 * Code arrives here by moving it out of apps/agentic-home (Agentic Home) once it is built there; never as a parallel copy.
 * Rules: SDK-bound slices for use in context, not whole route trees; the host passes the SDK client and the
 * verified context; no session reading, no Platform Admin code, no imports from any app.
 */
export const EXPERIENCE_PACKAGE = {
  name: "@spineworkspace/agentic-home-ui",
  extractsFrom: "apps/agentic-home",
  status: "boundary" as const,
};
