import { describe, expect, it, vi } from "vitest";
import { routeHostExecutionRequest } from "./host-execution";

const actor = { tenantId: "tenant-cz", userId: "user-founder", role: "owner" };

interface Row {
  [key: string]: unknown;
}

interface DbOptions {
  /** tenant_integrations rows (provider_config_key, nango_connection_id, status, metadata) */
  integrations?: Row[];
  /** tenant_spine_config.connected_connectors permit */
  connectedConnectors?: string[];
  /** seeded handoff_packages */
  packages?: Row[];
  /** seeded outcome idempotency keys */
  outcomeKeys?: string[];
  stateLog?: Row[];
}

/**
 * Minimal D1 stub — dispatches on SQL fragments and the bound
 * provider_config_key for the per-provider metadata lookups the host
 * execution resolver performs.
 */
function createDb(options: DbOptions = {}) {
  const packages = [...(options.packages || [])];
  const outcomeKeys = new Set(options.outcomeKeys || []);
  const stateLog = [...(options.stateLog || [])];
  const inserted: { table: string; binds: unknown[] }[] = [];

  const stmt = (sql: string, binds: unknown[]) => ({
    all: vi.fn(async () => {
      if (sql.includes("FROM tenant_integrations")) {
        return { results: options.integrations || [] };
      }
      if (sql.includes("FROM handoff_packages") && sql.includes("state IN")) {
        return { results: packages.filter((p) => ["APPROVED", "EXECUTING", "AWAITING_OUTCOME"].includes(String(p.state))) };
      }
      if (sql.includes("FROM handoff_state_log")) {
        return { results: stateLog.filter((l) => l.package_id === binds[0]) };
      }
      if (sql.includes("FROM outcome_events") && !sql.includes("idempotency")) {
        return { results: [] };
      }
      return { results: [] };
    }),
    first: vi.fn(async () => {
      if (sql.includes("FROM tenant_spine_config")) {
        return {
          connected_connectors: JSON.stringify(options.connectedConnectors || []),
          schema_version: "v9",
          updated_at: "2026-09-24T00:00:00Z",
        };
      }
      if (sql.includes("FROM active_work_context")) return null;
      if (sql.includes("SELECT metadata FROM tenant_integrations")) {
        const key = binds[1];
        return options.integrations?.find((i) => i.provider_config_key === key) || null;
      }
      if (sql.includes("SELECT status FROM tenant_integrations")) {
        const key = binds[1];
        return options.integrations?.find((i) => i.provider_config_key === key) || null;
      }
      if (sql.includes("FROM handoff_packages")) {
        const id = sql.includes("tenant_id = ?") ? binds[0] : binds[0];
        const pkg = packages.find((p) => p.package_id === id);
        if (!pkg) return null;
        if (sql.includes("tenant_id = ?") && pkg.tenant_id !== binds[1]) return null;
        return pkg;
      }
      if (sql.includes("FROM outcome_events") && sql.includes("idempotency_key")) {
        return outcomeKeys.has(String(binds[0])) ? { id: "dup" } : null;
      }
      return null;
    }),
    run: vi.fn(async () => {
      if (sql.includes("INSERT INTO handoff_packages")) {
        packages.push({
          package_id: binds[0],
          tenant_id: binds[2],
          adapter_target: binds[4],
          payload_json: binds[5],
          state: binds[6],
        });
      }
      if (sql.includes("INSERT INTO handoff_state_log")) {
        stateLog.push({
          package_id: binds[1],
          from_state: binds[2],
          to_state: binds[3],
          actor: binds[4],
          reason: binds[5],
        });
      }
      if (sql.includes("INSERT INTO outcome_events")) {
        outcomeKeys.add(String(binds[5]));
      }
      inserted.push({ table: sql.slice(0, 60), binds });
      return { success: true };
    }),
  });

  return {
    prepare: vi.fn((sql: string) => ({ bind: (...b: unknown[]) => stmt(sql, b) })),
    batch: vi.fn(async (stmts: { run?: () => unknown }[]) => {
      // transition() uses batch([update, insert]) — apply state change
      return stmts.map(() => ({ success: true }));
    }),
    _packages: packages,
    _stateLog: stateLog,
  } as unknown as D1Database & { _packages: Row[]; _stateLog: Row[] };
}

/** Managed-route fixture set matching the live Customer Zero estate. */
const managedIntegrations = [
  {
    provider_config_key: "github",
    nango_connection_id: "managed:github:NirmalPrinceJ",
    status: "active",
    metadata: JSON.stringify({ host: "devin" }),
  },
  {
    provider_config_key: "vercel",
    nango_connection_id: "managed:vercel:spine-workspace-2a626284",
    status: "active",
    metadata: JSON.stringify({ host: "devin" }),
  },
  {
    provider_config_key: "devin",
    nango_connection_id: "managed:devin:self",
    status: "active",
    metadata: JSON.stringify({ host: "devin" }),
  },
];

const connectedPermit = ["github", "vercel", "neon", "descope", "devin"];

function prepareRequest(body: unknown): Request {
  return new Request("https://gw/api/v1/handoff/prepare", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("Host execution route", () => {
  it("auto-approves read-class capabilities resolved through a single managed host", async () => {
    const db = createDb({ integrations: managedIntegrations, connectedConnectors: connectedPermit });
    const res = await routeHostExecutionRequest(
      prepareRequest({
        capabilities: ["repo.read", "infrastructure.inspect"],
        action: { kind: "deployment.drift.verify", target: "repo production" },
      }),
      { DB: db },
      actor
    );
    expect(res?.status).toBe(201);
    const body = (await res!.json()) as Record<string, unknown>;
    expect(body.state).toBe("APPROVED");
    expect(body.approval_mode).toBe("auto_read");
    expect(body.adapter_target).toBe("host:devin");
    const routes = body.resolved_routes as { provider: string; adapter: string }[];
    expect(routes.map((r) => r.provider).sort()).toEqual(["github", "vercel"]);
    expect(routes.every((r) => r.adapter === "managed")).toBe(true);
  });

  it("keeps write-class capabilities PROPOSED pending human approval", async () => {
    const db = createDb({ integrations: managedIntegrations, connectedConnectors: connectedPermit });
    const res = await routeHostExecutionRequest(
      prepareRequest({
        capabilities: ["action.execute"],
        action: { kind: "repo.write", target: "x" },
      }),
      { DB: db },
      actor
    );
    const body = (await res!.json()) as Record<string, unknown>;
    expect(res?.status).toBe(201);
    expect(body.state).toBe("PROPOSED");
    expect(body.approval_mode).toBe("requires_approval");
  });

  it("rejects capabilities with no activated route", async () => {
    const db = createDb({ integrations: managedIntegrations, connectedConnectors: connectedPermit });
    const res = await routeHostExecutionRequest(
      prepareRequest({
        capabilities: ["repo.delete"],
        action: { kind: "repo.write", target: "x" },
      }),
      { DB: db },
      actor
    );
    expect(res?.status).toBe(409);
    expect(((await res!.json()) as { error: string }).error).toBe("capability_not_activated");
  });

  it("rejects when no host executor is recorded on the managed row", async () => {
    const db = createDb({
      integrations: [
        {
          provider_config_key: "github",
          nango_connection_id: "managed:github:NirmalPrinceJ",
          status: "active",
          metadata: JSON.stringify({}),
        },
      ],
      connectedConnectors: ["github"],
    });
    const res = await routeHostExecutionRequest(
      prepareRequest({
        capabilities: ["repo.read"],
        action: { kind: "k", target: "t" },
      }),
      { DB: db },
      actor
    );
    expect(res?.status).toBe(409);
    expect(((await res!.json()) as { error: string }).error).toBe("host_executor_unknown");
  });

  it("rejects when the resolved host is not itself a connected managed row", async () => {
    const db = createDb({
      integrations: [
        {
          provider_config_key: "github",
          nango_connection_id: "managed:github:NirmalPrinceJ",
          status: "active",
          metadata: JSON.stringify({ host: "ghost-host" }),
        },
      ],
      connectedConnectors: ["github"],
    });
    const res = await routeHostExecutionRequest(
      prepareRequest({
        capabilities: ["repo.read"],
        action: { kind: "k", target: "t" },
      }),
      { DB: db },
      actor
    );
    expect(res?.status).toBe(409);
    expect(((await res!.json()) as { error: string }).error).toBe("host_executor_not_connected");
  });
});
