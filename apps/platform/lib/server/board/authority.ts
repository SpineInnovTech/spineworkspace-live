import "server-only";

import { createTraceId } from "@spineworkspace/projection-contracts";

import { changeAuthorityRequired, resolveActor } from "../session";
import {
  BOARD_POLICY_VERSION,
  permissionsForRole,
  roleForProfile,
} from "./policy";
import type { BoardActor } from "./types";

/**
 * Server-side authority for the Platform Board.
 *
 * The browser may *ask* for a tenant, workspace or role; it never grants one.
 * Everything below is derived from the verified session (or a verified API
 * key) and the versioned policy in `policy.ts`. Enforcement happens in the API
 * dispatcher — never in a menu.
 */

export {
  BOARD_POLICY_VERSION,
  BoardAuthorizationError,
  hasPermission,
  permissionsForRole,
  requirePermission,
  roleForProfile,
  TENANT_WIDE_SCOPE,
} from "./policy";

/** A member's change is refused by role, not by the age of the sign-in. */
export { changeAuthorityRequired };

/**
 * Resolve the effective Board actor. Returns `null` when there is no verified
 * identity at all (the caller answers 401).
 */
export async function resolveBoardActor(request: Request): Promise<BoardActor | null> {
  const actor = await resolveActor(request);
  if (!actor) return null;

  // Local API keys have no Gateway-bound workspace or Board permission scope.
  if (actor.via !== "session" || !actor.workspaceId) return null;
  const role = roleForProfile(actor.profile);

  return {
    userId: actor.userId,
    tenantId: actor.tenantId,
    workspaceId: actor.workspaceId,
    role,
    profile: actor.profile,
    via: actor.via,
    permissions: permissionsForRole(role),
    policyVersion: BOARD_POLICY_VERSION,
    traceId: createTraceId(),
  };
}
