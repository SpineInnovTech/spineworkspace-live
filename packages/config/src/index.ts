// @integratewise/config - Runtime config helpers, feature flags, env validation

export {
  REQUIRED_SECRETS,
  assertSecretsBound,
  getEnv,
  serverEnvSchema,
  validateServerEnv,
  type SecretRef,
  type ServerEnv,
} from "./env.js";

// Team-shared client environment (NEXT_PUBLIC_* linked across repos)
export {
  SHARED_CLIENT_ENV_KEYS,
  clientEnvSchema,
  getApiBaseUrl,
  getAppVersion,
  getClientEnv,
  getDefaultProfile,
  getGatewayEndpoint,
  getGatewayRetries,
  getGatewayTimeout,
  getSessionTimeout,
  getSharedRequestHeaders,
  getSpineEndpoint,
  getSpineProvider,
  getTenantId,
  getWorkspaceId,
  resetClientEnvCache,
  type ClientEnv,
  type SharedClientEnvKey,
} from "./client-env.js";

// --- Feature flags stubs ---
export const featureFlagsSchema = {};
export type FeatureFlags = Record<string, unknown>;

export function getFeatureFlags(): FeatureFlags {
  return {};
}

export function isFeatureEnabled(_flag: string): boolean {
  return false;
}
