/**
 * AuthManager — OAuth 2.0 Token Lifecycle Manager
 *
 * Manages the full OAuth 2.0 flow via auth.integratewise.ai:
 * - Sign-in redirect with PKCE state
 * - Authorization code exchange for token pair
 * - Access token in-memory, refresh token in localStorage
 * - Proactive refresh (exp - 5min timer)
 * - Request coalescing (single refresh for multiple 401s)
 * - Auth state change callbacks
 * - Silent refresh on page load
 *
 * Requirements: R2 (Authentication via CF Gateway), R8 (Token Refresh and Session Continuity)
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  email: string;
  tenant_id: string;
  role: string;
  name?: string;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // Unix timestamp (seconds)
  user: AuthUser;
}

export type AuthEvent = "SIGNED_IN" | "SIGNED_OUT" | "TOKEN_REFRESHED";

export type Unsubscribe = () => void;

export interface IAuthManager {
  // State
  getSession(): Promise<{ accessToken: string; user: AuthUser } | null>;
  onAuthStateChange(cb: (event: AuthEvent, session: AuthSession | null) => void): Unsubscribe;

  // Actions
  signIn(): Promise<void>;
  signOut(): Promise<void>;
  handleCallback(code: string, state: string): Promise<AuthSession>;

  // Internal
  refreshToken(): Promise<string>;
  getAccessToken(): Promise<string>;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const AUTH_BASE_URL = import.meta.env.VITE_AUTH_URL || "https://auth.integratewise.ai";
const CLIENT_ID = import.meta.env.VITE_AUTH_CLIENT_ID || "iw-web-app";
const REDIRECT_URI =
  import.meta.env.VITE_AUTH_REDIRECT_URI || `${window.location.origin}/auth/callback`;
const SCOPES = "mcp:tools mcp:resources tenant:read tenant:write";

const OAUTH_STATE_KEY = "iw_oauth_state";
const REFRESH_TOKEN_PREFIX = "iw_rt_";
const PROACTIVE_REFRESH_BUFFER_MS = 5 * 60 * 1000; // 5 minutes before expiry

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Generate a cryptographically random string for OAuth state parameter.
 */
function generateState(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Decode a JWT payload without external libraries.
 * Only decodes — does NOT verify signature (gateway does that).
 */
function decodeJwtPayload(token: string): Record<string, any> {
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new Error("Invalid JWT format");
  }
  const payload = parts[1];
  // Base64url → Base64
  const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
  const jsonStr = atob(base64);
  return JSON.parse(jsonStr);
}

/**
 * Extract AuthUser from JWT claims.
 */
function extractUserFromToken(token: string): AuthUser {
  const claims = decodeJwtPayload(token);
  return {
    id: claims.sub || claims.user_id || "",
    email: claims.email || "",
    tenant_id: claims.tenant_id || "",
    role: claims.role || "member",
    name: claims.name || claims.preferred_username || undefined,
  };
}

/**
 * Get the expiration timestamp (seconds) from a JWT.
 */
function getTokenExpiry(token: string): number {
  const claims = decodeJwtPayload(token);
  return claims.exp || 0;
}

/**
 * Get the localStorage key for a user's refresh token.
 */
function getRefreshTokenKey(userId: string): string {
  return `${REFRESH_TOKEN_PREFIX}${userId}`;
}

// ─── AuthManager Implementation ─────────────────────────────────────────────

class AuthManagerImpl implements IAuthManager {
  // In-memory token state (volatile — cleared on page unload)
  private _accessToken: string | null = null;
  private _session: AuthSession | null = null;

  // Proactive refresh timer
  private _refreshTimer: ReturnType<typeof setTimeout> | null = null;

  // Request coalescing: single in-flight refresh promise
  private _refreshPromise: Promise<string> | null = null;

  // Auth state change listeners
  private _listeners: Set<(event: AuthEvent, session: AuthSession | null) => void> = new Set();

  // Initialization flag
  private _initialized = false;
  private _initPromise: Promise<void> | null = null;

  constructor() {
    // Attempt silent refresh on construction (page load)
    this._initPromise = this._silentRefreshOnLoad();
  }

  // ─── Public API ──────────────────────────────────────────────────────────

  /**
   * 1.8 — Register a callback for auth state changes.
   */
  onAuthStateChange(cb: (event: AuthEvent, session: AuthSession | null) => void): Unsubscribe {
    this._listeners.add(cb);
    // If already authenticated, fire immediately
    if (this._session) {
      setTimeout(() => cb("SIGNED_IN", this._session), 0);
    }
    return () => {
      this._listeners.delete(cb);
    };
  }

  /**
   * 1.2 — Initiates OAuth sign-in by redirecting to the authorization endpoint.
   */
  async signIn(): Promise<void> {
    const state = generateState();
    // Store state in sessionStorage for CSRF validation on callback
    sessionStorage.setItem(OAUTH_STATE_KEY, state);

    const params = new URLSearchParams({
      response_type: "code",
      client_id: CLIENT_ID,
      redirect_uri: REDIRECT_URI,
      scope: SCOPES,
      state,
    });

    const authorizeUrl = `${AUTH_BASE_URL}/oauth/authorize?${params.toString()}`;
    window.location.href = authorizeUrl;
  }

  /**
   * 1.3 — Exchange authorization code for token pair.
   */
  async handleCallback(code: string, state: string): Promise<AuthSession> {
    // Validate state matches what we stored (CSRF protection)
    const storedState = sessionStorage.getItem(OAUTH_STATE_KEY);
    if (!storedState || storedState !== state) {
      throw new Error("OAuth state mismatch — possible CSRF attack. Please try signing in again.");
    }
    sessionStorage.removeItem(OAUTH_STATE_KEY);

    // Exchange code for tokens
    const response = await fetch(`${AUTH_BASE_URL}/oauth/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: REDIRECT_URI,
        client_id: CLIENT_ID,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Token exchange failed (${response.status}): ${errorBody}`);
    }

    const data = await response.json();
    const session = this._processTokenResponse(data);
    this._emitEvent("SIGNED_IN", session);
    return session;
  }

  /**
   * 1.4 — Returns a valid access token. Triggers refresh if expired or near-expiry.
   */
  async getAccessToken(): Promise<string> {
    // Wait for initialization if still in progress
    if (this._initPromise) {
      await this._initPromise;
    }

    if (this._accessToken && this._session) {
      const now = Math.floor(Date.now() / 1000);
      // If token is still valid (with buffer), return it
      if (this._session.expiresAt > now + 30) {
        return this._accessToken;
      }
    }

    // Token expired or missing — attempt refresh
    return this.refreshToken();
  }

  /**
   * 1.5 — Refresh the access token using the refresh token.
   * Implements request coalescing: if a refresh is already in-flight,
   * subsequent callers get the same promise.
   */
  async refreshToken(): Promise<string> {
    // Coalescing: return existing in-flight promise if one exists
    if (this._refreshPromise) {
      return this._refreshPromise;
    }

    this._refreshPromise = this._doRefresh();

    try {
      const token = await this._refreshPromise;
      return token;
    } finally {
      this._refreshPromise = null;
    }
  }

  /**
   * 1.7 — Sign out: revoke token, clear storage, notify listeners.
   */
  async signOut(): Promise<void> {
    const refreshToken = this._getStoredRefreshToken();

    // Attempt server-side revocation (best-effort)
    if (refreshToken) {
      try {
        await fetch(`${AUTH_BASE_URL}/oauth/revoke`, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            token: refreshToken,
            token_type_hint: "refresh_token",
            client_id: CLIENT_ID,
          }),
        });
      } catch {
        // Revocation failure is non-critical — continue with local cleanup
      }
    }

    this._clearSession();
    this._emitEvent("SIGNED_OUT", null);
  }

  /**
   * Get the current session (access token + user) or null if not authenticated.
   */
  async getSession(): Promise<{ accessToken: string; user: AuthUser } | null> {
    // Wait for initialization if still in progress
    if (this._initPromise) {
      await this._initPromise;
    }

    if (!this._accessToken || !this._session) {
      return null;
    }

    // Check if token is expired
    const now = Math.floor(Date.now() / 1000);
    if (this._session.expiresAt <= now) {
      try {
        await this.refreshToken();
      } catch {
        return null;
      }
    }

    if (!this._accessToken || !this._session) {
      return null;
    }

    return {
      accessToken: this._accessToken,
      user: this._session.user,
    };
  }

  // ─── Private Methods ─────────────────────────────────────────────────────

  /**
   * 1.9 — On page load, attempt to find a stored refresh token and silently refresh.
   */
  private async _silentRefreshOnLoad(): Promise<void> {
    try {
      const refreshToken = this._getStoredRefreshToken();
      if (!refreshToken) {
        this._initialized = true;
        return;
      }

      await this._doRefresh();
    } catch {
      // Silent refresh failed — user will need to sign in again
      this._clearSession();
    } finally {
      this._initialized = true;
      this._initPromise = null;
    }
  }

  /**
   * Perform the actual token refresh request.
   */
  private async _doRefresh(): Promise<string> {
    const refreshToken = this._getStoredRefreshToken();
    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    const response = await fetch(`${AUTH_BASE_URL}/oauth/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
        client_id: CLIENT_ID,
      }),
    });

    if (!response.ok) {
      // Refresh failed — clear session, user must re-authenticate
      this._clearSession();
      this._emitEvent("SIGNED_OUT", null);
      throw new Error(`Token refresh failed (${response.status})`);
    }

    const data = await response.json();
    const session = this._processTokenResponse(data);
    this._emitEvent("TOKEN_REFRESHED", session);
    return session.accessToken;
  }

  /**
   * Process token endpoint response into an AuthSession.
   * Stores tokens appropriately and sets up proactive refresh.
   */
  private _processTokenResponse(data: {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
  }): AuthSession {
    const accessToken = data.access_token;
    const refreshToken = data.refresh_token;
    const user = extractUserFromToken(accessToken);
    const expiresAt = data.expires_in
      ? Math.floor(Date.now() / 1000) + data.expires_in
      : getTokenExpiry(accessToken);

    // Store access token in memory
    this._accessToken = accessToken;

    // Build session
    const session: AuthSession = {
      accessToken,
      refreshToken: refreshToken || this._getStoredRefreshToken() || "",
      expiresAt,
      user,
    };
    this._session = session;

    // 1.9 — Store refresh token in localStorage keyed by user ID
    if (refreshToken) {
      this._storeRefreshToken(user.id, refreshToken);
    }

    // 1.6 — Set up proactive refresh timer
    this._scheduleProactiveRefresh(expiresAt);

    return session;
  }

  /**
   * 1.6 — Schedule proactive token refresh (exp - 5 minutes).
   */
  private _scheduleProactiveRefresh(expiresAt: number): void {
    // Clear any existing timer
    if (this._refreshTimer) {
      clearTimeout(this._refreshTimer);
      this._refreshTimer = null;
    }

    const now = Date.now();
    const expiresAtMs = expiresAt * 1000;
    const refreshAt = expiresAtMs - PROACTIVE_REFRESH_BUFFER_MS;
    const delay = refreshAt - now;

    if (delay <= 0) {
      // Token is already within the refresh window — refresh immediately
      this.refreshToken().catch(() => {
        // If proactive refresh fails, the next getAccessToken() call will handle it
      });
      return;
    }

    this._refreshTimer = setTimeout(() => {
      this.refreshToken().catch(() => {
        // If proactive refresh fails, the next getAccessToken() call will handle it
      });
    }, delay);
  }

  /**
   * Store refresh token in localStorage.
   */
  private _storeRefreshToken(userId: string, token: string): void {
    try {
      localStorage.setItem(getRefreshTokenKey(userId), token);
    } catch {
      // localStorage not available (incognito, storage full) — degrade gracefully
    }
  }

  /**
   * Retrieve stored refresh token. Searches by known user ID or scans prefix.
   */
  private _getStoredRefreshToken(): string | null {
    try {
      // If we have a session, use the user's specific key
      if (this._session?.user.id) {
        return localStorage.getItem(getRefreshTokenKey(this._session.user.id));
      }

      // On cold start, scan for any iw_rt_ key
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(REFRESH_TOKEN_PREFIX)) {
          return localStorage.getItem(key);
        }
      }
    } catch {
      // localStorage not available
    }
    return null;
  }

  /**
   * Clear all session state (memory + localStorage).
   */
  private _clearSession(): void {
    // Clear proactive refresh timer
    if (this._refreshTimer) {
      clearTimeout(this._refreshTimer);
      this._refreshTimer = null;
    }

    // Clear in-memory state
    this._accessToken = null;

    // Remove refresh token from localStorage
    if (this._session?.user.id) {
      try {
        localStorage.removeItem(getRefreshTokenKey(this._session.user.id));
      } catch {
        // ignore
      }
    }

    this._session = null;
  }

  /**
   * Emit auth state change event to all registered listeners.
   */
  private _emitEvent(event: AuthEvent, session: AuthSession | null): void {
    for (const listener of this._listeners) {
      try {
        listener(event, session);
      } catch {
        // Don't let a bad listener break the auth flow
      }
    }
  }
}

// ─── Singleton Export ────────────────────────────────────────────────────────

export const authManager = new AuthManagerImpl();
export type { IAuthManager as AuthManager };
