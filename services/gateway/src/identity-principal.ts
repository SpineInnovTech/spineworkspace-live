/**
 * Product session facade. Neon Auth is the only user store.
 * A missing Neon Auth URL fails closed. Descope is not a fallback.
 */
import { neonAuthBaseUrlFromEnv, verifyNeonAuthJwt } from "@spineworkspace/types";

import {
  mapDescopePrincipal,
  type VerifiedPrincipal,
} from "./descope-auth";

export type IdentitySessionEnv = {
  NEON_AUTH_URL?: string;
  NEON_AUTH_BASE_URL?: string;
};

/** Resolve a bearer session to a verified principal. */
export async function resolveIdentityPrincipal(
  bearerToken: string,
  env: IdentitySessionEnv,
): Promise<VerifiedPrincipal | null> {
  const baseUrl = neonAuthBaseUrlFromEnv(env);
  if (!baseUrl) return null;
  const claims = await verifyNeonAuthJwt(bearerToken, baseUrl);
  if (!claims) return null;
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
