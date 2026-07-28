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

// --- Feature flags stubs ---
export const featureFlagsSchema = {};
export type FeatureFlags = Record<string, unknown>;

export function getFeatureFlags(): FeatureFlags {
  return {};
}

export function isFeatureEnabled(_flag: string): boolean {
  return false;
}
