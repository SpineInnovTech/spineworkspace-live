"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";

const SessionLogoutContext = createContext<() => Promise<void>>(async () => {});

/** Clears the Neon Auth session after the platform cookie is deleted. */
export function useDescopeSessionLogout(): () => Promise<void> {
  return useContext(SessionLogoutContext);
}

/**
 * Product identity is Neon Auth. This provider only supplies sign-out.
 * It does not mount a second identity SDK.
 */
export function DescopeAuthProvider({ children }: { children: ReactNode }) {
  const logoutSession = useCallback(async () => {
    const response = await fetch("/api/auth/neon/sign-out", {
      method: "POST",
      credentials: "same-origin",
    });
    if (!response.ok) throw new Error("Identity session logout failed");
  }, []);
  return <SessionLogoutContext.Provider value={logoutSession}>{children}</SessionLogoutContext.Provider>;
}
