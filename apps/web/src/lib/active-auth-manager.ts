/**
 * activeAuthManager — resolves the configured auth provider at import time.
 *
 * NEXT_PUBLIC_DESCOPE_PROJECT_ID set → Descope session manager.
 * Otherwise                   → legacy CF-Gateway AuthManager.
 *
 * Both satisfy IAuthManager, so contexts/components never branch on provider.
 * This freezes the provider contract in one place (auth-drift guard).
 */
import { authManager as legacyAuthManager, type IAuthManager } from "./auth-manager";
import { getDescopeAuthManager, isDescopeEnabled } from "./descope-auth-manager";

export const authProvider: "descope" | "legacy" = isDescopeEnabled() ? "descope" : "legacy";

export const activeAuthManager: IAuthManager = isDescopeEnabled()
  ? getDescopeAuthManager()
  : legacyAuthManager;
