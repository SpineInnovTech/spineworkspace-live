"use client";

/**
 * useAuthenticatedUser — resolves the signed-in actor from /api/auth/me
 * (the Descope-backed session identity), for workbench chrome that must
 * display the real actor — never a mock or department stand-in.
 */

import { useEffect, useState } from "react";

export interface AuthenticatedUser {
  userId: string | null;
  email: string | null;
  name: string | null;
  tenantId: string | null;
  roles: string[];
}

export function useAuthenticatedUser(): {
  user: AuthenticatedUser | null;
  loading: boolean;
} {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { credentials: "same-origin" })
      .then((res) => (res.ok ? res.json() : null))
      .then((body: { authenticated?: boolean; user?: Record<string, unknown> } | null) => {
        if (cancelled || !body?.authenticated || !body.user) {
          if (!cancelled) setUser(null);
          return;
        }
        const u = body.user as {
          userId?: string | null;
          email?: string | null;
          name?: string | null;
          tenantId?: string | null;
          roles?: string[];
        };
        setUser({
          userId: u.userId ?? null,
          email: u.email ?? null,
          name: u.name ?? null,
          tenantId: u.tenantId ?? null,
          roles: Array.isArray(u.roles) ? u.roles : [],
        });
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { user, loading };
}

export function userInitials(user: AuthenticatedUser | null, fallback = "?"): string {
  const source = user?.name?.trim() || user?.email?.split("@")[0]?.trim() || "";
  if (!source) return fallback;
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  return parts.slice(0, 2).map((p) => p[0]).join("").toUpperCase() || fallback;
}
