/**
 * Dedicated Layer Workbenches (L4–L7)
 *
 * Doctrine: USER_SYSTEM_JOURNEY_BLUEPRINT.md
 *   L4 Memory Hub       — User intent: Remember  — S7 Memory Engine
 *   L5 Operations       — User intent: Plan      — S5/S6 Intelligence
 *   L6 Execution        — User intent: Execute   — S11 Execution
 *   L7 Governance       — User intent: Govern    — S8 Governance
 *
 * All four are available in every domain via ContentRouter LAYER_MODULES.
 */

export { LayerShell, LayerLoading, LayerEmptyState, formatCompact } from "./layer-shell";
export { L4MemoryHub } from "./l4-memory-hub";
export { L5OperationsWorkbench } from "./l5-operations-workbench";
export { L6ExecutionWorkbench } from "./l6-execution-workbench";
export { L7GovernanceWorkbench } from "./l7-governance-workbench";
