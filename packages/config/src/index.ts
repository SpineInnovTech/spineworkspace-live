// @spineworkspace/config - Runtime config helpers, feature flags, env validation

export {
  REQUIRED_SECRETS,
  assertSecretsBound,
  getEnv,
  serverEnvSchema,
  validateServerEnv,
  type SecretRef,
  type ServerEnv,
} from "./env.ts";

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
  getSpineNetworkId,
  getSpineProvider,
  getTenantId,
  getWorkspaceId,
  resetClientEnvCache,
  type ClientEnv,
  type SharedClientEnvKey,
} from "./client-env.ts";

// --- Feature flags stubs ---
export const featureFlagsSchema = {};
export type FeatureFlags = Record<string, unknown>;

export function getFeatureFlags(): FeatureFlags {
  return {};
}

export function isFeatureEnabled(_flag: string): boolean {
  return false;
}

// Platform YAML slice (F1 bootstrap — full compiler: packages/config-fabric)
export {
  deepMerge,
  findPlatformConfigRoot,
  resolvePlatformConfiguration,
  toDeploymentEnvVars,
  type PlatformConfigDocument,
  type ResolvePlatformConfigurationInput,
  type ResolvedPlatformConfiguration,
} from "./platform-config.ts";
