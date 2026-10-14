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

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { mutate } from "swr";
import { workProfileFromMetadata, type WorkProfile } from "@spineworkspace/workbench-config";
import { deriveWorkspaceId } from "@spineworkspace/capability";
import { publishRoutedDepartmentProfile } from "@/lib/department-profile-bridge";

export interface AuthenticatedUser {
  userId: string | null;
  email: string | null;
  name: string | null;
  tenantId: string | null;
  tenantName: string | null;
  workspaceId: string | null;
  membershipRole: string | null;
  workProfile: WorkProfile | null;
  roles: string[];
  /** Role-derived domain ids the session may open (gateway re-authorizes). */
  accessibleDomains: string[];
}

export type AuthUserStatus = "loading" | "authenticated" | "unauthenticated" | "unavailable";

interface AuthUserState {
  user: AuthenticatedUser | null;
  status: AuthUserStatus;
  clearIdentity(): void;
  refreshIdentity(): Promise<void>;
}

const AuthUserContext = createContext<AuthUserState>({ user: null, status: "loading", clearIdentity: () => {}, refreshIdentity: async () => {} });
const stringValue = (value: unknown) => typeof value === "string" && value.trim() ? value : null;
const strings = (value: unknown) => Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

export function AuthenticatedUserProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Pick<AuthUserState, "user" | "status">>({ user: null, status: "loading" });
  const generation = useRef(0);
  const clearIdentity = useCallback(() => {
    generation.current += 1;
    setState({ user: null, status: "unauthenticated" });
    publishRoutedDepartmentProfile(null);
    void mutate(() => true, undefined, { revalidate: false });
  }, []);
  const refreshIdentity = useCallback(async () => {
    const current = ++generation.current;
    setState({ user: null, status: "loading" });
    try {
      const response = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" });
      if (current !== generation.current) return;
      if (response.status === 401 || response.status === 403) {
        setState({ user: null, status: "unauthenticated" });
        return;
      }
      if (!response.ok) throw new Error("identity_unavailable");
      const body = await response.json() as { authenticated?: boolean; user?: Record<string, unknown> } | null;
      if (current !== generation.current) return;
      if (!body?.authenticated || !body.user) {
        setState({ user: null, status: "unauthenticated" });
        return;
      }
      const u = body.user;
      const tenantId = stringValue(u.tenantId);
      const userId = stringValue(u.userId);
      const membershipRole = stringValue(u.membershipRole);
      const workspaceId =
        stringValue(u.workspaceId) ||
        stringValue(u.workspace_id) ||
        (tenantId ? deriveWorkspaceId({ tenantId, userId: userId || "", role: membershipRole || "member" }) : null);
      setState({ user: {
        userId, email: stringValue(u.email), name: stringValue(u.name), tenantId,
        tenantName: stringValue(u.tenantName), workspaceId, membershipRole,
        workProfile: workProfileFromMetadata({ work_profile: u.workProfile }),
        roles: strings(u.roles), accessibleDomains: strings(u.accessibleDomains),
      }, status: "authenticated" });
    } catch {
      if (current === generation.current) setState({ user: null, status: "unavailable" });
    }
  }, []);

  useEffect(() => {
    void refreshIdentity();
    return () => { generation.current += 1; };
  }, [refreshIdentity]);

  return <AuthUserContext.Provider value={{ ...state, clearIdentity, refreshIdentity }}>{children}</AuthUserContext.Provider>;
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
