export const clientEnvSchema = {
  NEXT_PUBLIC_IW_API_URL: { type: "string" as const, optional: true },
  NEXT_PUBLIC_IW_AUTH_URL: { type: "string" as const, optional: true },
  NEXT_PUBLIC_IW_CLIENT_ID: { type: "string" as const, optional: true },
  NEXT_PUBLIC_IW_ENVIRONMENT: {
    type: "string" as const,
    optional: true,
    enum: ["development", "test", "production"] as const,
  },
};

export type ClientEnv = {
  NEXT_PUBLIC_IW_API_URL?: string;
  NEXT_PUBLIC_IW_AUTH_URL?: string;
  NEXT_PUBLIC_IW_CLIENT_ID?: string;
  NEXT_PUBLIC_IW_ENVIRONMENT?: "development" | "test" | "production";
};

export function validateClientEnv(env: Record<string, string | undefined>): ClientEnv {
  const out: ClientEnv = {};
  if (clientEnvSchema.NEXT_PUBLIC_IW_API_URL.optional || env.NEXT_PUBLIC_IW_API_URL) {
    out.NEXT_PUBLIC_IW_API_URL = env.NEXT_PUBLIC_IW_API_URL;
  }
  if (clientEnvSchema.NEXT_PUBLIC_IW_AUTH_URL.optional || env.NEXT_PUBLIC_IW_AUTH_URL) {
    out.NEXT_PUBLIC_IW_AUTH_URL = env.NEXT_PUBLIC_IW_AUTH_URL;
  }
  if (clientEnvSchema.NEXT_PUBLIC_IW_CLIENT_ID.optional || env.NEXT_PUBLIC_IW_CLIENT_ID) {
    out.NEXT_PUBLIC_IW_CLIENT_ID = env.NEXT_PUBLIC_IW_CLIENT_ID;
  }
  if (env.NEXT_PUBLIC_IW_ENVIRONMENT) {
    const allowed = ["development", "test", "production"];
    const value = env.NEXT_PUBLIC_IW_ENVIRONMENT;
    if (allowed.includes(value)) {
      out.NEXT_PUBLIC_IW_ENVIRONMENT = value as ClientEnv["NEXT_PUBLIC_IW_ENVIRONMENT"];
    }
  }
  return out;
}

/**
 * The Gateway base URL, or `undefined` when unconfigured.
 *
 * This previously fell back to `https://gateway.integratewise.ai`. A hard-coded
 * production origin is the most dangerous default available: a dev or test
 * build with a missing variable silently reads and writes production. OneAuth
 * spec §15.1(8) requires removing direct and fallback API URLs, and §4.12
 * (Environment law) requires isolated bindings per profile.
 *
 * Callers must handle `undefined` — see `iw-api-url.ts` for the throwing
 * accessor used by the Workbench read path.
 */
export function getPublicApiBaseUrl(env: Partial<ClientEnv>): string | undefined {
  const value = env.NEXT_PUBLIC_IW_API_URL;
  return value && value.trim().length > 0 ? value.trim().replace(/\/+$/, "") : undefined;
}

export function getPublicAuthUrl(env: Partial<ClientEnv>): string | undefined {
  return env.NEXT_PUBLIC_IW_AUTH_URL;
}

export function getPublicClientId(env: Partial<ClientEnv>): string | undefined {
  return env.NEXT_PUBLIC_IW_CLIENT_ID;
}

export function getPublicEnvironment(
  env: Partial<ClientEnv>
): ClientEnv["NEXT_PUBLIC_IW_ENVIRONMENT"] {
  return env.NEXT_PUBLIC_IW_ENVIRONMENT;
}
