/**
 * Workspace Operations — Provider-agnostic operation layer.
 *
 * Architecture:
 *   Operation → Domain Command → Capability → Connector → Provider
 *
 * The UI renders operations; the runtime resolves providers.
 * Users see "Call", "Email", "WhatsApp" — never "Twilio", "Gmail", "Meta".
 */

export {
  getOperationsForEntityType,
  getOperationsByFamily,
  getOperationById,
  getRegisteredEntityTypes,
} from "./operation-registry";
export type { Operation, OperationFamily, EntityOperationSet } from "./operation-registry";

export { useWorkspaceOperations } from "./use-workspace-operations";
export type { ResolvedOperation, UseWorkspaceOperationsResult } from "./use-workspace-operations";

export { OperationsBar } from "../../components/l1/workbench/operations-bar";
export {
  OperationsPalette,
  useOperationsPalette,
} from "../../components/l1/workbench/operations-palette";
