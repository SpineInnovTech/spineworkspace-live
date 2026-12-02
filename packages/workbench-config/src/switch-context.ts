/**
 * From a verified Gateway actor to a switchable workspace.
 *
 * The switcher must never be fed by anything the browser can forge. This module takes the actor response that the
 * Gateway returns for the caller's credential and turns it into a `SwitchRequest`; every field is checked, and a
 * missing or contradictory field throws instead of defaulting.
 *
 * Three checks matter, because each one is a real failure mode:
 *
 *   - no tenant: an actor without a tenant is not a workspace user, so there is nothing to switch between;
 *   - tenant mismatch: asking for a tenant the actor does not belong to is cross-tenant access, and it throws;
 *   - unknown entitlement: a typo'd entitlement silently hides a product, so it throws instead of being ignored.
 */

import { switchTargets, type SharedApplicationId, type SwitchTarget } from "./application-switching";

export const ROLES = ["owner", "admin", "lead", "member", "viewer", "operator"] as const;
export type ActorRole = (typeof ROLES)[number];

/** The entitlements a tenant can hold. Extending this list is a product decision, not a typo fix. */
export const ENTITLEMENTS = ["ai-workbench", "spine-fabric", "platform-console", "marketplace"] as const;
export type Entitlement = (typeof ENTITLEMENTS)[number];

export interface GatewayActor {
  userId: string;
  tenantId?: string | null;
  role?: string | null;
  entitlements?: readonly string[] | null;
  issuer?: string | null;
}

export interface SwitchContext {
  userId: string;
  tenantId: string;
  role: ActorRole;
  entitlements: readonly Entitlement[];
  isOperator: boolean;
}

export class SwitchContextError extends Error {
  constructor(readonly reason: "no-tenant" | "tenant-mismatch" | "unknown-role" | "unknown-entitlement" | "no-subject", message: string) {
    super(message);
    this.name = "SwitchContextError";
  }
}

/**
 * Validate an actor response. `requestedTenantId` is what the browser asked for; it must equal the actor's own
 * tenant, which is the cross-tenant gate.
 */
export function resolveSwitchContext(actor: GatewayActor, options: { requestedTenantId?: string } = {}): SwitchContext {
  if (!actor?.userId) throw new SwitchContextError("no-subject", "Actor has no subject; a switch requires a verified session");
  if (!actor.tenantId) throw new SwitchContextError("no-tenant", "Actor has no tenant; there is no workspace to switch in");
  if (options.requestedTenantId && options.requestedTenantId !== actor.tenantId) {
    throw new SwitchContextError("tenant-mismatch", "Requested tenant does not match the verified actor tenant");
  }
  const role = (actor.role ?? "").toLowerCase();
  if (!ROLES.includes(role as ActorRole)) {
    throw new SwitchContextError("unknown-role", `Unknown role: ${actor.role ?? "(none)"}`);
  }
  const entitlements: Entitlement[] = [];
  for (const raw of actor.entitlements ?? []) {
    const name = raw.toLowerCase();
    if (!ENTITLEMENTS.includes(name as Entitlement)) {
      throw new SwitchContextError("unknown-entitlement", `Unknown entitlement: ${raw}`);
    }
    if (!entitlements.includes(name as Entitlement)) entitlements.push(name as Entitlement);
  }
  return {
    userId: actor.userId,
    tenantId: actor.tenantId,
    role: role as ActorRole,
    entitlements,
    isOperator: role === "operator",
  };
}

/** The switcher for a verified actor, in one call. Throws rather than degrading to a default tenant. */
export function switchTargetsForActor(
  actor: GatewayActor,
  options: { current: SharedApplicationId; requestedTenantId?: string },
): { context: SwitchContext; targets: SwitchTarget[] } {
  const context = resolveSwitchContext(actor, options);
  return {
    context,
    targets: switchTargets({
      current: options.current,
      entitlements: context.entitlements,
      isOperator: context.isOperator,
    }),
  };
}

/**
 * Cookie scope for a shared session. Every application is a different host, so the cookie must be issued for the
 * registrable domain; issuing it per-host is what produces "signed in here, signed out there".
 */
export function sessionCookieDomain(host: string): string {
  const bare = host.toLowerCase().replace(/:\d+$/, "").replace(/^www\./, "");
  if (bare === "test.spineworkspace.com" || bare.endsWith(".test.spineworkspace.com")) return "test.spineworkspace.com";
  if (bare === "spineworkspace.com" || bare.endsWith(".spineworkspace.com")) return "spineworkspace.com";
  throw new SwitchContextError("no-tenant", `Host ${host} is not a Spine workspace host; refusing to scope a session cookie`);
}
