/**
 * Auth + Connectors Microfrontend - Main Export
 * Separate invokable surface for authentication and connector management
 */

// Design Tokens (single source of truth)
export { iwTokens, cssVars, type IWTokens } from "./lib/design-tokens";

// Types
export type {
  AuthState,
  User,
  UserMetadata,
  Session,
  LoginCredentials,
  SignUpCredentials,
  OAuthProvider,
  ConnectorUI,
  ConnectorConfigSchema,
  ConfigField,
  ConnectorInstallation,
  ConnectorsState,
  OnboardingStep,
  OnboardingStepProps,
  OnboardingData,
  HostEnvironment,
  AuthProviderInterface,
  ConnectorProviderInterface,
  AuthConnectorsProviderInterface,
  ConnectedTool,
  ConnectedToolsSnapshot,
  WorkspaceDiscoveryLoader,
  WorkspaceDiscoveryState,
} from "./types";

export { HOST_ENVIRONMENTS } from "./types";

// Components
export { AuthConnectorsShell } from "./components/AuthConnectorsShell";
export { LoginForm } from "./components/LoginForm";
export { SignUpForm } from "./components/SignUpForm";
export { OAuthButtons } from "./components/OAuthButtons";
export { OnboardingFlow } from "./components/OnboardingFlow";
export { ConnectorCatalog } from "./components/ConnectorCatalog";
export {
  ConnectedToolsDisplay,
  type ConnectedToolsDisplayProps,
} from "./components/ConnectedToolsDisplay";
export { ConnectorCard } from "./components/ConnectorCard";
export { ConnectorInstallModal } from "./components/ConnectorInstallModal";
export { HostSelector } from "./components/HostSelector";
export { UserAvatar } from "./components/UserAvatar";
export { AuthGuard } from "./components/AuthGuard";
export { AuthConnectorsProvider } from "./components/AuthConnectorsProvider";

// Hooks
export { useAuth } from "./hooks/useAuth";
export { useConnectors } from "./hooks/useConnectors";
export { useOnboarding } from "./hooks/useOnboarding";
export { useHostEnvironment } from "./hooks/useHostEnvironment";

// Authenticated first read for entry composition
export {
  connectedToolsFromDiscovery,
  createWorkspaceDiscoveryClient,
} from "./lib/workspace-discovery";
