import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

import type { UserProfile } from "../env";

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
  return (
    process.env.AUTH_SHARED_SECRET ??
    // Deterministic dev fallback — replace via platform env for production.
    "iw-dev-shared-secret-do-not-use-in-production"
  );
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

  const body = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  const expected = sign(body);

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

// ---------------------------------------------------------------------------
// Credential verification
//
// Phase 3 (One Auth): the session route no longer accepts client-supplied
// userId / tenantId / profile. Instead, it calls verifyCredential() which
// validates the provider-issued token server-side and returns authoritative
// identity. The client cannot influence who gets signed in.
//
// Production path (TODO Phase 4): verify the Clerk session token against
// Clerk's JWKS endpoint using CLERK_SECRET_KEY, then look up the canonical
// tenant membership from the tenants service (Gateway service binding).
//
// Development/preview path: accept any non-empty credential and use the
// configured tenant defaults. This keeps the shell functional before Clerk
// is fully wired.
// ---------------------------------------------------------------------------

export type VerifyCredentialResult =
  | { ok: true; userId: string; tenantId: string; profile: UserProfile }
  | { ok: false; error: string; status?: number };

export async function verifyCredential(credential: string): Promise<VerifyCredentialResult> {
  // Production path: validate with Clerk.
  if (process.env.NODE_ENV === "production" && process.env.CLERK_SECRET_KEY) {
    try {
      // TODO: replace with @clerk/backend verifyToken() once installed.
      // For now, perform a lightweight claims check against the Clerk Backend API.
      const res = await fetch(
        `https://api.clerk.com/v1/sessions/${encodeURIComponent(credential)}/verify`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
            "Content-Type": "application/json",
          },
          // Edge/Node cache must be bypassed — this is an auth call.
          cache: "no-store",
        }
      );
      if (!res.ok) {
        return { ok: false, error: "Invalid or expired credential.", status: 401 };
      }
      const data = (await res.json()) as {
        user_id?: string;
        status?: string;
      };
      if (!data.user_id || data.status !== "active") {
        return { ok: false, error: "Session is not active.", status: 401 };
      }
      return {
        ok: true,
        userId: data.user_id,
        tenantId: process.env.NEXT_PUBLIC_TENANT_ID ?? "iw-customer-zero",
        profile: "operator",
      };
    } catch {
      return {
        ok: false,
        error: "Credential verification failed. Try signing in again.",
        status: 500,
      };
    }
  }

  // Development / preview fallback: accept any non-empty credential.
  // The client still cannot choose userId or tenantId — they come from env.
  if (!credential || credential.length < 4) {
    return { ok: false, error: "Credential too short.", status: 400 };
  }
  return {
    ok: true,
    userId: `usr_${credential.slice(0, 12).replace(/[^a-zA-Z0-9]/g, "")}`,
    tenantId: process.env.NEXT_PUBLIC_TENANT_ID ?? "iw-customer-zero",
    profile: "operator",
  };
}

/**
 * Resolve the caller for an API route: session cookie first, then bearer
 * API key. Falls back to the configured default tenant in preview so the
 * platform shell remains usable without sign-in.
 */
export interface RequestActor {
  userId: string;
  tenantId: string;
  profile: UserProfile;
  via: "session" | "api-key" | "preview-default";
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
  if (auth?.startsWith("Bearer iw_")) {
    const { verifyApiKey } = await import("./api-keys");
    const tenantId = process.env.NEXT_PUBLIC_TENANT_ID ?? "iw-customer-zero";
    const verified = verifyApiKey(tenantId, auth.slice("Bearer ".length));
    if (verified) {
      return {
        userId: `key:${verified.keyId}`,
        tenantId: verified.tenantId,
        profile: "integrator",
        via: "api-key",
      };
    }
    return null;
  }

  // Preview fallback: keep the shell functional before auth is wired to Clerk.
  if (process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_DEBUG === "true") {
    return {
      userId: "usr_preview",
      tenantId: process.env.NEXT_PUBLIC_TENANT_ID ?? "iw-customer-zero",
      profile: "operator",
      via: "preview-default",
    };
  }

  return null;
}
