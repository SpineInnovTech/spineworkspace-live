/**
 * Identity slot facade — orchestration resolves adapter from config; vendor SDKs stay in adapter modules.
 */
import { compiledIdentityAdapterId, compiledIdentityProjectId } from "@spineworkspace/config-fabric";

import {
  ensureEffectiveConfigBoot,
  getEffectiveConfigBootState,
  type EffectiveConfigBootEnv,
} from "./effective-config-boot";
import {
  resolveDescopePrincipal,
  type DescopeSessionEnv,
  type VerifiedPrincipal,
} from "./descope-auth";
import { resolveNeonAuthPrincipal } from "./neon-auth-principal";
import { normalizeNeonAuthBaseUrl } from "@spineworkspace/types";

export type IdentitySessionEnv = DescopeSessionEnv &
  EffectiveConfigBootEnv & {
    AUTH_PROVIDER_PROJECT_ID?: string;
    NEON_AUTH_BASE_URL?: string;
  };

async function identityProjectId(env: IdentitySessionEnv): Promise<string | undefined> {
  await ensureEffectiveConfigBoot(env);
  const state = getEffectiveConfigBootState();
  if (state?.status === "loaded" && state.bundle) {
    const fromCompiled = compiledIdentityProjectId(state.bundle);
    if (fromCompiled) return fromCompiled;
  }
  return env.AUTH_PROVIDER_PROJECT_ID ?? env.DESCOPE_PROJECT_ID;
}

async function identityAdapterId(env: IdentitySessionEnv): Promise<string | undefined> {
  await ensureEffectiveConfigBoot(env);
  const state = getEffectiveConfigBootState();
  if (state?.status === "loaded" && state.bundle) {
    return compiledIdentityAdapterId(state.bundle);
  }
  return env.DESCOPE_PROJECT_ID || env.AUTH_PROVIDER_PROJECT_ID ? "descope" : undefined;
}

/** Resolve bearer session to a verified principal. Neon Auth wins when configured. */
export async function resolveIdentityPrincipal(
  bearerToken: string,
  env: IdentitySessionEnv,
): Promise<VerifiedPrincipal | null> {
  if (normalizeNeonAuthBaseUrl(env.NEON_AUTH_BASE_URL)) {
    return resolveNeonAuthPrincipal(bearerToken, env);
  }
  const adapter = await identityAdapterId(env);
  const projectId = await identityProjectId(env);
  if (!adapter || !projectId) return null;

  switch (adapter) {
    case "descope":
      return resolveDescopePrincipal(bearerToken, { ...env, DESCOPE_PROJECT_ID: projectId });
    default:
      return null;
  }
}
