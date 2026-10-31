/**
 * Identity slot facade. Clerk verifies the bearer session. Vendor session
 * validation stays in the Clerk adapter.
 */
import { compiledIdentityAdapterId } from "@spineworkspace/config-fabric";

import { verifyClerkToken } from "./clerk-auth";
import {
  ensureEffectiveConfigBoot,
  getEffectiveConfigBootState,
  type EffectiveConfigBootEnv,
} from "./effective-config-boot";
import {
  mapDescopePrincipal,
  type DescopeSessionEnv,
  type VerifiedPrincipal,
} from "./descope-auth";

export type { VerifiedPrincipal };

export type IdentitySessionEnv = DescopeSessionEnv &
  EffectiveConfigBootEnv & {
    AUTH_PROVIDER_PROJECT_ID?: string;
    CLERK_SECRET_KEY?: string | { get(): Promise<string> };
  };

async function identityAdapterId(env: IdentitySessionEnv): Promise<string | undefined> {
  await ensureEffectiveConfigBoot(env);
  const state = getEffectiveConfigBootState();
  if (state?.status === "loaded" && state.bundle) {
    const compiled = compiledIdentityAdapterId(state.bundle);
    if (compiled) return "clerk";
  }
  if (env.CLERK_SECRET_KEY || env.DESCOPE_PROJECT_ID || env.AUTH_PROVIDER_PROJECT_ID) return "clerk";
  return undefined;
}

async function clerkSecret(env: IdentitySessionEnv): Promise<string | undefined> {
  const raw = env.CLERK_SECRET_KEY;
  if (typeof raw === "string" && raw) return raw;
  if (raw && typeof raw === "object" && typeof raw.get === "function") return raw.get();
  return undefined;
}

/** Resolve a bearer session to a verified principal through Clerk. */
export async function resolveIdentityPrincipal(
  bearerToken: string,
  env: IdentitySessionEnv,
): Promise<VerifiedPrincipal | null> {
  const adapter = await identityAdapterId(env);
  if (adapter !== "clerk") return null;
  const secret = await clerkSecret(env);
  if (!secret) return null;

  const clerk = await verifyClerkToken(bearerToken, secret);
  if (!clerk?.sub) return null;

  return mapDescopePrincipal(
    {
      userId: clerk.sub,
      email: clerk.email,
      name: clerk.name,
      roles: clerk.org_role ? [clerk.org_role] : [],
      tenants: clerk.org_id ? [clerk.org_id] : [],
      selectedTenantId: clerk.org_id,
    },
    { surface: "spineworkspace-web" },
  );
}
