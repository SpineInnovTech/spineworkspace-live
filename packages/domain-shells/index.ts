/**
 * Domain Shells Package
 * 
 * Reusable domain-specific workbench shells that integrate with:
 * - Platform Provider (user/org/permissions context)
 * - Gateway SDK (real data from backend)
 * - Integration hooks (Spine, Memory, Governance, Connected Apps)
 * - Intelligence Overlay (signals/risks/opportunities)
 */

// Shells
export { AccountSuccessShell } from './account-success-shell';
export { AccountSuccessShellRedesigned } from './account-success-shell-redesigned';
export { EnhancedIntelligenceOverlay } from './intelligence-overlay-enhanced';

// Hooks - Multi-app & Backend Integration
export {
  useDomainNavigation,
  useBackendSync,
  useSpineData,
  useSignalDetection,
  useMemoryIntegration,
  useGovernanceIntegration,
  useConnectedAppsSync,
} from './hooks';

// Types
export type {
  DomainApp,
  Signal,
  SignalType,
  SignalSeverity,
  ConversationMessage,
  ApprovalWorkflow,
  ConnectedApp,
  SpineEntity,
} from './hooks';

export default {};
