/**
 * activeAuthManager — resolves the configured auth provider at import time.
 *
 * July 29 freeze: Clerk is canonical browser identity.
 * NEXT_PUBLIC_DESCOPE_PROJECT_ID set AND NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY absent → Descope fallback.
 * Otherwise → legacy CF-Gateway AuthManager.
 *
 * Both satisfy IAuthManager, so contexts/components never branch on provider.
 * This freezes the provider contract in one place (auth-drift guard).
 */
import { authManager as legacyAuthManager, type IAuthManager } from "./auth-manager";
import { getDescopeAuthManager, isDescopeEnabled } from "./descope-auth-manager";

const isClerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

// Clerk is preferred. Descope is only used when Clerk is absent.
export const authProvider: "clerk" | "descope" | "legacy" = isClerkConfigured
  ? "clerk"
  : isDescopeEnabled()
    ? "descope"
    : "legacy";

export const activeAuthManager: IAuthManager = isClerkConfigured
  ? legacyAuthManager // Clerk uses its own SDK directly in components; this manager is the fallback
  : isDescopeEnabled()
    ? getDescopeAuthManager()
    : legacyAuthManager;
