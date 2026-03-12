/**
 * useAuthGuard — Workspace authorization layer
 *
 * Provides:
 * - Tenant isolation: returns real tenantId from auth session (never falls back to "t1")
 * - Module access control: validates a module is allowed for the current CTX + role
 * - AdminGuard: checks if the current user has admin/bizops role
 *
 * This is the single source of truth for frontend authorization checks.
 * Backend authorization is separately enforced via RLS (Supabase) and JWT scoping.
 */

import { useMemo } from "react";
import { useAuth } from "./auth-provider";
import type { CTXEnum, L1Module } from "../spine/types";

// ─── RBAC: Admin-only modules ───────────────────────────────────────────────
export const ADMIN_ONLY_MODULES: L1Module[] = ["RBAC", "Admin"];

// ─── RBAC: Role-restricted modules ──────────────────────────────────────────
// Maps module → set of CTX keys that may access it
const MODULE_ACCESS_MAP: Partial<Record<L1Module, Set<CTXEnum>>> = {
  "RBAC":      new Set(["CTX_BIZOPS"]),
  "Admin":     new Set(["CTX_BIZOPS"]),
  "Approvals": new Set(["CTX_BIZOPS", "CTX_FINANCE", "CTX_LEGAL"]),
  "Pipeline":  new Set(["CTX_SALES", "CTX_BIZOPS", "CTX_REVOPS" as CTXEnum]),
  "Deals":     new Set(["CTX_SALES", "CTX_BIZOPS"]),
  "Forecasting": new Set(["CTX_SALES", "CTX_BIZOPS"]),
  "Campaigns": new Set(["CTX_MARKETING", "CTX_BIZOPS"]),
  "Email Studio": new Set(["CTX_MARKETING", "CTX_BIZOPS"]),
  "Social":    new Set(["CTX_MARKETING", "CTX_BIZOPS"]),
  "Attribution": new Set(["CTX_MARKETING", "CTX_BIZOPS"]),
  "Risks":     new Set(["CTX_CS", "CTX_BIZOPS"]),
  "Expansion": new Set(["CTX_CS", "CTX_BIZOPS"]),
  "Subscriptions": new Set(["CTX_BIZOPS", "CTX_FINANCE"]),
  "AR/AP": new Set(["CTX_FINANCE", "CTX_BIZOPS"]),
};

// Role names that are treated as admin/super-user
const ADMIN_ROLES = new Set(["business-ops", "admin", "superadmin"]);

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useAuthGuard(activeCtx?: CTXEnum) {
  const { user, session } = useAuth();

  /**
   * tenantId: always the Supabase user UID — never falls back to a shared "t1" default.
   * This is passed to all Spine / Domain API calls to scope data to the current user's tenant.
   */
  const tenantId = useMemo<string>(() => {
    return user?.id ?? session?.user?.id ?? "anonymous";
  }, [user?.id, session?.user?.id]);

  /**
   * accessToken: JWT from Supabase session — must be sent in Authorization header.
   */
  const accessToken = session?.access_token ?? null;

  /**
   * isAuthenticated: true only when a valid session with a real user ID exists.
   */
  const isAuthenticated = useMemo<boolean>(() => {
    return !!(user?.id && session?.access_token);
  }, [user?.id, session?.access_token]);

  /**
   * userRole: extracted from Supabase user_metadata, normalized to lowercase.
   */
  const userRole = useMemo<string>(() => {
    return (user?.user_metadata?.role as string | undefined)?.toLowerCase() ?? "viewer";
  }, [user?.user_metadata?.role]);

  /**
   * isAdmin: true when role is one of the recognized admin roles or CTX is BIZOPS.
   */
  const isAdmin = useMemo<boolean>(() => {
    if (ADMIN_ROLES.has(userRole)) return true;
    if (activeCtx === "CTX_BIZOPS") return true;
    return false;
  }, [userRole, activeCtx]);

  /**
   * canAccessModule: checks that the current CTX is allowed to access the module.
   * Returns true for modules with no explicit restriction (open to all authorized CTXes).
   */
  const canAccessModule = useMemo(() => {
    return (module: L1Module): boolean => {
      if (!isAuthenticated) return false;
      const allowed = MODULE_ACCESS_MAP[module];
      if (!allowed) return true; // No restriction → accessible to any authenticated CTX
      if (!activeCtx) return false;
      return allowed.has(activeCtx);
    };
  }, [isAuthenticated, activeCtx]);

  return {
    tenantId,
    accessToken,
    isAuthenticated,
    userRole,
    isAdmin,
    canAccessModule,
  };
}
