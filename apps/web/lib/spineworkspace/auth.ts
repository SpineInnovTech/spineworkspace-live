/**
 * Authentication utilities for SpineWorkspace.
 *
 * Canonical model: Neon Auth is the product identity authority. The browser holds
 * only an identity credential (session JWT); the httpOnly `iw_session` cookie
 * is set exclusively by the server-side /api/auth/session exchange, and the
 * Gateway resolves principal + tenant from that credential. The browser never
 * authors tenantId, userId, role, or organization values.
 */

import { stopSessionRenewals } from "@/lib/auth/workspace-session-renewal";
import { withSessionMutation } from "@/lib/auth/session-mutation";

const STORAGE_KEY_TOKEN = "iw_api_token";
const STORAGE_KEY_TENANT = "iw_tenant_id";
const STORAGE_KEY_USER = "iw_user_id";

export interface AuthSession {
  token: string;
  tenantId: string;
  userId?: string;
  user?: { id: string; email?: string; name?: string };
  expiresAt?: number;
}

/**
 * @deprecated Legacy localStorage read retained for inert hooks. The live
 * session lives in the httpOnly `iw_session` cookie and is not visible to
 * client code. Returns whatever a pre-migration browser still holds.
 */
export function getStoredSession(): AuthSession | null {
  if (typeof window === "undefined") return null;

  const token = localStorage.getItem(STORAGE_KEY_TOKEN) || localStorage.getItem("iw_auth_token");
  if (!token) return null;

  const payload = parseJwt(token);
  const tenantId =
    typeof payload.tenant_id === "string" && payload.tenant_id.trim()
      ? payload.tenant_id.trim()
      : typeof payload.tenantId === "string" && payload.tenantId.trim()
        ? payload.tenantId.trim()
        : "";
  const userId =
    typeof payload.sub === "string" && payload.sub.trim()
      ? payload.sub.trim()
      : localStorage.getItem(STORAGE_KEY_USER) || undefined;

  if (!tenantId) return null;

  return { token, tenantId, userId };
}

/**
 * Establish the platform session: submits the identity credential to
 * /api/auth/session, which validates it against the Gateway and sets the
 * httpOnly `iw_session` cookie. Returns the server-sanctioned returnTo path
 * on success, null on rejection.
 */
export async function establishSession(
  credential: string,
  returnTo?: string
): Promise<{ returnTo: string } | null> {
  try {
    const res = await withSessionMutation(() => fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential, returnTo }),
    }));
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as { returnTo?: string } | null;
    return { returnTo: data?.returnTo || returnTo || "/workspace" };
  } catch {
    return null;
  }
}

/**
 * Extract the identity credential from an auth callback URL. Reads the
 * fragment (`#token=`, used by the brokered OAuth callback) first, then query
 * parameters. Returns ONLY the credential — tenant/user claims in the URL
 * are deliberately ignored.
 */
export function extractSessionToken(url: string): string | null {
  try {
    const urlObj = new URL(url);
    if (urlObj.hash.length > 1) {
      const fragmentParams = new URLSearchParams(urlObj.hash.slice(1));
      const fragmentToken = fragmentParams.get("token");
      if (fragmentToken) return fragmentToken;
    }
    return urlObj.searchParams.get("token") || urlObj.searchParams.get("session_token");
  } catch {
    return null;
  }
}

/**
 * Clear the session: legacy localStorage keys plus the server-side
 * `iw_session` cookie (fire-and-forget DELETE).
 */
export function clearSession(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY_TOKEN);
    localStorage.removeItem(STORAGE_KEY_TENANT);
    localStorage.removeItem(STORAGE_KEY_USER);
    void stopSessionRenewals().then(() => withSessionMutation(() => fetch("/api/auth/session", { method: "DELETE" }))).catch(() => {});
  }
}

/** Clear the server session before discarding local identity or leaving Workbench. */
export async function endSession(options: {
  verifyCurrentSession?: () => Promise<void>;
  signOutIdentity?: () => Promise<void>;
} = {}): Promise<void> {
  await stopSessionRenewals();
  await withSessionMutation(async () => {
    // A frontend holding an old scope must not sign out a newer account.
    await options.verifyCurrentSession?.();
    const response = await fetch("/api/auth/session", {
      method: "DELETE", credentials: "same-origin",
    });
    if (!response.ok) throw new Error("Session logout failed");
    await options.signOutIdentity?.();
  });

  if (typeof window !== "undefined") {
    // These keys belong to the retired browser session; keep unrelated preferences.
    for (const key of [STORAGE_KEY_TOKEN, "iw_auth_token", STORAGE_KEY_TENANT, STORAGE_KEY_USER]) {
      localStorage.removeItem(key);
    }
  }
}

/**
 * Check if session is valid
 */
export function isSessionValid(session: AuthSession | null): boolean {
  if (!session || !session.token || !session.tenantId) return false;

  if (session.expiresAt && Date.now() > session.expiresAt) {
    return false;
  }

  return true;
}

/**
 * Parse JWT token to get expiry time
 */
export function parseJwt(token: string): { exp?: number; [key: string]: unknown } {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error("Failed to parse JWT:", error);
    return {};
  }
}
