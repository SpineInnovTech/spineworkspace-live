/**
 * Store access tiers — who may touch which half of the Spine store.
 *
 *   operational — open to agents and the external world. Captures, candidates,
 *                 signals, working state and un-promoted memory episodes live
 *                 here (D1 / KV / Vectorize / Durable Objects). Access is by
 *                 scoped, expiring grant, tenant-bound, never anonymous.
 *   fortress    — access protected. Canonical truth, the audit plane and
 *                 promoted memory episodes (Neon). No agent, external caller,
 *                 browser or model touches it directly. Reads go through an
 *                 authorized projection; writes go through the canonical write
 *                 boundary behind an approved promotion. It is append-oriented:
 *                 nothing is deleted, only superseded or revoked.
 *
 * Memory episodes use the same technique. An episode is born operational, so
 * agents can write it and external consumers can read it within scope. It
 * becomes fortress only when an organizational promotion has promoted it, and
 * from that moment it is immutable to everyone except the promotion path.
 *
 * Storage does not create truth: the tier follows promotion status and scope,
 * not the table a row happens to sit in.
 */

import type { PromotionScope, PromotionState } from "./promotion";

export const STORE_TIERS = ["operational", "fortress"] as const;
export type StoreTier = (typeof STORE_TIERS)[number];

export type AccessPrincipalKind =
  | "service"
  | "agent"
  | "external"
  | "human"
  | "browser"
  | "model"
  | "host-mcp"
  | "unknown";

export type StoreOperation = "read" | "write" | "delete";

export type StoreResourceKind =
  | "capture"
  | "candidate"
  | "signal"
  | "entity_cache"
  | "memory_episode"
  | "canonical_entity"
  | "audit_record";

/** Grant scopes this contract understands. */
export const ACCESS_GRANT_SCOPES = {
  operationalRead: "spine:operational:read",
  operationalWrite: "spine:operational:write",
  operationalDelete: "spine:operational:delete",
  projectionRead: "spine:projection:read",
  fortressRead: "spine:fortress:read",
  canonicalWrite: "spine:canonical:write",
} as const;

export interface AccessGrant {
  id: string;
  tenantId: string;
  scopes: readonly string[];
  expiresAt?: string | null;
}

export interface AccessPrincipal {
  kind: AccessPrincipalKind;
  id: string;
  tenantId: string;
  /** Verified server-side. Never taken from the caller's own claim. */
  grant?: AccessGrant | null;
  /** The human an agent is acting for, resolved server-side. */
  onBehalfOf?: string | null;
}

export interface StoreAccessTarget {
  tier: StoreTier;
  tenantId: string;
  resource: StoreResourceKind;
  operation: StoreOperation;
  scope: PromotionScope;
  /** Human scope: the owning user. AI scope: the owning agent. */
  ownerId?: string | null;
}

export type StoreAccessDenialCode =
  | "TENANT_MISMATCH"
  | "PRINCIPAL_NOT_PERMITTED"
  | "GRANT_REQUIRED"
  | "GRANT_EXPIRED"
  | "GRANT_SCOPE_MISMATCH"
  | "SCOPE_NOT_OWNED"
  | "SCOPE_NOT_FORTRESS_ELIGIBLE"
  | "FORTRESS_DIRECT_ACCESS"
  | "FORTRESS_APPEND_ONLY"
  | "EXTERNAL_WRITE_NOT_PERMITTED";

/**
 * How an allowed request reaches the data.
 *   direct          — straight to the store.
 *   projection      — through an authorized projection, never raw rows.
 *   promotion_queue — through the canonical write boundary, behind a promotion.
 */
export type StoreAccessRoute = "direct" | "projection" | "promotion_queue";

export type StoreAccessRedaction = "none" | "policy" | "redacted";

export interface StoreAccessDecision {
  allowed: boolean;
  code: StoreAccessDenialCode | null;
  reason: string;
  route: StoreAccessRoute | null;
  redaction: StoreAccessRedaction;
  /** Set on a denied fortress write: where the caller should send it instead. */
  redirect: "operational_candidate" | null;
}

function deny(
  code: StoreAccessDenialCode,
  reason: string,
  redirect: StoreAccessDecision["redirect"] = null
): StoreAccessDecision {
  return { allowed: false, code, reason, route: null, redaction: "none", redirect };
}

function allow(
  route: StoreAccessRoute,
  reason: string,
  redaction: StoreAccessRedaction = "none"
): StoreAccessDecision {
  return { allowed: true, code: null, reason, route, redaction, redirect: null };
}

/** Principals that reach a store at all. The rest act only through one of these. */
const DIRECT_PRINCIPALS: ReadonlySet<AccessPrincipalKind> = new Set<AccessPrincipalKind>([
  "service",
  "agent",
  "external",
  "human",
]);

/** What an external caller may write into the operational tier: inbound capture only. */
const EXTERNAL_WRITABLE: ReadonlySet<StoreResourceKind> = new Set<StoreResourceKind>([
  "capture",
  "candidate",
  "signal",
  "memory_episode",
]);

function checkGrant(
  principal: AccessPrincipal,
  required: string,
  now: Date
): StoreAccessDecision | null {
  const grant = principal.grant;
  if (!grant) {
    return deny("GRANT_REQUIRED", `${principal.kind} ${principal.id} holds no grant; ${required} required`);
  }
  if (grant.tenantId !== principal.tenantId) {
    return deny("TENANT_MISMATCH", `grant ${grant.id} was issued for a different tenant`);
  }
  if (grant.expiresAt && Date.parse(grant.expiresAt) <= now.getTime()) {
    return deny("GRANT_EXPIRED", `grant ${grant.id} expired at ${grant.expiresAt}`);
  }
  if (!grant.scopes.includes(required)) {
    return deny("GRANT_SCOPE_MISMATCH", `grant ${grant.id} does not carry ${required}`);
  }
  return null;
}

function scopeOwnershipDenial(
  principal: AccessPrincipal,
  target: StoreAccessTarget
): StoreAccessDecision | null {
  if (target.scope === "organizational") return null;
  if (!target.ownerId) {
    return deny("SCOPE_NOT_OWNED", `${target.scope} scope data has no owner and cannot be accessed`);
  }
  if (target.scope === "human") {
    const actingFor = principal.kind === "human" ? principal.id : principal.onBehalfOf;
    if (actingFor !== target.ownerId) {
      return deny("SCOPE_NOT_OWNED", "human scope is private to its owner; no other principal may reach it");
    }
    return null;
  }
  // ai scope: bounded to the owning agent, or the platform service.
  if (principal.kind === "service") return null;
  if (principal.kind === "agent" && principal.id === target.ownerId) return null;
  return deny("SCOPE_NOT_OWNED", "ai continuity scope is bounded to its owning agent");
}

export function evaluateStoreAccess(
  principal: AccessPrincipal,
  target: StoreAccessTarget,
  now: Date = new Date()
): StoreAccessDecision {
  if (principal.tenantId !== target.tenantId) {
    return deny("TENANT_MISMATCH", "principal and target belong to different tenants");
  }

  const ownership = scopeOwnershipDenial(principal, target);
  if (ownership) return ownership;

  if (target.tier === "fortress") return evaluateFortress(principal, target, now);
  return evaluateOperational(principal, target, now);
}

function evaluateOperational(
  principal: AccessPrincipal,
  target: StoreAccessTarget,
  now: Date
): StoreAccessDecision {
  if (!DIRECT_PRINCIPALS.has(principal.kind)) {
    return deny(
      "PRINCIPAL_NOT_PERMITTED",
      `${principal.kind} never holds a store connection; it acts through an agent or human principal`
    );
  }

  if (target.operation === "delete") {
    if (principal.kind !== "service") {
      return deny("PRINCIPAL_NOT_PERMITTED", "only a platform service may delete operational records");
    }
    return (
      checkGrant(principal, ACCESS_GRANT_SCOPES.operationalDelete, now) ??
      allow("direct", "service deletion of an operational record")
    );
  }

  if (principal.kind === "external") {
    if (target.scope !== "organizational") {
      return deny("SCOPE_NOT_OWNED", "external callers reach organizational scope only");
    }
    if (target.operation === "write" && !EXTERNAL_WRITABLE.has(target.resource)) {
      return deny(
        "EXTERNAL_WRITE_NOT_PERMITTED",
        `external callers may write capture, candidates, signals and episodes, not ${target.resource}`
      );
    }
  }

  const required =
    target.operation === "read"
      ? ACCESS_GRANT_SCOPES.operationalRead
      : ACCESS_GRANT_SCOPES.operationalWrite;
  const grantDenial = checkGrant(principal, required, now);
  if (grantDenial) return grantDenial;

  return allow(
    "direct",
    `${principal.kind} ${target.operation} on operational ${target.resource}`,
    principal.kind === "external" ? "redacted" : "none"
  );
}

function evaluateFortress(
  principal: AccessPrincipal,
  target: StoreAccessTarget,
  now: Date
): StoreAccessDecision {
  if (target.scope !== "organizational") {
    return deny(
      "SCOPE_NOT_FORTRESS_ELIGIBLE",
      `${target.scope} scope is never canonical by default; only organizational scope lives in the fortress`
    );
  }

  if (target.operation === "delete") {
    return deny(
      "FORTRESS_APPEND_ONLY",
      "the fortress is append-oriented; supersede or revoke instead of deleting"
    );
  }

  if (target.operation === "write") {
    if (principal.kind !== "service") {
      return deny(
        "FORTRESS_DIRECT_ACCESS",
        `${principal.kind} may not write the fortress; submit an operational candidate for promotion`,
        "operational_candidate"
      );
    }
    return (
      checkGrant(principal, ACCESS_GRANT_SCOPES.canonicalWrite, now) ??
      allow("promotion_queue", "service write behind an approved promotion")
    );
  }

  // read
  if (principal.kind === "service") {
    const direct = checkGrant(principal, ACCESS_GRANT_SCOPES.fortressRead, now);
    if (!direct) return allow("direct", "service read of the fortress");
  }
  if (!DIRECT_PRINCIPALS.has(principal.kind) && principal.kind !== "browser") {
    return deny(
      "PRINCIPAL_NOT_PERMITTED",
      `${principal.kind} never reads the fortress; it receives projections via an agent or human`
    );
  }
  const grantDenial = checkGrant(principal, ACCESS_GRANT_SCOPES.projectionRead, now);
  if (grantDenial) return grantDenial;
  return allow(
    "projection",
    `${principal.kind} reads the fortress only through an authorized projection`,
    principal.kind === "external" ? "redacted" : "policy"
  );
}

// ---------------------------------------------------------------------------
// Memory episodes — same technique
// ---------------------------------------------------------------------------

export interface MemoryEpisodeFacts {
  tenantId: string;
  scope: PromotionScope;
  ownerId?: string | null;
  promotionState: PromotionState | null;
  /** Set once a promotion has committed this episode to the fortress. */
  promotedAt: string | null;
}

/**
 * An episode is fortress only if it is organizational and has actually been
 * promoted. Superseded or revoked episodes that were once promoted stay in the
 * fortress (append-oriented); a candidate that never promoted never enters it.
 */
export function classifyEpisodeTier(facts: MemoryEpisodeFacts): StoreTier {
  return facts.scope === "organizational" && facts.promotedAt !== null ? "fortress" : "operational";
}

export function evaluateEpisodeAccess(
  principal: AccessPrincipal,
  episode: MemoryEpisodeFacts,
  operation: StoreOperation,
  now: Date = new Date()
): StoreAccessDecision & { tier: StoreTier } {
  const tier = classifyEpisodeTier(episode);
  const decision = evaluateStoreAccess(
    principal,
    {
      tier,
      tenantId: episode.tenantId,
      resource: "memory_episode",
      operation,
      scope: episode.scope,
      ownerId: episode.ownerId ?? null,
    },
    now
  );
  return { ...decision, tier };
}
