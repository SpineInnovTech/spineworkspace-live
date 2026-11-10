import type { BoardActor, BoardPermission, BoardRole } from "./types";

/**
 * The Board's role→permission policy.
 *
 * Kept free of server-only imports so the policy can be unit tested directly
 * and so there is exactly one place that decides what a role may do. The API
 * dispatcher enforces it; the sidebar only mirrors it.
 */

export const BOARD_POLICY_VERSION = "board-policy/2026-11-05";

/**
 * Scope sentinel for configuration that applies to the whole tenant rather
 * than one workspace. It is a scope constant, not an infrastructure id.
 */
export const TENANT_WIDE_SCOPE = "tenant-wide";

const ROLE_PERMISSIONS: Record<BoardRole, readonly BoardPermission[]> = {
  owner: [
    "board.read",
    "board.admin.read",
    "board.configure",
    "board.activate",
    "board.audit.read",
    "board.billing.read",
    "board.developer.read",
  ],
  admin: [
    "board.read",
    "board.admin.read",
    "board.configure",
    "board.activate",
    "board.audit.read",
    "board.billing.read",
    "board.developer.read",
  ],
  operator: [
    "board.read",
    "board.admin.read",
    "board.configure",
    "board.activate",
    "board.audit.read",
  ],
  member: ["board.read"],
  guest: ["board.read"],
};

/**
 * Session profiles are the coarse identity the shared session carries. The
 * Board maps them onto its own role vocabulary; an unknown profile is treated
 * as the least-privileged role rather than failing open.
 */
const PROFILE_ROLE: Record<string, BoardRole> = {
  owner: "owner",
  admin: "admin",
  operator: "operator",
  integrator: "operator",
  analyst: "member",
  member: "member",
  guest: "guest",
};

export function roleForProfile(profile: string): BoardRole {
  return PROFILE_ROLE[profile.trim().toLowerCase()] ?? "guest";
}

export function permissionsForRole(role: BoardRole): readonly BoardPermission[] {
  return ROLE_PERMISSIONS[role];
}

export function hasPermission(actor: BoardActor, permission: BoardPermission): boolean {
  return actor.permissions.includes(permission);
}

export class BoardAuthorizationError extends Error {
  constructor(
    readonly status: 401 | 403,
    message: string,
    readonly requiredPermission?: BoardPermission
  ) {
    super(message);
    this.name = "BoardAuthorizationError";
  }
}

/** Throws unless the actor holds `permission`. */
export function requirePermission(actor: BoardActor, permission: BoardPermission): void {
  if (!hasPermission(actor, permission)) {
    throw new BoardAuthorizationError(
      403,
      `Your role (${actor.role}) does not include ${permission}.`,
      permission
    );
  }
}
