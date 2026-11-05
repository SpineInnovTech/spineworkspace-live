import "server-only";

import { createTraceId } from "@spineworkspace/projection-contracts";

import { resolveActor } from "../session";
import {
  BOARD_POLICY_VERSION,
  permissionsForRole,
  roleForProfile,
  TENANT_WIDE_SCOPE,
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

/**
 * Resolve the effective Board actor. Returns `null` when there is no verified
 * identity at all (the caller answers 401).
 */
export async function resolveBoardActor(request: Request): Promise<BoardActor | null> {
  const actor = await resolveActor(request);
  if (!actor) return null;

  const role = roleForProfile(actor.profile);
  const requestedWorkspace = request.headers.get("x-workspace-id")?.trim();

  return {
    userId: actor.userId,
    tenantId: actor.tenantId,
    // A workspace header is a *request*. It is only honoured as a scope
    // selector inside the tenant the session already proved; it can never
    // widen access, because every query is additionally filtered by tenant.
    workspaceId:
      requestedWorkspace && requestedWorkspace.length > 0
        ? requestedWorkspace
        : TENANT_WIDE_SCOPE,
    role,
    profile: actor.profile,
    via: actor.via,
    permissions: permissionsForRole(role),
    policyVersion: BOARD_POLICY_VERSION,
    traceId: createTraceId(),
  };
}
