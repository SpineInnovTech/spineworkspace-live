import "server-only";

import { neonAuthBaseUrlFromEnv, type NeonAuthClaims } from "@spineworkspace/types";

/** Loopback-only Console fixture JWT for local browser proofs — never production authority. */
export const LOCAL_CONSOLE_FIXTURE_KID = "platform-local-fixture-hs256";
const FIXTURE_SUB = "principal-demo";

function gatewayIsLocalFixture(): boolean {
  const gateway = (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    ""
  ).replace(/\/$/, "");
  if (!gateway) return false;
  try {
    const host = new URL(gateway).hostname;
    return host === "127.0.0.1" || host === "localhost";
  } catch {
    return false;
  }
}

export function localConsoleFixtureEnabled(): boolean {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.PLATFORM_CONSOLE_LOCAL_FIXTURE === "1" &&
    gatewayIsLocalFixture() &&
    Boolean(signingSecret())
  );
}

/** Playwright/APIRequestContext may not pass browser same-origin headers; gate is fixture mode + loopback host only. */
export function allowFixtureProofSessionPost(request: Request): boolean {
  if (!localConsoleFixtureEnabled()) return false;
  try {
    const host = new URL(request.url).hostname;
    return host === "127.0.0.1" || host === "localhost";
  } catch {
    return false;
  }
}

/**
 * Dev-only signing key for fixture sessions. Deliberately not IW_ONBOARDING_SECRET, which signs real
 * console sessions in production: a fixture credential must never be verifiable with a production key.
 */
function signingSecret(): string | null {
  const secret = process.env.PLATFORM_CONSOLE_FIXTURE_SECRET;
  return secret && secret.length >= 16 ? secret : null;
}

function base64Url(input: Uint8Array | string): string {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(segment: string): string {
  const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  return atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
}

async function signHs256(signingInput: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(signingInput));
  return base64Url(new Uint8Array(signature));
}

export async function mintLocalConsoleFixtureJwt(
  baseUrl: string,
  options: { now?: number; ttlSeconds?: number } = {},
): Promise<string | null> {
  const secret = signingSecret();
  if (!secret || !localConsoleFixtureEnabled()) return null;
  const now = options.now ?? Math.floor(Date.now() / 1000);
  const exp = now + (options.ttlSeconds ?? 8 * 60 * 60);
  const header = base64Url(JSON.stringify({ alg: "HS256", typ: "JWT", kid: LOCAL_CONSOLE_FIXTURE_KID }));
  const payload = base64Url(
    JSON.stringify({
      sub: FIXTURE_SUB,
      iss: baseUrl,
      aud: baseUrl,
      exp,
      iat: now,
      tenants: ["tenant-demo"],
    }),
  );
  const signingInput = `${header}.${payload}`;
  return `${signingInput}.${await signHs256(signingInput, secret)}`;
}

/** Verify a development-only HS256 fixture JWT when local fixture mode is on. */
export async function verifyLocalConsoleFixtureJwt(
  token: string,
  env: {
    NEON_AUTH_URL?: string;
    NEON_AUTH_BASE_URL?: string;
    NEXT_PUBLIC_NEON_AUTH_URL?: string;
  },
): Promise<NeonAuthClaims | null> {
  if (!localConsoleFixtureEnabled()) return null;
  const baseUrl = neonAuthBaseUrlFromEnv(env);
  if (!baseUrl) return null;
  const secret = signingSecret();
  if (!secret) return null;
  const parts = token.split(".");
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return null;
  let header: { alg?: string; kid?: string };
  let payload: Record<string, unknown>;
  try {
    header = JSON.parse(fromBase64Url(parts[0])) as { alg?: string; kid?: string };
    payload = JSON.parse(fromBase64Url(parts[1])) as Record<string, unknown>;
  } catch {
    return null;
  }
  if (header.alg !== "HS256" || header.kid !== LOCAL_CONSOLE_FIXTURE_KID) return null;
  if (payload.iss !== baseUrl) return null;
  const aud = payload.aud;
  const audienceOk =
    aud === baseUrl ||
    aud === new URL(baseUrl).origin ||
    (Array.isArray(aud) && aud.some((value) => value === baseUrl || value === new URL(baseUrl).origin));
  if (!audienceOk) return null;
  const now = Math.floor(Date.now() / 1000);
  const exp = typeof payload.exp === "number" ? payload.exp : 0;
  if (!exp || exp <= now) return null;
  const sub = typeof payload.sub === "string" ? payload.sub : "";
  if (sub !== FIXTURE_SUB) return null;
  const signingInput = `${parts[0]}.${parts[1]}`;
  const expected = await signHs256(signingInput, secret);
  if (expected !== parts[2]) return null;
  return {
    sub,
    exp,
    iss: baseUrl,
    membershipTenantIds: ["tenant-demo"],
    tenantId: "tenant-demo",
  };
}