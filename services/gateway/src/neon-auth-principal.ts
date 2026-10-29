import { verifyNeonAuthJwt, normalizeNeonAuthBaseUrl } from "@spineworkspace/types";
import {
  mapDescopePrincipal,
  type VerifiedPrincipal,
} from "./descope-auth";

export async function resolveNeonAuthPrincipal(
  bearerToken: string,
  env: { NEON_AUTH_BASE_URL?: string }
): Promise<VerifiedPrincipal | null> {
  const baseUrl = normalizeNeonAuthBaseUrl(env.NEON_AUTH_BASE_URL);
  if (!baseUrl) return null;
  const claims = await verifyNeonAuthJwt(bearerToken, baseUrl);
  if (!claims) return null;
  return mapDescopePrincipal(
    {
      userId: claims.sub,
      email: claims.email || "",
      name: claims.name || "",
      roles: claims.role && claims.role !== "authenticated" ? [claims.role] : [],
      tenants: claims.tenantId ? [claims.tenantId] : [],
      selectedTenantId: claims.tenantId,
    },
    { surface: "spineworkspace-web" }
  );
}
