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
