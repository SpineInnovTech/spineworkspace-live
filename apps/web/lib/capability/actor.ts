/**
 * Capability-actor resolution for BFF capability routes.
 *
 * Identity is resolved from the trusted session boundary (Descope/Clerk) and
 * the signed onboarding cookie. The browser never asserts its own tenant or
 * role. The resulting actor shape matches the Govern `ActorContext` contract.
 */

import type { NextRequest } from "next/server";

import {
  ONBOARDING_COOKIE,
  decodeOnboardingState,
  type OnboardingServerState,
} from "@/lib/onboarding/server-state";

function getCookie(request: NextRequest | Request, name: string): string | undefined {
  if ("cookies" in request && request.cookies?.get) {
    return request.cookies.get(name)?.value;
  }
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return undefined;
  const match = cookieHeader.match(new RegExp(`(?:^|\\s)${name}=([^;]+)`));
  return match?.[1];
}

export interface CapabilityActor {
  actorId: string;
  actorType: "human";
  tenantId: string;
  workspaceId: string;
  roles: string[];
  permissions: string[];
}

const DEFAULT_TENANT = process.env.NEXT_PUBLIC_TENANT_ID || "iw-customer-zero";

function rolePermissions(role: string): string[] {
  const normalized = role.toLowerCase().trim();
  switch (normalized) {
    case "owner":
    case "admin":
      return [
        "work:read",
        "work:write",
        "spine:store:propose",
        "twin:ask",
        "twin:assign",
        "proposal:approve",
        "platform:governance:read",
        "capability.execute",
      ];
    case "manager":
    case "approver":
      return [
        "work:read",
        "capability.execute",
        "proposal:approve",
        "platform:governance:read",
      ];
    case "member":
    default:
      return ["work:read"];
  }
}

/**
 * Resolve the current actor for a capability BFF request.
 *
 * Priority:
 *   1. Clerk session userId (when configured) — the canonical One Access actor.
 *   2. Onboarding cookie profile — tenant, role, and a stable derived actorId.
 *   3. Fail closed (return null) when no identity boundary is present.
 */
export async function resolveCapabilityActor(
  request: NextRequest | Request
): Promise<CapabilityActor | null> {
  const cookieValue = getCookie(request, ONBOARDING_COOKIE);
  let onboarding: OnboardingServerState | null = null;
  if (cookieValue) {
    onboarding = await decodeOnboardingState(cookieValue);
  }

  let actorId: string | undefined;
  if (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    try {
      const { auth } = await import("@clerk/nextjs/server");
      const { userId } = await auth();
      if (userId) actorId = userId;
    } catch {
      // Clerk not configured or auth failed — fall through to onboarding-derived id.
    }
  }

  const tenantId = onboarding?.tenantId || DEFAULT_TENANT;
  const workspaceId = tenantId;
  const profile = onboarding?.profile ?? {};

  if (!actorId) {
    const email = typeof profile.email === "string" ? profile.email : undefined;
    if (!email) return null;
    actorId = `usr_${email}`;
  }

  const role = typeof profile.role === "string" ? profile.role : "Member";
  const roles = [role];
  const permissions = rolePermissions(role);

  return {
    actorId,
    actorType: "human",
    tenantId,
    workspaceId,
    roles,
    permissions,
  };
}

/**
 * Headers that Govern/Hermes expect from a trusted internal caller.
 */
export function actorHeaders(actor: CapabilityActor): Record<string, string> {
  return {
    "x-actor-id": actor.actorId,
    "x-actor-type": actor.actorType,
    "x-actor-roles": actor.roles.join(","),
    "x-actor-permissions": actor.permissions.join(","),
    "x-tenant-id": actor.tenantId,
    "x-workspace-id": actor.workspaceId,
  };
}
