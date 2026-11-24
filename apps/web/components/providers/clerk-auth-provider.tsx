"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import { ClerkProvider, useClerk } from "@clerk/nextjs";
import { shadcn } from "@clerk/ui/themes";

const SignOutContext = createContext<() => Promise<void>>(async () => {});

/** No-op until Clerk is configured, so preview and tests can render signed-out shells. */
export function useIdentitySignOut(): () => Promise<void> {
  return useContext(SignOutContext);
}

function RememberedSessionProvider({ children }: { children: ReactNode }) {
  const { signOut } = useClerk();
  const logoutSession = useCallback(async () => {
    const response = await signOut();
    if (
      response &&
      typeof response === "object" &&
      "ok" in response &&
      (response as { ok?: boolean }).ok === false
    ) {
      throw new Error("Identity session logout failed");
    }
  }, [signOut]);
  return <SignOutContext.Provider value={logoutSession}>{children}</SignOutContext.Provider>;
}

/**
 * Clerk is the identity authority. When the publishable key is unset
 * (preview and test harnesses), the provider degrades to passthrough.
 */
export function ClerkAuthProvider({ children }: { children: ReactNode }) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  if (!publishableKey) return <>{children}</>;
  return (
    <ClerkProvider publishableKey={publishableKey} appearance={{ theme: shadcn }}>
      <RememberedSessionProvider>{children}</RememberedSessionProvider>
    </ClerkProvider>
  );
}
