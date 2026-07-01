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
export { AccountSuccessShellV0 } from './account-success-shell-v0';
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

// Branding & Theme System
export {
  getBrandConfig,
  getThemeColors,
  applyTheme,
  getStoredTheme,
  generateCSSVariables,
} from './utils/branding';

export { ThemeSwitcher } from './components/theme-switcher';

// Workbenches - Spine-Aligned Domain Dashboards
export * from './workbenches';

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

export type {
  BrandTheme,
  ThemeMode,
  BrandConfig,
  ThemeColors,
} from './utils/branding';

export default {};
