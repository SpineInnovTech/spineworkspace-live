"use client";

import { createContext, useContext, type ReactNode } from "react";
import useSWR from "swr";
import type { AuthorizedNavigation } from "@/lib/navigation/authorized-navigation";

export const AUTHORIZED_NAVIGATION_ENDPOINT = "/api/workspace/navigation";

const AuthorizedNavigationContext = createContext<AuthorizedNavigation | null | undefined>(undefined);

async function fetchNavigation(url: string): Promise<AuthorizedNavigation | null> {
  const response = await fetch(url, { credentials: "same-origin", cache: "no-store" });
  // Revoked or expired access must collapse the tree, not keep the last grant.
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error(`navigation_unavailable_${response.status}`);
  const body = (await response.json()) as { navigation?: AuthorizedNavigation | null };
  return body.navigation ?? null;
}

export function AuthorizedNavigationProvider({
  initialNavigation,
  children,
}: {
  initialNavigation: AuthorizedNavigation;
  children: ReactNode;
}) {
  const { data } = useSWR(AUTHORIZED_NAVIGATION_ENDPOINT, fetchNavigation, {
    fallbackData: initialNavigation,
    revalidateOnMount: false,
    revalidateOnFocus: true,
    refreshInterval: 5 * 60 * 1000,
    keepPreviousData: true,
  });

  return (
    <AuthorizedNavigationContext.Provider value={data ?? null}>{children}</AuthorizedNavigationContext.Provider>
  );
}

/**
 * Server-resolved navigation for the current session. `undefined` means no
 * provider is mounted (isolated renders); `null` means access was revoked.
 */
export function useAuthorizedNavigation(): AuthorizedNavigation | null | undefined {
  return useContext(AuthorizedNavigationContext);
}
