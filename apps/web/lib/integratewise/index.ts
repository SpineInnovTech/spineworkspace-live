// API Client
export { IntegrateWiseClient, createClient, getClient } from "./client";

// Auth
export {
  getStoredSession,
  storeSession,
  clearSession,
  isSessionValid,
  parseJwt,
  getOAuthUrl,
  extractAuthFromCallback,
  refreshTokenIfNeeded,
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
