"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import { AuthProvider } from "@descope/nextjs-sdk";
import { useDescope } from "@descope/nextjs-sdk/client";

const SessionLogoutContext = createContext<() => Promise<void>>(async () => {});

/** Consumers remain safe when preview mode does not mount the SDK provider. */
export function useDescopeSessionLogout(): () => Promise<void> {
  return useContext(SessionLogoutContext);
}

function RememberedSessionProvider({ children }: { children: ReactNode }) {
  const sdk = useDescope();
  const logoutSession = useCallback(async () => {
    const response = await sdk.logout();
    if (!response.ok) throw new Error("Identity session logout failed");
  }, [sdk]);
  return <SessionLogoutContext.Provider value={logoutSession}>{children}</SessionLogoutContext.Provider>;
}

/**
 * Descope is the sole identity authority for SpineWorkspace. Enterprise IdPs
 * (Okta, Microsoft Entra, Google Workspace, generic SAML/OIDC) federate
 * behind Descope — the app never integrates a second auth system.
 *
 * When NEXT_PUBLIC_DESCOPE_PROJECT_ID is unset (preview/test harnesses),
 * the provider degrades to passthrough so non-auth surfaces keep rendering.
 */
export function DescopeAuthProvider({ children }: { children: ReactNode }) {
  const projectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID;
  if (!projectId) return <>{children}</>;
  return (
    <AuthProvider projectId={projectId}>
      <RememberedSessionProvider>{children}</RememberedSessionProvider>
    </AuthProvider>
  );
}
