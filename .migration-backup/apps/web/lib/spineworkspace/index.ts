// API Client
export { SpineWorkspaceClient, createClient, getClient } from "./client";

// Auth
export {
  getStoredSession,
  establishSession,
  clearSession,
  isSessionValid,
  parseJwt,
  extractSessionToken,
  type AuthSession,
} from "./auth";

// Types
export type {
  SpineEntity,
  LegacyClientWorkbench,
  Department,
  Connector,
  IntegrationConnection,
  OnboardingState,
  SyncJob,
  Capability,
  TenantConfig,
  EntityType,
  Readiness,
  ApiResponse,
} from "./types";

// Hooks
export {
  useAuthSession,
  useWorkbench,
  useConnectors,
  useIntegrations,
  useOnboarding,
  useCapabilities,
  useEntities,
} from "./hooks";
