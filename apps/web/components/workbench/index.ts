/**
 * Canonical Workbench exports for all 13 domains and common surfaces.
 */

export { FounderOpsWorkbench } from "@/components/l1/founderops/founderops-workbench";
export { SalesWorkbench } from "./sales-workbench";
export { RevOpsWorkbench } from "./revops-workbench";
export { AccountSuccessWorkbench } from "./account-success-workbench";
export { SupportWorkbench } from "@/components/l1/support/support-workbench";
export { MarketingWorkbench } from "./marketing-workbench";
export { FinanceWorkbench } from "./finance-workbench";
export { BizOpsWorkbench } from "./bizops-workbench";
export { ProductWorkbench } from "./product-workbench";
export { EngineeringWorkbench } from "./engineering-workbench";
export { HRWorkbench } from "@/components/l1/humanresources/hr-workbench";
export { LegalWorkbench } from "@/components/l1/legal/legal-workbench";
export { PlatformWorkbench } from "./platform-workbench";
export { AdminWorkbench } from "./admin-workbench";
export { ProfileWorkbench } from "./profile-workbench";
export { DepartmentWorkbench } from "./department-workbench";
export { RoleBasedWorkbench } from "./role-based-workbench";
export { WorkbenchShell } from "./workbench-shell";
export { TwinWorkbench } from "./twin-workbench";
export { UnifiedWorkbench } from "./unified-workbench";
export { RoleWorkbenchSurface } from "./surfaces/role-workbench-surface";
export { CanvasWorkspaceSurface } from "./surfaces/canvas-workspace-surface";
export { TwinWorkSurface } from "./surfaces/twin-work-surface";
export { WorkbenchLibrarySurface } from "./surfaces/workbench-library-surface";
export { resolveAuthorizedWorkbenchContext, ALL_CANONICAL_DOMAINS } from "./registry/role-domain-resolver";
export { TwinIntentComposer } from "./twin/twin-intent-composer";
export { TwinGoalBoard } from "./twin/twin-goal-board";
export { TwinWorkGraph } from "./twin/twin-work-graph";
export { AgentActivity } from "./twin/agent-activity";
export { ExecutionTimeline } from "./twin/execution-timeline";
export { ArtifactInspector } from "./twin/artifact-inspector";
export * from "./blueprint";
