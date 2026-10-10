"use client";

/**
 * AuthenticatedUserProvider + useAuthenticatedUser — one shared fetch of
 * /api/auth/me (the Descope-backed session identity) for every piece of
 * workbench chrome that displays the real actor.
 *
 * Statuses are honest: "loading" while the request is in flight,
 * "authenticated" with the user, "unauthenticated" when the session is
 * definitively absent, and "unavailable" when the lookup itself failed —
 * a transient error never renders as signed-out.
 */

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export interface AuthenticatedUser {
  userId: string | null;
  email: string | null;
  name: string | null;
  tenantId: string | null;
  roles: string[];
  /** Role-derived domain ids the session may open (gateway re-authorizes). */
  accessibleDomains: string[];
}

export type AuthUserStatus = "loading" | "authenticated" | "unauthenticated" | "unavailable";

interface AuthUserState {
  user: AuthenticatedUser | null;
  status: AuthUserStatus;
}

const AuthUserContext = createContext<AuthUserState>({ user: null, status: "loading" });

export function AuthenticatedUserProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthUserState>({ user: null, status: "loading" });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { credentials: "same-origin" })
      .then((res) => {
        if (!res.ok) throw new Error(`auth/me ${res.status}`);
        return res.json();
      })
      .then((body: { authenticated?: boolean; user?: Record<string, unknown> } | null) => {
        if (cancelled) return;
        if (!body?.authenticated || !body.user) {
          setState({ user: null, status: "unauthenticated" });
          return;
        }
        const u = body.user;
        setState({
          user: {
            userId: (u.userId as string) ?? null,
            email: (u.email as string) ?? null,
            name: (u.name as string) ?? null,
            tenantId: (u.tenantId as string) ?? null,
            roles: Array.isArray(u.roles) ? (u.roles as string[]) : [],
            accessibleDomains: Array.isArray(u.accessibleDomains)
              ? (u.accessibleDomains as string[])
              : [],
          },
          status: "authenticated",
        });
      })
      .catch(() => {
        if (!cancelled) setState({ user: null, status: "unavailable" });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return <AuthUserContext.Provider value={state}>{children}</AuthUserContext.Provider>;
}

export function useAuthenticatedUser(): AuthUserState {
  return useContext(AuthUserContext);
}

export function userInitials(user: AuthenticatedUser | null, fallback = "?"): string {
  const source = user?.name?.trim() || user?.email?.split("@")[0]?.trim() || "";
  if (!source) return fallback;
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  return parts.slice(0, 2).map((p) => p[0]).join("").toUpperCase() || fallback;
}
