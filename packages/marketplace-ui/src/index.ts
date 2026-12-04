/**
 * @spineworkspace/marketplace-ui — experience package (ADR-2026-12-02-03).
 *
 * The Marketplace inside every customer application: domain-filtered discovery of packages, connectors, MCP servers, skills, workflows and accelerators, with activation handed to the Console.
 *
 * Code arrives here by moving it out of apps/platform (Platform Console (marketplaces)) once it is built there; never as a parallel copy.
 * Rules: SDK-bound slices for use in context, not whole route trees; the host passes the SDK client and the
 * verified context; no session reading, no Platform Admin code, no imports from any app.
 */
export const EXPERIENCE_PACKAGE = {
  name: "@spineworkspace/marketplace-ui",
  extractsFrom: "apps/platform",
  status: "boundary" as const,
};
