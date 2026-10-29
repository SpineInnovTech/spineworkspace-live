import { normalizeNeonAuthBaseUrl, verifyNeonAuthJwt } from "@spineworkspace/types";

/** Verify the product session JWT. The issuer is NEON_AUTH_BASE_URL. */
export async function verifyProductSessionJwt(
  token: string
): Promise<{ userId: string | null; expiresAt: number | null } | null> {
  const baseUrl = normalizeNeonAuthBaseUrl(process.env.NEON_AUTH_BASE_URL);
  if (!baseUrl) return null;
  const claims = await verifyNeonAuthJwt(token, baseUrl);
  if (!claims) return null;
  return { userId: claims.sub, expiresAt: typeof claims.exp === "number" ? claims.exp : null };
}
