/**
 * @spineworkspace/spine-fabric-ui — experience package (ADR-2026-12-02-03).
 *
 * Spine Fabric experiences embeddable in other customer applications: entity and relationship panels, record and source evidence, knowledge and memory views.
 *
 * Code arrives here by moving it out of apps/spine-fabric (Spine Fabric) once it is built there; never as a parallel copy.
 * Rules: SDK-bound slices for use in context, not whole route trees; the host passes the SDK client and the
 * verified context; no session reading, no Platform Admin code, no imports from any app.
 */
export const EXPERIENCE_PACKAGE = {
  name: "@spineworkspace/spine-fabric-ui",
  extractsFrom: "apps/spine-fabric",
  status: "boundary" as const,
};

export { StoreOverview } from "./store-overview";
export * from "./modules";
export * from "./overview-model";
