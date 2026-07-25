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

export function getPublicApiBaseUrl(env: Partial<ClientEnv>): string {
  return env.NEXT_PUBLIC_IW_API_URL || "https://gateway.integratewise.ai";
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
