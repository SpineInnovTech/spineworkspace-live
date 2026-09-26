/**
 * Dev-only demo harness token verification.
 *
 * NOT a product authentication path — Descope is the identity authority.
 * The demo harness (apps/web /api/auth/demo-login) mints an HS256 token
 * signed with DEMO_AUTH_SECRET. The Gateway accepts it only when:
 *   - the deployment is not prod,
 *   - DEMO_AUTH_SECRET is provisioned on the Gateway, and
 *   - the HMAC-SHA256 signature over `header.payload` verifies, and
 *   - iss === "demo-dev-only" and the token is unexpired.
 *
 * An unsigned or forged token returns null and falls through to the normal
 * Descope / legacy JWT validation chain, which rejects it.
 */

export const DEMO_HARNESS_ISSUER = "demo-dev-only";

export interface DemoHarnessClaims {
  sub: string;
  email: string;
}

function base64UrlToBytes(value: string): Uint8Array {
  const b64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return mismatch === 0;
}

export async function signDemoHarnessSegment(secret: string, signingInput: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const digest = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(signingInput));
  return bytesToBase64Url(new Uint8Array(digest));
}

export async function verifyDemoHarnessToken(
  token: string,
  secret: string | undefined,
  nowSeconds: number = Math.floor(Date.now() / 1000)
): Promise<DemoHarnessClaims | null> {
  // Fail closed: no secret, no demo harness.
  if (!secret || secret.length < 32) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, signature] = parts;

  let claims: Record<string, unknown>;
  try {
    const parsedHeader = JSON.parse(new TextDecoder().decode(base64UrlToBytes(header)));
    if (parsedHeader?.alg !== "HS256") return null;
    claims = JSON.parse(new TextDecoder().decode(base64UrlToBytes(payload)));
  } catch {
    return null;
  }
  if (claims.iss !== DEMO_HARNESS_ISSUER) return null;

  const expected = await signDemoHarnessSegment(secret, `${header}.${payload}`);
  if (!constantTimeEqual(expected, signature)) return null;

  if (typeof claims.exp !== "number" || claims.exp <= nowSeconds) return null;
  if (typeof claims.sub !== "string" || !claims.sub) return null;

  return {
    sub: claims.sub,
    email: typeof claims.email === "string" && claims.email ? claims.email : "demo@spineworkspace.com",
  };
}
