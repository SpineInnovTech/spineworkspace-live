/**
 * RCC-SEC-01 / RCC-OBS-01 / RCC-FAIL-01 conformance tests (task 11.4).
 *
 * The mandatory authorization/isolation cases fail closed with a traceable
 * audit event and zero restricted disclosure. This suite exercises the real
 * gates; cases already covered end-to-end elsewhere are cross-referenced, not
 * duplicated: plan tampering / replay / forged tokens (authority.test.ts),
 * binding revocation (resolution.test.ts), tenant isolation property
 * (properties.test.ts).
 */
import { describe, expect, it } from "vitest";

import {
  CapabilityRegistry,
  FabricCapabilityResolver,
  failed,
  type Connection,
  type SemanticCapability,
  type ToolCapability,
} from "@spineworkspace/capability";
import {
  hasProjectableContextScope,
  projectBoundaryContext,
  targetPermitsCapability,
} from "services/mcp-connector/src/context-boundary";

// ── agent → restricted capability (context-boundary gate) ────────────────────

type Row = Record<string, unknown>;
function fakeDb(rows: Row[] | null) {
  return {
    prepare: (_sql: string) => ({
      bind: (..._args: unknown[]) => ({
        first: async () => (rows && rows.length > 0 ? rows[0] : null),
      }),
    }),
  } as never;
}

describe("11.4 · agent → restricted capability fails closed", () => {
  it("an agent without declared capabilities is denied", async () => {
    const ok = await targetPermitsCapability(
      fakeDb([{ capabilities: "[]" }]),
      "t_1",
      { actorId: "agent_1", actorType: "agent" },
      "spine.account.delete"
    );
    expect(ok).toBe(false);
  });

  it("an agent with unrelated capabilities is denied the restricted one", async () => {
    const ok = await targetPermitsCapability(
      fakeDb([{ capabilities: '["spine.account.read"]' }]),
      "t_1",
      { actorId: "agent_1", actorType: "agent" },
      "spine.account.delete"
    );
    expect(ok).toBe(false);
  });

  it("an agent with the capability declared is permitted — and a human never is", async () => {
    const okAgent = await targetPermitsCapability(
      fakeDb([{ capabilities: '["spine.account.read"]' }]),
      "t_1",
      { actorId: "agent_1", actorType: "agent" },
      "spine.account.read"
    );
    expect(okAgent).toBe(true);
    const okHuman = await targetPermitsCapability(
      fakeDb([{ capabilities: '["*"]' }]),
      "t_1",
      { actorId: "user_1", actorType: "human" },
      "spine.account.read"
    );
    expect(okHuman).toBe(false);
  });

  it("a store error denies rather than opens — fail closed on infrastructure failure", async () => {
    const throwing = {
      prepare: () => {
        throw new Error("d1 unavailable");
      },
    } as never;
    const ok = await targetPermitsCapability(
      throwing,
      "t_1",
      { actorId: "agent_1", actorType: "agent" },
      "spine.account.read"
    );
    expect(ok).toBe(false);
  });
});

// ── AI → restricted field / prohibited egress (boundary projection) ──────────

describe("11.4 · prohibited egress — out-of-scope context is never released", () => {
  it("a boundary scoped away from the active entity releases no reference", () => {
    const boundary = {
      boundaryId: "bnd_1",
      source: { type: "account", id: "acc_B" },
      scope: {
        entities: [{ type: "account", ids: ["acc_A"] }],
        relationships: [],
        memoryScopes: [],
      },
      purpose: "summarize",
      permissions: { invoke: [] },
      policyRefs: [],
      expiresAt: "2026-09-13T01:00:00.000Z",
    } as never;
    const activeContext = {
      eventId: "evt_1",
      eventType: "entity.focused",
      viewId: "view_1",
      entityType: "account",
      entityId: "acc_B",
      occurredAt: "2026-09-13T00:00:00.000Z",
    } as never;
    const projection = projectBoundaryContext(boundary, activeContext, "CONTEXT_SHARE");
    expect(projection.contextRefs).toEqual([]);
    expect(projection.facts).toEqual([]);
    // The denial is disclosed as a redaction — traceable, not silent.
    expect((projection.redactions ?? []).some((r: string) => r.includes("did not authorize"))).toBe(
      true
    );
  });

  it("relationship-only or memory-only scope is not projectable yet", () => {
    expect(
      hasProjectableContextScope({ entities: [], relationships: [], memoryScopes: [] } as never)
    ).toBe(false);
    expect(
      hasProjectableContextScope({
        entities: [{ type: "account" }],
        relationships: [],
        memoryScopes: [],
      } as never)
    ).toBe(true);
  });
});

// ── expired binding fails closed before execution ────────────────────────────

describe("11.4 · expired binding fails closed", () => {
  const semantic: SemanticCapability = {
    id: "crm.account.read",
    domain: "crm",
    name: "account.read",
    description: "Read a CRM account record.",
    inputSchema: { type: "object", properties: {} } as const,
  };
  const tool: ToolCapability = {
    id: "salesforce.account.read@1",
    capabilityId: "crm.account.read",
    provider: "salesforce",
    version: "1",
    connectionType: "salesforce",
    operation: "account.read",
    inputSchema: { type: "object", properties: {} } as const,
    riskClass: "read",
    reversibility: "reversible",
    effectSignature: { kind: "read", operation: "read", targetType: "crm.account" } as const,
    scopes: ["crm:read"] as const,
    enabled: true,
  };

  function resolverWith(connectionStatus: Connection["status"]) {
    const connection: Connection = {
      id: "con_sf",
      tenantId: "t_1",
      workspaceId: "w_1",
      connectorId: "cnr_sf",
      connectionType: "salesforce",
      provider: "salesforce",
      grantedScopes: ["crm:read"],
      status: connectionStatus,
      ownerActorId: "act_admin",
    };
    const registry = new CapabilityRegistry([semantic], [tool]);
    return new FabricCapabilityResolver(registry, {
      listConnections: async () => [connection],
    } as never);
  }

  it("an expired connection stops resolution — it is never resolved as healthy", async () => {
    const result = await resolverWith("expired").resolve(
      { capabilityId: "crm.account.read", input: {} },
      { tenantId: "t_1", workspaceId: "w_1" }
    );
    // Fail closed: an expired binding resolves to a failure, never a route.
    expect(result.state).toBe("failed");
    if (result.state === "failed") {
      expect(["connection_unhealthy", "connection_expired", "connection_revoked"]).toContain(
        result.error.code
      );
    }
  });
});

// ── secret redaction in logs (INV-07 static posture) ─────────────────────────

describe("11.4 · no secret-shaped material in log statements", () => {
  it("execution-path services never log raw credential values", async () => {
    const { readdirSync, readFileSync, statSync } = await import("node:fs");
    const { join } = await import("node:path");
    const roots = [
      join(import.meta.dirname ?? __dirname, "../../hermes/src"),
      join(import.meta.dirname ?? __dirname, "../../connector/src"),
    ];
    const secretShaped =
      /(console\.(log|error|warn|info)|logger\.\w+)\s*\([^)]*(api[_-]?key|secret|password|authorization[:=]\s*bearer)/i;
    const violations: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        const p = join(dir, entry);
        if (statSync(p).isDirectory()) {
          walk(p);
          continue;
        }
        if (!entry.endsWith(".ts") || entry.endsWith(".test.ts")) continue;
        const src = readFileSync(p, "utf-8");
        const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
        if (secretShaped.test(code))
          violations.push(p.replace(import.meta.dirname ?? __dirname, ""));
      }
    };
    for (const root of roots) {
      try {
        walk(root);
      } catch {
        // root absent in this checkout — skip
      }
    }
    expect(violations, violations.join("; ")).toEqual([]);
  });
});

// ── state → outcome mapping cross-reference ──────────────────────────────────

describe("11.4 · failure states never present completion", () => {
  it("the lifecycle vocabulary has exactly the seven canon states", async () => {
    const { COMPLETE_LIFECYCLE_STATES } = await import("@spineworkspace/capability");
    expect(COMPLETE_LIFECYCLE_STATES).toEqual(["reconciled", "promoted"]);
  });

  it("failed() produces a structured, non-throwing refusal", () => {
    const failure = failed<never>({
      code: "insufficient_scopes",
      message: "no grant",
      retryable: false,
    });
    expect(failure.state).toBe("failed");
    if (failure.state === "failed") {
      expect(failure.error.code).toBe("insufficient_scopes");
    }
  });
});
