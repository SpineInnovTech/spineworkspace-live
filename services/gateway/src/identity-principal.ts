/**
 * Unified One Auth product session facade (Clerk + Neon Auth + Lovable Cloud).
 * Resolves a verified bearer credential (`iw_session`, `__session`, or JWT)
 * to the canonical Spine `VerifiedPrincipal` shape.
 */
import { neonAuthBaseUrlFromEnv, verifyNeonAuthJwt } from "@spineworkspace/types";

import {
  resolveClerkAuthorizedParties,
  verifyClerkToken,
} from "./clerk-auth";
import {
  mapDescopePrincipal,
  type VerifiedPrincipal,
} from "./descope-auth";
import { resolveLovableCloudPrincipal, type LovableCloudEnv } from "./lovable-cloud-auth";

export type IdentitySessionEnv = {
  NEON_AUTH_URL?: string;
  NEON_AUTH_BASE_URL?: string;
  CLERK_SECRET_KEY?: string | { get(): Promise<string> };
  CLERK_AUTHORIZED_PARTIES?: string;
  LOVABLE_CLOUD_AUTH_ISSUER?: string;
};

async function readSecretValue(
  binding: string | { get(): Promise<string> } | undefined
): Promise<string | undefined> {
  if (!binding) return undefined;
  if (typeof binding === "string") return binding.trim() || undefined;
  try {
    const val = await binding.get();
    return val?.trim() || undefined;
  } catch {
    return undefined;
  }
}

/** Resolve a bearer session to a verified principal. */
export async function resolveIdentityPrincipal(
  bearerToken: string,
  env: IdentitySessionEnv,
): Promise<VerifiedPrincipal | null> {
  const baseUrl = neonAuthBaseUrlFromEnv(env);
  if (baseUrl) {
    const claims = await verifyNeonAuthJwt(bearerToken, baseUrl);
    if (claims) {
      // A selected claim cannot add a membership absent from the verified list.
      if (claims.tenantId && !claims.membershipTenantIds.includes(claims.tenantId)) return null;
      return mapDescopePrincipal(
        {
          userId: claims.sub,
          email: claims.email || "",
          name: claims.name || "",
          roles: claims.role && claims.role !== "authenticated" ? [claims.role] : [],
          tenants: claims.membershipTenantIds,
          selectedTenantId: claims.tenantId,
        },
        { surface: "spineworkspace-web" },
      );
    }
  }

  const clerkSecret = await readSecretValue(env.CLERK_SECRET_KEY);
  if (clerkSecret) {
    const clerk = await verifyClerkToken(bearerToken, clerkSecret, {
      authorizedParties: resolveClerkAuthorizedParties(env.CLERK_AUTHORIZED_PARTIES),
    });
    if (clerk) {
      return mapDescopePrincipal(
        {
          userId: clerk.sub,
          email: clerk.email || "",
          name: clerk.name || "",
          roles: clerk.org_role ? [clerk.org_role] : [],
          tenants: clerk.org_id ? [clerk.org_id] : [],
          selectedTenantId: clerk.org_id,
        },
        { surface: "spineworkspace-web" },
      );
    }
  }

  if (!env.LOVABLE_CLOUD_AUTH_ISSUER?.trim()) return null;
  return resolveLovableCloudPrincipal(bearerToken, env as LovableCloudEnv);
}
