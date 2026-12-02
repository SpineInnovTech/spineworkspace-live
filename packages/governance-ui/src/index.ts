/**
 * @spineworkspace/governance-ui — experience package (ADR-2026-12-02-03).
 *
 * Shared governed-execution experiences for every customer application: approval queue, decision card, execution plan, readback and audit trail.
 *
 * Code arrives here by moving it out of apps/platform (Platform Console (Approvals, Hermes, Audit)) once it is built there; never as a parallel copy.
 * Rules: SDK-bound slices for use in context, not whole route trees; the host passes the SDK client and the
 * verified context; no session reading, no Platform Admin code, no imports from any app.
 */
export const EXPERIENCE_PACKAGE = {
  name: "@spineworkspace/governance-ui",
  extractsFrom: "apps/platform",
  status: "boundary" as const,
};
