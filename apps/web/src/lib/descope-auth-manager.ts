/**
 * DescopeAuthManager — Descope session lifecycle, IAuthManager-compatible.
 *
 * Drop-in replacement for the legacy CF-Gateway AuthManager when
 * NEXT_PUBLIC_DESCOPE_PROJECT_ID is set. Isolates all Descope SDK types behind the
 * same IAuthManager surface so contexts/components stay untouched.
 *
 * Flow:
 *   oauth.start(provider) → Descope hosted auth → /auth/callback?code=...
 *   oauth.exchange(code)  → session JWT (stored + validated by gateway JWKS)
 *   getSessionToken()     → current JWT   refresh() → rotate   logout() → clear
 *
 * The gateway validates these tokens via Descope JWKS (resolveDescopePrincipal),
 * so the same Authorization: Bearer <jwt> contract holds end-to-end.
 */
import createSdk from "@descope/web-js-sdk";
import type { IAuthManager, AuthUser, AuthSession, AuthEvent, Unsubscribe } from "./auth-manager";

const PROJECT_ID = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID as string;
const DESCOPE_BASE_URL = process.env.NEXT_PUBLIC_DESCOPE_BASE_URL || undefined;

/** True when Descope is the configured auth provider. */
export const isDescopeEnabled = (): boolean => Boolean(PROJECT_ID);

type Provider = "google" | "github";

/** Decode a JWT payload (no verification — gateway/JWKS verifies). */
function decodeJwt(token: string): Record<string, any> {
  const [, payload] = token.split(".");
  if (!payload) throw new Error("Invalid JWT format");
  return JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
}

/** Map Descope session-JWT claims → AuthUser (mirrors gateway descope-auth.ts). */
function userFromToken(token: string): AuthUser {
  const c = decodeJwt(token);
  const tenantId = c.tenants ? Object.keys(c.tenants)[0] || "" : c.tenant_id || "";
  const tenantRole = tenantId && c.tenants?.[tenantId]?.roles?.[0];
  return {
    id: c.sub || "",
    email: c.email || "",
    tenant_id: tenantId,
    role: tenantRole || c.roles?.[0] || "member",
    name: c.name || c.preferred_username || undefined,
  };
}

class DescopeAuthManagerImpl implements IAuthManager {
  private sdk = createSdk({
    projectId: PROJECT_ID,
    baseUrl: DESCOPE_BASE_URL,
    persistTokens: true,
    autoRefresh: true,
  });
  private session: AuthSession | null = null;
  private listeners = new Set<(e: AuthEvent, s: AuthSession | null) => void>();
  private initPromise: Promise<void>;

  constructor() {
    // Adopt any persisted session on load; keep in sync with SDK rotations.
    this.initPromise = this.restore();
    this.sdk.onSessionTokenChange((token) => {
      if (token) this.adoptToken(token);
    });
  }

  private async restore(): Promise<void> {
    try {
      const token = this.sdk.getSessionToken();
      if (token && !this.sdk.isJwtExpired?.(token)) {
        this.setSession(token, "TOKEN_REFRESHED");
      }
    } catch {
      /* no session */
    }
  }

  onAuthStateChange(cb: (e: AuthEvent, s: AuthSession | null) => void): Unsubscribe {
    this.listeners.add(cb);
    if (this.session) setTimeout(() => cb("SIGNED_IN", this.session), 0);
    return () => this.listeners.delete(cb);
  }

  private emit(event: AuthEvent): void {
    for (const cb of this.listeners) cb(event, this.session);
  }

  private setSession(token: string, event: AuthEvent): AuthSession {
    const claims = decodeJwt(token);
    this.session = {
      accessToken: token,
      refreshToken: "", // Descope SDK manages refresh internally
      expiresAt: claims.exp || 0,
      user: userFromToken(token),
    };
    this.emit(event);
    return this.session;
  }

  adoptToken(token: string): AuthSession {
    return this.setSession(token, "SIGNED_IN");
  }

  /** No email/password on Descope → kick off OAuth (default: google). */
  async signIn(_email?: string, _password?: string): Promise<void> {
    await this.startOAuth("google");
  }

  /** Descope has no credential grant; surface a clear contract error. */
  async signInWithCredentials(): Promise<AuthSession> {
    throw new Error("Password sign-in is not enabled for Descope. Use social login.");
  }
  async signUp(): Promise<AuthSession> {
    throw new Error("Self-serve password signup is not enabled for Descope.");
  }

  /** Redirect to Descope hosted OAuth for the given provider. */
  async startOAuth(provider: Provider): Promise<void> {
    const redirectUrl = `${window.location.origin}/auth/callback`;
    const res = await this.sdk.oauth.start(provider, redirectUrl);
    const url = res.data?.url;
    if (!url) throw new Error(`Descope OAuth start failed for ${provider}`);
    window.location.href = url;
  }

  /** Exchange the ?code= from the callback for a session JWT. */
  async handleCallback(code: string, _state: string): Promise<AuthSession> {
    const res = await this.sdk.oauth.exchange(code);
    const token = res.data?.sessionJwt || this.sdk.getSessionToken();
    if (!token) throw new Error("Descope code exchange returned no session token");
    return this.setSession(token, "SIGNED_IN");
  }

  async signOut(): Promise<void> {
    try {
      await this.sdk.logout();
    } catch {
      /* ignore network errors on logout */
    }
    this.session = null;
    this.emit("SIGNED_OUT");
  }

  async getSession(): Promise<{ accessToken: string; user: AuthUser } | null> {
    await this.initPromise;
    if (!this.session) return null;
    const now = Math.floor(Date.now() / 1000);
    if (this.session.expiresAt <= now) {
      try {
        await this.refreshToken();
      } catch {
        return null;
      }
    }
    return this.session ? { accessToken: this.session.accessToken, user: this.session.user } : null;
  }

  async refreshToken(): Promise<string> {
    await this.sdk.refresh();
    const token = this.sdk.getSessionToken();
    if (!token) {
      this.session = null;
      this.emit("SIGNED_OUT");
      throw new Error("Descope refresh failed");
    }
    this.setSession(token, "TOKEN_REFRESHED");
    return token;
  }

  async getAccessToken(): Promise<string> {
    await this.initPromise;
    const now = Math.floor(Date.now() / 1000);
    if (this.session && this.session.expiresAt > now + 30) {
      return this.session.accessToken;
    }
    return this.refreshToken();
  }
}

/**
 * Lazy singleton: constructing the Descope SDK without a projectId throws at
 * module load and white-screens the whole app. Only instantiate when
 * NEXT_PUBLIC_DESCOPE_PROJECT_ID is actually configured; active-auth-manager falls
 * back to the legacy manager otherwise and never touches this export.
 */
let _instance: DescopeAuthManagerImpl | null = null;

export function getDescopeAuthManager(): DescopeAuthManagerImpl {
  if (!isDescopeEnabled()) {
    throw new Error("Descope auth requested but NEXT_PUBLIC_DESCOPE_PROJECT_ID is not set");
  }
  if (!_instance) _instance = new DescopeAuthManagerImpl();
  return _instance;
}
