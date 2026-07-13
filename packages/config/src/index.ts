// @integratewise/config - Runtime config helpers, feature flags, env validation

// --- Env validation stubs ---
export const serverEnvSchema = {};
export type ServerEnv = Record<string, string | undefined>;

export const clientEnvSchema = {};
export type ClientEnv = Record<string, string | undefined>;

export function validateServerEnv(): ServerEnv {
  return {};
}

export function getEnv<K extends string>(_key: K): ServerEnv[K] {
  return undefined as unknown as ServerEnv[K];
}

// --- Feature flags stubs ---
export const featureFlagsSchema = {};
export type FeatureFlags = Record<string, unknown>;

export function getFeatureFlags(): FeatureFlags {
  return {};
}

export function isFeatureEnabled(_flag: string): boolean {
  return false;
}
