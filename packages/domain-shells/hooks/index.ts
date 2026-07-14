/**
 * Domain Shells Integration Hooks - Exports
 */

export {
  useDomainNavigation,
  useBackendSync,
  useSpineData,
  useSignalDetection,
  useMemoryIntegration,
  useGovernanceIntegration,
  useConnectedAppsSync,
} from "./use-workbench-integration";

export type {
  DomainApp,
  SyncConfig,
  SpineEntity,
  Signal,
  SignalType,
  SignalSeverity,
  ConversationMessage,
  ApprovalWorkflow,
  ConnectedApp,
} from "./use-workbench-integration";

export default {};
