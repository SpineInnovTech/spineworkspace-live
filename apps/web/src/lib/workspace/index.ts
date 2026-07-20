/**
 * Workspace Interaction Model — Barrel Export
 *
 * The core primitive of the IntegrateWise workspace.
 * Users work with Business Objects, not database records.
 * Operations are first-class. CRUD is secondary.
 *
 * Data Sources:
 *   useSpineEntities(type) — real entity data from Spine
 *   useHydrateProjection(department) — real projection data
 *   useL2Insights(ctx) — AI insights
 *   useL2Recommendations(ctx) — pending decisions
 *   useWorkspaceOperations() — available operations
 */

export type {
  BusinessObjectType,
  AttentionState,
  OperationalClimate,
  BusinessObject,
  BusinessObjectField,
  FieldOrigin,
  WorkspaceOperation,
  OperationFamily,
  Decision,
  DecisionStatus,
  TimelineEntry,
  Relationship,
  TwinContext,
  EvidenceItem,
  ProviderMapping,
} from "./business-object";

export {
  getNextAttentionState,
  attentionStateIndicator,
  attentionStateLabel,
} from "./business-object";

export { useWorkspaceBusinessObjects } from "./use-workspace-business-objects";
export type { UseWorkspaceBusinessObjectsOptions } from "./use-workspace-business-objects";
