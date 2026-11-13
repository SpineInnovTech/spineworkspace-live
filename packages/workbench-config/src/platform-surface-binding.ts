/**
 * Snapshot of the platform surface binding type.
 * The canonical definition stays in spineworkspace-live packages/contracts.
 * This copy exists so the surfaces repo can typecheck without that package.
 */
export type PlatformReadinessKey =
  | "connected-ecosystem"
  | "activation-readiness"
  | "workbench-connectors"
  | "continuity-runs"
  | "workbench-mcp-pool"
  | "workbench-capabilities"
  | "platform-surface";

export type PlatformSurfaceBinding =
  | { mode: "embedded"; href: string; readinessKey: PlatformReadinessKey }
  | { mode: "control_plane"; controlPlanePath: string }
  | { mode: "planned"; reason: string };
