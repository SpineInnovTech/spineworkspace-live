// Mock / demonstration authentication — REMOVED.
//
// SECURITY (fail-closed, unconditional): Demo and mock authentication have been
// removed from this codebase. Descope is the ONLY authentication path. There is
// no environment variable, flag, or cookie that re-enables mock authentication:
// every function in this module returns a denial for all inputs, in every
// environment.
//
// This module remains only so legacy imports keep compiling — and keep failing
// closed. Do not add an activation gate here again: authentication and session
// identity are resolved exclusively by the Descope session/identity layer
// (resolveSessionIdentity / membership resolution) and the Gateway's verified
// authority boundary. A demo_session cookie grants nothing.

/** Always false — mock auth no longer exists. Kept for import compatibility. */
export function isMockAuthEnabled(): boolean {
  return false;
}

/** Always false — a demo_session cookie confers no session, anywhere. */
export function isDemoSession(_cookieHeader: string | null): boolean {
  return false;
}

/** Always denies — demo routes are not a supported surface. */
export function isDemoRouteAllowed(_pathname: string): { allowed: boolean; viewOnly: boolean } {
  return { allowed: false, viewOnly: true };
}
