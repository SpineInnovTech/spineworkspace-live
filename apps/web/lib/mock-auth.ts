// Mock / demonstration authentication — TEST & LOCAL DEV ONLY.
//
// SECURITY (fail-closed): This module must NEVER provide authentication or
// authorization in production. Every entry point fails closed: mock auth is
// disabled unless it is BOTH explicitly opted into AND the runtime is not
// production. Hiding demo UI is not a security boundary — these functions are
// the boundary, so each one re-checks the gate rather than trusting a caller.
//
// Activation requirements (ALL must hold):
//   - process.env.NODE_ENV !== "production"
//   - process.env.DEMO_AUTH_ENABLED === "true"   (explicit opt-in, same flag
//     the demo-login route uses)
//
// Even when active, this is NOT an authority layer: it does not grant tenant
// access. The Gateway still validates every downstream call and the
// session-identity layer (resolveSessionIdentity / membership resolution)
// still resolves and enforces tenant membership. A demo session can never be
// used to reach another tenant's data.

function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

function isExplicitlyEnabled(): boolean {
  return process.env.DEMO_AUTH_ENABLED === "true";
}

/** True only in an explicitly authorized, non-production environment. */
export function isMockAuthEnabled(): boolean {
  return !isProduction() && isExplicitlyEnabled();
}

export const MOCK_USER = {
  id: "demo-user-001",
  email: "demo@spineworkspace.com",
  user_metadata: {
    full_name: "Demo User",
    avatar_url: null,
  },
  app_metadata: {},
  aud: "authenticated",
  created_at: "2024-01-01T00:00:00.000Z",
};

export const MOCK_SESSION = {
  access_token: "demo-access-token",
  refresh_token: "demo-refresh-token",
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: "bearer",
  user: MOCK_USER,
};

export const DEMO_CREDENTIALS = {
  email: "demo@spineworkspace.com",
  password: "demo123",
};

/**
 * A demo session counts as "signed in" ONLY when mock auth is enabled AND the
 * request carries the demo_session cookie. Returns false in production and when
 * mock auth is not explicitly enabled, so no request is treated as
 * authenticated by default.
 */
export function isDemoSession(cookieHeader: string | null): boolean {
  if (!isMockAuthEnabled()) return false;
  if (typeof cookieHeader !== "string" || cookieHeader.length === 0) return false;
  return /(?:^|;\s*)demo_session=true(?:;|$)/.test(cookieHeader);
}

/**
 * Demo access is view-only and only when mock auth is enabled. Fails closed:
 * denied when mock auth is off (including all production runs).
 */
export function isDemoRouteAllowed(pathname: string): { allowed: boolean; viewOnly: boolean } {
  if (!isMockAuthEnabled()) return { allowed: false, viewOnly: true };
  return { allowed: true, viewOnly: true };
}
