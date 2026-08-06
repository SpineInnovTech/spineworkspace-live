/**
 * Workbench read path — public surface.
 *
 * Import from here, not from the individual modules, so the contract stays one
 * thing consumers can reason about.
 */

export * from "./contract";
export {
  fetchWorkspaceDiscovery,
  toReadFailure,
  WorkbenchContractError,
  type WorkbenchReadFailure,
} from "./client";
export {
  useWorkspaceDiscovery,
  useWorkbenchShellState,
  type WorkbenchShellState,
} from "./use-workbench";
