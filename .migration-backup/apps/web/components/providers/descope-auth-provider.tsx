"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import { getNeonAuthClient, neonAuthConfigured } from "@/lib/auth/neon-client";

const SessionLogoutContext = createContext<() => Promise<void>>(async () => {});

/** Clears the Neon Auth browser session after the app cookie is expired. */
export function usePlatformSessionLogout(): () => Promise<void> {
  return useContext(SessionLogoutContext);
}

/** @deprecated Use usePlatformSessionLogout. Kept so existing call sites compile. */
export const useDescopeSessionLogout = usePlatformSessionLogout;

function NeonSessionBridge({ children }: { children: ReactNode }) {
  const client = getNeonAuthClient();
  const logoutSession = useCallback(async () => {
    if (!client) return;
    const response = (await client.auth.signOut({})) as { ok?: boolean; error?: unknown } | void;
    if (response && (response.ok === false || response.error)) {
      throw new Error("Identity session logout failed");
    }
  }, [client]);
  return <SessionLogoutContext.Provider value={logoutSession}>{children}</SessionLogoutContext.Provider>;
}

/**
 * Neon Auth is the product identity provider. When NEXT_PUBLIC_NEON_AUTH_URL
 * is unset, logout is a no-op and login fails closed in the auth views.
 */
export function NeonAuthProvider({ children }: { children: ReactNode }) {
  if (!neonAuthConfigured()) return <>{children}</>;
  return <NeonSessionBridge>{children}</NeonSessionBridge>;
}

/** Layouts and tests still import this name. It mounts Neon Auth, not Descope. */
export const DescopeAuthProvider = NeonAuthProvider;
