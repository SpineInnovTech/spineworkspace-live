/**
 * Workbench Primitives — L1 canonical surface components
 *
 * Doctrine: Do not build disconnected dashboards per domain.
 * Build ~12 primitives that compose every entity surface.
 *
 * New (L1 Workbench):
 *   WorkbenchShell, EntityCollection, EntityHeader, EntityState,
 *   EntityActivity, EntityIntelligence, EntityActions, TwinVerbs
 *
 * Legacy (kept for existing consumers):
 *   MetricTile, EntityCard, InsightBlock, TimelineStream,
 *   GovernancePanel, ActionTile, HealthRing, OperationalCanvas
 */

export { WorkbenchShell } from "./WorkbenchShell";
export type { WorkbenchShellProps } from "./WorkbenchShell";

export { EntityCollection, stageBadge } from "./EntityCollection";
export type { EntityCollectionProps, SummaryMetric, StageFilter } from "./EntityCollection";

export {
  EntityHeader,
  EntityState,
  EntityActivity,
  EntityIntelligence,
  EntityActions,
  TwinVerbs,
} from "./EntityDetail";
export type { LifecycleAction } from "./EntityDetail";

export { MetricTile, type MetricTileProps } from "./metric-tile";
export { EntityCard, type EntityCardProps } from "./entity-card";
export { InsightBlock, type InsightBlockProps } from "./insight-block";
export { TimelineStream, type TimelineStreamProps, type TimelineEvent } from "./timeline-stream";
export {
  GovernancePanel,
  type GovernancePanelProps,
  type GovernanceItem,
} from "./governance-panel";
export { ActionTile, type ActionTileProps } from "./action-tile";
export { HealthRing, type HealthRingProps } from "./health-ring";
export {
  OperationalCanvas,
  type OperationalCanvasProps,
  type CanvasSection,
} from "./operational-canvas";
