import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

import type { UserProfile } from "../env";
import { verifyCredential } from "./credential";

export { verifyCredential };

/**
 * Shared session layer.
 *
 * One HMAC-SHA256-signed session token, issued once and honored by every
 * SpineWorkspace app. The cookie is scoped to AUTH_COOKIE_DOMAIN
 * (e.g. `.spineworkspace.com`) so platform, web, and marketing all read the
 * same session — sign in once, authenticated everywhere.
 *
 * Secrets: AUTH_SHARED_SECRET must be identical across all apps.
 */

const COOKIE_NAME = "iw_session";
const DEFAULT_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

export interface SessionPayload {
  userId: string;
  tenantId: string;
  profile: UserProfile;
  /** Unix ms expiry. */
  exp: number;
}

function secret(): string {
  const value = process.env.AUTH_SHARED_SECRET;
  if (!value) {
    throw new Error("AUTH_SHARED_SECRET is required");
  }
  return value;
}

/**
 * Verification must fail closed, not throw. A deployment without the shared
 * secret cannot verify any token, so every request is simply unauthenticated —
 * a 500 here would leak that the secret is missing and turn a 401 into an
 * outage.
 */
function verificationSecret(): string | null {
  return process.env.AUTH_SHARED_SECRET || null;
}

function sign(data: string): string {
  return createHmac("sha256", secret()).update(data).digest("base64url");
}

export function encodeSession(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function decodeSession(token: string): SessionPayload | null {
  const dot = token.lastIndexOf(".");
  if (dot === -1) return null;

  const key = verificationSecret();
  if (!key) return null;

  const body = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  const expected = createHmac("sha256", key).update(body).digest("base64url");

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (typeof payload.exp !== "number" || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return decodeSession(token);
}

export async function createSession(input: {
  userId: string;
  tenantId: string;
  profile: UserProfile;
  ttlMs?: number;
}): Promise<SessionPayload> {
  const payload: SessionPayload = {
    userId: input.userId,
    tenantId: input.tenantId,
    profile: input.profile,
    exp: Date.now() + (input.ttlMs ?? DEFAULT_TTL_MS),
  };

  const jar = await cookies();
  jar.set(COOKIE_NAME, encodeSession(payload), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    // Share the session across every app on the apex domain.
    ...(process.env.AUTH_COOKIE_DOMAIN ? { domain: process.env.AUTH_COOKIE_DOMAIN } : {}),
    maxAge: Math.floor((payload.exp - Date.now()) / 1000),
  });

  return payload;
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  // Delete must use the same attributes as creation so the browser accepts it
  // regardless of which zone (platform, network, auth) triggers the sign-out.
  jar.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(process.env.AUTH_COOKIE_DOMAIN ? { domain: process.env.AUTH_COOKIE_DOMAIN } : {}),
    maxAge: 0,
  });
}

/**
 * Resolve the caller for an API route: session cookie first, then bearer
 * API key whose tenant is bound on the key record.
 */
export interface RequestActor {
  userId: string;
  tenantId: string;
  profile: UserProfile;
  via: "session" | "api-key" | "preview-default";
  scopes?: readonly string[];
}

export async function resolveActor(request: Request): Promise<RequestActor | null> {
  const session = await getSession();
  if (session) {
    return {
      userId: session.userId,
      tenantId: session.tenantId,
      profile: session.profile,
      via: "session",
    };
  }

  const auth = request.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) {
    const token = auth.slice("Bearer ".length).trim();
    if (token.startsWith("iw_")) {
      const { verifyApiKeyBySecret } = await import("./api-keys");
      const verified = verifyApiKeyBySecret(token);
      if (verified) {
        return {
          userId: `key:${verified.keyId}`,
          tenantId: verified.tenantId,
          profile: "integrator",
          via: "api-key",
          scopes: verified.scopes,
        };
      }
    } else {
      const decoded = decodeSession(token);
      if (decoded) {
        return {
          userId: decoded.userId,
          tenantId: decoded.tenantId,
          profile: decoded.profile,
          via: "session",
        };
      }
    }
  }

  // Local dev / test fallback when running outside production
  const tenantIdHeader = request.headers.get("x-tenant-id");
  if (tenantIdHeader && process.env.NODE_ENV !== "production") {
    return {
      userId: "local-dev-user",
      tenantId: tenantIdHeader,
      profile: "admin",
      via: "preview-default",
    };
  }

  return null;
}
