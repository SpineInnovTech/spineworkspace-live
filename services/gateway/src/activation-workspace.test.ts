import { readFileSync } from "node:fs";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { URL as NodeURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  handleActivationRunRequest,
  type ActivationRunDeps,
  type ActivationRunScope,
  type ActivationRunView,
} from "./activation-run";

const BASE = "/api/v1/activation/runs";
const source = {
  id: "connection-hubspot-fixture",
  name: "HubSpot fixture",
  kind: "connector",
  via: "marketplace-installation",
  authorization: "authorized" as const,
  health: "healthy" as const,
  capabilityIds: ["crm.account.read"],
  grantedScopes: ["crm.objects.companies.read"],
  grantIds: ["grant-current"],
};
const admin = { tenantId: "tenant-a", actorId: "admin-a", membershipRole: "admin" };
const databases: DatabaseSync[] = [];
afterEach(() => databases.splice(0).forEach((db) => db.close()));

function fixture() {
  const raw = new DatabaseSync(":memory:");
  databases.push(raw);
  for (const file of ["0012_workspace_activations.sql", "0013_activation_runs.sql"]) {
    raw.exec(readFileSync(new NodeURL(`../../tenants/migrations/${file}`, import.meta.url), "utf8"));
  }
  let workspace = "workspace-a";
  let currentSource: typeof source | null = source;
  let coverageObservedAt: string | null = null;
  let coverageDomain = "customer";
  let time = "2026-11-09T08:01:00.000Z";
  const db = {
    prepare(sql: string) {
      return {
        bind(...args: SQLInputValue[]) {
          const stmt = raw.prepare(sql);
          const execute = () => ({ success: true, meta: { changes: Number(stmt.run(...args).changes) } });
          return {
            first: async () => stmt.get(...args) ?? null,
            all: async () => ({ results: stmt.all(...args) }),
            run: async () => execute(),
            execute,
          };
        },
      };
    },
    async batch(statements: { execute: () => unknown }[]) {
      raw.exec("BEGIN");
      try {
        const results = statements.map((statement) => statement.execute());
        raw.exec("COMMIT");
        return results;
      } catch (error) {
        raw.exec("ROLLBACK");
        throw error;
      }
    },
  } as unknown as NonNullable<ActivationRunDeps["db"]>;
  const deps = {
    db,
    resolveWorkspaceId: async () => workspace,
    loadWorkRole: async () => null,
    discoverSources: async () => [],
    listConnectionSources: async () => currentSource ? [currentSource] : [],
    readConnectionSource: async (_tenant: string, _workspace: string, _actor: string, id: string) =>
      currentSource?.id === id ? currentSource : null,
    readHydrationCoverage: async () => {
      if (!coverageObservedAt) throw new Error("coverage owner unavailable");
      return {
        domains: [{
          domain: coverageDomain, requirement: "required" as const, sourceIds: [source.id],
          freshnessAt: coverageObservedAt, contextHash: "fixture-context",
          expiresAt: new Date(Date.parse(coverageObservedAt) + 86400_000).toISOString(), confidence: null,
        }],
        freshnessWindowSeconds: 86400,
      };
    },
    readPersistedActivation: async (tenantId: string, workspaceId: string) => {
      const row = raw.prepare(
        "SELECT version, content_hash FROM workspace_activations WHERE tenant_id = ? AND workspace_id = ? ORDER BY version DESC LIMIT 1",
      ).get(tenantId, workspaceId) as { version: number; content_hash: string } | undefined;
      return row ? { version: row.version, contentHash: row.content_hash } : null;
    },
    invalidateProjections: async () => ({ ok: true as const, keys: ["customer"] }),
    now: () => time,
  };
  const call = (
    path = BASE,
    body?: unknown,
    scope: ActivationRunScope = admin,
    expectedWorkspace?: string,
  ) => handleActivationRunRequest(new Request(`https://gateway.fixture${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: expectedWorkspace ? { "x-expected-workspace-id": expectedWorkspace } : {},
    body: body === undefined ? undefined : JSON.stringify(body),
  }), scope, deps, "https://platform.fixture");
  const start = (overrides: Record<string, unknown> = {}) => call(BASE, {
    sourceKind: "connection", sourceRef: source.id,
    operationId: "98512c90-c19a-45e8-bda2-c88e3045ef11", ...overrides,
  });
  const step = (run: ActivationRunView, name: string, body: Record<string, unknown> = {}) =>
    call(`${BASE}/${run.runId}/steps/${name}`, {
      expectedAttempt: run.steps.find((entry) => entry.stepId === name)?.attempt ?? 0,
      ...body,
    });
  return {
    call, start, step,
    allowCoverage: (domain = "customer") => { coverageObservedAt = time; coverageDomain = domain; },
    setTime: (value: string) => { time = value; },
    selectWorkspace: (value: string) => { workspace = value; },
    revoke: () => { currentSource = null; },
    renewGrant: () => { currentSource = { ...source, grantIds: ["grant-renewed"] }; },
  };
}

const config = {
  governancePosture: "standard", projectionDepth: "standard", agents: ["spine-twin"],
  memory: {
    personalMemory: true, workingMemoryRetentionDays: 7,
    organizationalPromotion: { mode: "review_required", approver: "reviewer" },
  },
};

async function runFrom(response: Response, status = 200): Promise<ActivationRunView> {
  const body = await response.json() as { run: ActivationRunView };
  expect(response.status, JSON.stringify(body)).toBe(status);
  return body.run;
}

describe("workspace activation against the durable owner", () => {
  it("persists one run per start operation and hides it from another workspace in the same tenant", async () => {
    const f = fixture();
    const [first, second] = await Promise.all([f.start(), f.start()]);
    const runs = await Promise.all([runFrom(first, 201), runFrom(second, 200)]);
    expect(runs[0]?.runId).toBe(runs[1]?.runId);
    expect(runs[0]?.steps).toHaveLength(7);
    f.selectWorkspace("workspace-b");
    expect((await f.call(`${BASE}/${runs[0]?.runId}`)).status).toBe(404);
    expect(await (await f.call()).json()).toEqual({ runs: [] });
    expect((await f.call(BASE, undefined, admin, "workspace-a")).status).toBe(409);
  });

  it("only verifies after an independent config readback and current fixture coverage", async () => {
    const f = fixture();
    let run = await runFrom(await f.start(), 201);
    const double = await Promise.all([f.step(run, "discovery"), f.step(run, "discovery")]);
    expect(double.map((response) => response.status).sort()).toEqual([200, 409]);
    run = await runFrom(double.find((response) => response.ok)!);
    expect((await f.step(run, "consent", { confirm: true, grantedScopes: ["forged"] })).status).toBe(422);
    run = await runFrom(await f.step(run, "consent", { confirm: true }));
    const recorded = run.steps.find((entry) => entry.stepId === "consent");
    expect(recorded?.evidence[0]?.payload.grantedScopes).toEqual(source.grantedScopes);
    run = await runFrom(await f.step(run, "configuration", { config }));
    expect(run.status).toBe("in_progress");
    run = await runFrom(await f.step(run, "binding"));
    run = await runFrom(await f.step(run, "hydration"), 409);
    expect(run.failure?.code).toBe("hydration_coverage_unavailable");
    run = await runFrom(await f.call(`${BASE}/${run.runId}/resume`, {}));
    f.allowCoverage();
    for (const name of ["hydration", "projection", "verification"]) run = await runFrom(await f.step(run, name));
    expect(run.status).toBe("ready");
    const persisted = await runFrom(await f.call(`${BASE}/${run.runId}`));
    expect(persisted.planHash).toBe(run.planHash);
    expect(persisted.steps.at(-1)?.evidence[0]?.payload.matchesPlan).toBe(true);
  });

  it("replaces lapsed coverage with the owner's current set before verification", async () => {
    const f = fixture();
    let run = await runFrom(await f.start(), 201);
    run = await runFrom(await f.step(run, "discovery"));
    run = await runFrom(await f.step(run, "consent", { confirm: true }));
    run = await runFrom(await f.step(run, "configuration", { config }));
    f.allowCoverage();
    for (const name of ["binding", "hydration", "projection", "verification"]) run = await runFrom(await f.step(run, name));
    expect(run.coverage?.domains.map((entry) => entry.domain)).toEqual(["customer"]);
    f.setTime("2026-11-11T08:01:00.000Z");
    run = await runFrom(await f.call(`${BASE}/${run.runId}`));
    expect(run.status).toBe("partial");
    f.allowCoverage("support");
    for (const name of ["hydration", "projection", "verification"]) run = await runFrom(await f.step(run, name));
    expect(run.coverage?.domains.map((entry) => entry.domain)).toEqual(["support"]);
    expect(run.status).toBe("ready");
  });

  it("does not let stale discovery consent for a revoked source", async () => {
    const f = fixture();
    let run = await runFrom(await f.start(), 201);
    run = await runFrom(await f.step(run, "discovery"));
    f.revoke();
    run = await runFrom(await f.step(run, "consent", { confirm: true }), 409);
    expect(run.status).toBe("blocked");
    expect(run.failure?.code).toBe("activation_connection_unavailable");
  });

  it("requires reviewing the current grants before recording consent", async () => {
    const f = fixture();
    let run = await runFrom(await f.start(), 201);
    run = await runFrom(await f.step(run, "discovery"));
    expect(run.steps[0]?.evidence[0]?.payload.grantedScopes).toEqual(source.grantedScopes);
    f.renewGrant();
    run = await runFrom(await f.step(run, "consent", { confirm: true }), 409);
    expect(run.failure?.code).toBe("activation_connection_grants_changed");
  });

  it("does not write activation settings after the owner revokes a consented connection", async () => {
    const f = fixture();
    let run = await runFrom(await f.start(), 201);
    run = await runFrom(await f.step(run, "discovery"));
    run = await runFrom(await f.step(run, "consent", { confirm: true }));
    f.revoke();
    run = await runFrom(await f.step(run, "configuration", { config }), 409);
    expect(run.failure?.code).toBe("activation_connection_unavailable");
    expect(run.configVersion).toBeNull();
  });

  it("denies a member or host attempting to start a run", async () => {
    const f = fixture();
    for (const membershipRole of ["member", "host"]) {
      expect((await f.call(BASE, {}, { ...admin, membershipRole })).status).toBe(403);
    }
  });
});
