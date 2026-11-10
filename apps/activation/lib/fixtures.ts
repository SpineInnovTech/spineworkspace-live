import type { CrossAppUrls, Environment } from "@spineworkspace/design-system";

/**
 * Cross-app navigation only. There is deliberately no tenant, workspace, host
 * or step fixture here: activation state comes from the Gateway, and a
 * hardcoded tenant would make an unauthenticated surface look provisioned.
 */

export const APP_URLS: CrossAppUrls = {
  auth: process.env.NEXT_PUBLIC_ONE_ACCESS_AUTH_URL ?? "http://localhost:3010",
  activation: process.env.NEXT_PUBLIC_ONE_ACCESS_ACTIVATION_URL ?? "http://localhost:3011",
  connector: process.env.NEXT_PUBLIC_ONE_ACCESS_CONNECTOR_URL ?? "http://localhost:3012",
};

export function currentEnvironment(): Environment {
  const env = process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.VERCEL_ENV;
  if (env === "production") return "production";
  if (env === "preview") return "staging";
  return "development";
}
