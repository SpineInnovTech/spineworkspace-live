/**
 * Demo harness token verification — DECOMMISSIONED.
 *
 * Descope is the sole identity authority for SpineWorkspace (Flow D).
 * Demo and mock authentication paths have been decommissioned across the One Auth boundary.
 * All demo-harness verification calls fail closed unconditionally.
 */

export const DEMO_HARNESS_ISSUER = "demo-dev-only";

export interface DemoHarnessClaims {
  sub: string;
  email: string;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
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
  _token: string,
  _secret?: string,
  _nowSeconds?: number
): Promise<DemoHarnessClaims | null> {
  // SECURITY (fail-closed, unconditional): Demo harness authentication has been
  // decommissioned. Descope real auth is the sole identity authority.
  return null;
}
