import { describe, expect, it } from "vitest";
import {
  ACCESS_GRANT_SCOPES as S,
  classifyEpisodeTier,
  evaluateEpisodeAccess,
  evaluateStoreAccess,
  type AccessPrincipal,
  type StoreAccessTarget,
} from "./access-tier";

const NOW = new Date("2026-11-05T12:00:00Z");
const FUTURE = "2026-12-01T00:00:00Z";

function principal(
  kind: AccessPrincipal["kind"],
  scopes: string[],
  extra: Partial<AccessPrincipal> = {}
): AccessPrincipal {
  return {
    kind,
    id: `${kind}-1`,
    tenantId: "t1",
    grant: { id: "g1", tenantId: "t1", scopes, expiresAt: FUTURE },
    ...extra,
  };
}

function target(overrides: Partial<StoreAccessTarget> = {}): StoreAccessTarget {
  return {
    tier: "operational",
    tenantId: "t1",
    resource: "capture",
    operation: "read",
    scope: "organizational",
    ...overrides,
  };
}

describe("operational tier — open to agents and the external world", () => {
  it("lets an agent read and write with a grant", () => {
    const agent = principal("agent", [S.operationalRead, S.operationalWrite]);
    expect(evaluateStoreAccess(agent, target(), NOW).route).toBe("direct");
    expect(evaluateStoreAccess(agent, target({ operation: "write" }), NOW).allowed).toBe(true);
  });

  it("lets an external caller read redacted and write inbound capture only", () => {
    const ext = principal("external", [S.operationalRead, S.operationalWrite]);
    const read = evaluateStoreAccess(ext, target(), NOW);
    expect(read.allowed).toBe(true);
    expect(read.redaction).toBe("redacted");
    expect(evaluateStoreAccess(ext, target({ operation: "write", resource: "capture" }), NOW).allowed).toBe(true);
    expect(
      evaluateStoreAccess(ext, target({ operation: "write", resource: "entity_cache" }), NOW).code
    ).toBe("EXTERNAL_WRITE_NOT_PERMITTED");
  });

  it("is never anonymous: no grant, expired grant, wrong scope, wrong tenant", () => {
    expect(evaluateStoreAccess({ ...principal("agent", []), grant: null }, target(), NOW).code).toBe("GRANT_REQUIRED");
    const expired = principal("agent", [S.operationalRead]);
    expired.grant!.expiresAt = "2026-01-01T00:00:00Z";
    expect(evaluateStoreAccess(expired, target(), NOW).code).toBe("GRANT_EXPIRED");
    expect(evaluateStoreAccess(principal("agent", [S.operationalRead]), target({ operation: "write" }), NOW).code).toBe(
      "GRANT_SCOPE_MISMATCH"
    );
    expect(evaluateStoreAccess(principal("agent", [S.operationalRead]), target({ tenantId: "t2" }), NOW).code).toBe(
      "TENANT_MISMATCH"
    );
  });

  it("denies browsers, models and host MCP a direct connection", () => {
    for (const kind of ["browser", "model", "host-mcp", "unknown"] as const) {
      expect(evaluateStoreAccess(principal(kind, [S.operationalRead]), target(), NOW).code).toBe(
        "PRINCIPAL_NOT_PERMITTED"
      );
    }
  });

  it("keeps human scope private to its owner, and ai scope to its agent", () => {
    const human = principal("human", [S.operationalRead], { id: "u1" });
    expect(evaluateStoreAccess(human, target({ scope: "human", ownerId: "u1" }), NOW).allowed).toBe(true);
    expect(evaluateStoreAccess(human, target({ scope: "human", ownerId: "u2" }), NOW).code).toBe("SCOPE_NOT_OWNED");
    const service = principal("service", [S.operationalRead]);
    expect(evaluateStoreAccess(service, target({ scope: "human", ownerId: "u1" }), NOW).code).toBe("SCOPE_NOT_OWNED");
    const agentForU1 = principal("agent", [S.operationalRead], { onBehalfOf: "u1" });
    expect(evaluateStoreAccess(agentForU1, target({ scope: "human", ownerId: "u1" }), NOW).allowed).toBe(true);
    const agent = principal("agent", [S.operationalRead], { id: "a1" });
    expect(evaluateStoreAccess(agent, target({ scope: "ai", ownerId: "a1" }), NOW).allowed).toBe(true);
    expect(evaluateStoreAccess(agent, target({ scope: "ai", ownerId: "a2" }), NOW).code).toBe("SCOPE_NOT_OWNED");
    expect(
      evaluateStoreAccess(principal("external", [S.operationalRead]), target({ scope: "ai", ownerId: "a1" }), NOW).allowed
    ).toBe(false);
  });

  it("limits deletion to a service", () => {
    expect(
      evaluateStoreAccess(principal("agent", [S.operationalDelete]), target({ operation: "delete" }), NOW).code
    ).toBe("PRINCIPAL_NOT_PERMITTED");
    expect(
      evaluateStoreAccess(principal("service", [S.operationalDelete]), target({ operation: "delete" }), NOW).allowed
    ).toBe(true);
  });
});

describe("fortress tier — access protected", () => {
  const fortress = (o: Partial<StoreAccessTarget> = {}) =>
    target({ tier: "fortress", resource: "canonical_entity", ...o });

  it("refuses an agent or external write and redirects to an operational candidate", () => {
    for (const kind of ["agent", "external", "human"] as const) {
      const d = evaluateStoreAccess(
        principal(kind, [S.operationalWrite, S.canonicalWrite]),
        fortress({ operation: "write" }),
        NOW
      );
      expect(d.code).toBe("FORTRESS_DIRECT_ACCESS");
      expect(d.redirect).toBe("operational_candidate");
    }
  });

  it("routes a service write through the promotion queue and needs the canonical grant", () => {
    const ok = evaluateStoreAccess(principal("service", [S.canonicalWrite]), fortress({ operation: "write" }), NOW);
    expect(ok.route).toBe("promotion_queue");
    expect(
      evaluateStoreAccess(principal("service", [S.operationalWrite]), fortress({ operation: "write" }), NOW).code
    ).toBe("GRANT_SCOPE_MISMATCH");
  });

  it("serves agents and external callers projections only, redacted for external", () => {
    const agent = evaluateStoreAccess(principal("agent", [S.projectionRead]), fortress(), NOW);
    expect(agent.route).toBe("projection");
    expect(agent.redaction).toBe("policy");
    const ext = evaluateStoreAccess(principal("external", [S.projectionRead]), fortress(), NOW);
    expect(ext.route).toBe("projection");
    expect(ext.redaction).toBe("redacted");
    expect(evaluateStoreAccess(principal("agent", [S.operationalRead]), fortress(), NOW).code).toBe(
      "GRANT_SCOPE_MISMATCH"
    );
  });

  it("lets only a service with the fortress read grant read directly", () => {
    expect(evaluateStoreAccess(principal("service", [S.fortressRead]), fortress(), NOW).route).toBe("direct");
  });

  it("is append-oriented for everyone", () => {
    for (const kind of ["service", "agent"] as const) {
      expect(
        evaluateStoreAccess(principal(kind, [S.operationalDelete, S.canonicalWrite]), fortress({ operation: "delete" }), NOW)
          .code
      ).toBe("FORTRESS_APPEND_ONLY");
    }
  });

  it("never holds human or ai scope", () => {
    expect(
      evaluateStoreAccess(principal("service", [S.canonicalWrite]), fortress({ operation: "write", scope: "ai", ownerId: "a1" }), NOW)
        .code
    ).toBe("SCOPE_NOT_FORTRESS_ELIGIBLE");
  });
});

describe("memory episodes — same technique", () => {
  const base = { tenantId: "t1", scope: "organizational" as const, ownerId: null };

  it("classifies by promotion, not by where the row sits", () => {
    expect(classifyEpisodeTier({ ...base, promotionState: "candidate", promotedAt: null })).toBe("operational");
    expect(classifyEpisodeTier({ ...base, promotionState: "approved", promotedAt: null })).toBe("operational");
    expect(classifyEpisodeTier({ ...base, promotionState: "promoted", promotedAt: "2026-11-01T00:00:00Z" })).toBe("fortress");
    expect(classifyEpisodeTier({ ...base, promotionState: "revoked", promotedAt: "2026-11-01T00:00:00Z" })).toBe("fortress");
    expect(classifyEpisodeTier({ ...base, promotionState: "rejected", promotedAt: null })).toBe("operational");
    expect(
      classifyEpisodeTier({ ...base, scope: "human", ownerId: "u1", promotionState: null, promotedAt: null })
    ).toBe("operational");
  });

  it("lets an agent write an unpromoted episode and an external caller read it redacted", () => {
    const ep = { ...base, promotionState: "candidate" as const, promotedAt: null };
    const w = evaluateEpisodeAccess(principal("agent", [S.operationalWrite]), ep, "write", NOW);
    expect(w).toMatchObject({ allowed: true, tier: "operational" });
    const r = evaluateEpisodeAccess(principal("external", [S.operationalRead]), ep, "read", NOW);
    expect(r).toMatchObject({ allowed: true, redaction: "redacted" });
  });

  it("locks a promoted episode: no agent write, no delete, projection read only", () => {
    const ep = { ...base, promotionState: "promoted" as const, promotedAt: "2026-11-01T00:00:00Z" };
    const agent = principal("agent", [S.operationalWrite, S.operationalRead, S.projectionRead]);
    expect(evaluateEpisodeAccess(agent, ep, "write", NOW)).toMatchObject({
      allowed: false,
      code: "FORTRESS_DIRECT_ACCESS",
      tier: "fortress",
    });
    expect(evaluateEpisodeAccess(agent, ep, "delete", NOW).code).toBe("FORTRESS_APPEND_ONLY");
    expect(evaluateEpisodeAccess(agent, ep, "read", NOW)).toMatchObject({ allowed: true, route: "projection" });
  });

  it("keeps a human-scope episode private", () => {
    const ep = { tenantId: "t1", scope: "human" as const, ownerId: "u1", promotionState: null, promotedAt: null };
    expect(evaluateEpisodeAccess(principal("human", [S.operationalRead], { id: "u2" }), ep, "read", NOW).code).toBe(
      "SCOPE_NOT_OWNED"
    );
  });
});
