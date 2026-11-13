/**
 * Product session facade. Neon Auth is the product user store.
 * A missing Neon Auth URL fails closed unless the connected Lovable project
 * issuer is configured. Descope is not a fallback. The login host comes from
 * the operator binding and must be a registered adapter.
 */
import { neonAuthBaseUrlFromEnv, verifyNeonAuthJwt } from "@spineworkspace/types";

import {
  mapDescopePrincipal,
  type VerifiedPrincipal,
} from "./descope-auth";
import { resolveLovableCloudPrincipal, type LovableCloudEnv } from "./lovable-cloud-auth";

export type IdentitySessionEnv = {
  NEON_AUTH_URL?: string;
  NEON_AUTH_BASE_URL?: string;
  LOVABLE_CLOUD_AUTH_ISSUER?: string;
};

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
  if (!env.LOVABLE_CLOUD_AUTH_ISSUER?.trim()) return null;
  return resolveLovableCloudPrincipal(bearerToken, env as LovableCloudEnv);
}
