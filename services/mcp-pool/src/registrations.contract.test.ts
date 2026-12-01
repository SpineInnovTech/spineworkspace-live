/**
 * Contract between the Pool's pre-wired registrations and the Workers behind
 * their bindings. The Pool invokes every capability as
 *   POST http://mcp/invoke { capability, version, args, context }
 * on the bound Worker, so a registration may advertise only capability names
 * that Worker's /invoke dispatcher serves.
 *
 * The check reads each Worker's source: the /invoke route must exist and every
 * advertised name must appear in it as a string literal (the dispatcher keys).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { Pool } from "./pool";
import { registerPreWired } from "./registrations";

const servicesRoot = resolve(__dirname, "..", "..");

// Binding -> the service directory whose Worker each environment binds.
const WORKER_SOURCE: Record<string, string> = {
  PROVIDER_MANAGEMENT: "provider-management-mcp",
  INTEGRATION_MANAGEMENT: "integration-management-mcp",
  TASK_MANAGEMENT: "task-management",
  SPINE: "spine",
  CONTINUITY: "continuity",
  DEPLOYMENT: "deployment-mcp",
  DEV_MCP: "dev-mcp",
};

/**
 * Registrations whose bound Worker has no /invoke route, so none of their
 * capabilities can be served today. Recorded, not accepted: this list may only
 * shrink. Each entry needs an owner decision, either wiring the capabilities to
 * the Worker that implements them or retiring the advertisement.
 */
const UNSERVED_PENDING_DECISION = new Set(["spine", "memory-mcp", "session-mcp", "tool-mcp"]);

interface Registered {
  id: string;
  binding: string;
  capabilities: string[];
}

function collectRegistrations(): Registered[] {
  const registered: Registered[] = [];
  const pool = {
    registry: { get: () => undefined },
    register: (manifest: { id: string; capabilities: { name: string }[] }, binding: string) => {
      registered.push({ id: manifest.id, binding, capabilities: manifest.capabilities.map((c) => c.name) });
      return { success: true };
    },
  };
  const env = Object.fromEntries(Object.keys(WORKER_SOURCE).map((binding) => [binding, { fetch: vi.fn() }]));
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  registerPreWired(pool as never, env);
  return registered;
}

function workerSource(service: string): string {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (name.endsWith(".ts") && !name.includes(".test.")) files.push(path);
    }
  };
  walk(join(servicesRoot, service, "src"));
  return files.map((f) => readFileSync(f, "utf8")).join("\n");
}

const servesInvoke = (source: string) => /["'`]\/invoke["'`]/.test(source);
const literal = (name: string) => new RegExp(`["'\`]${name.replace(/\./g, "\\.")}["'\`]`);

describe("pre-wired registrations match the Workers they bind", () => {
  const registrations = collectRegistrations();

  it("covers every binding the registrations use", () => {
    expect(registrations.length).toBeGreaterThan(0);
    for (const r of registrations) expect(WORKER_SOURCE[r.binding], r.binding).toBeDefined();
  });

  for (const r of registrations) {
    if (UNSERVED_PENDING_DECISION.has(r.id)) continue;
    it(`${r.id}: every advertised capability is served by ${WORKER_SOURCE[r.binding]}'s /invoke`, () => {
      const source = workerSource(WORKER_SOURCE[r.binding]);
      expect(servesInvoke(source), `${WORKER_SOURCE[r.binding]} has no /invoke route`).toBe(true);
      const unserved = r.capabilities.filter((name) => !literal(name).test(source));
      expect(unserved).toEqual([]);
    });
  }

  it("keeps the pending list honest: each entry is still unserved and still registered", () => {
    const ids = new Set(registrations.map((r) => r.id));
    for (const id of UNSERVED_PENDING_DECISION) {
      expect(ids.has(id), `${id} is no longer registered; remove it from the list`).toBe(true);
      const r = registrations.find((x) => x.id === id)!;
      const source = workerSource(WORKER_SOURCE[r.binding]);
      const served = servesInvoke(source) && r.capabilities.every((name) => literal(name).test(source));
      expect(served, `${id} is now served; remove it from UNSERVED_PENDING_DECISION`).toBe(false);
    }
  });

  it("no capability name is advertised by two registrations that both serve it", () => {
    const owners = new Map<string, string[]>();
    for (const r of registrations) {
      if (UNSERVED_PENDING_DECISION.has(r.id)) continue;
      for (const name of r.capabilities) owners.set(name, [...(owners.get(name) ?? []), r.id]);
    }
    const shared = [...owners].filter(([, ids]) => ids.length > 1);
    expect(shared).toEqual([]);
  });
});

// Startup registration checks (from main, f6c2481a): names and per-manifest uniqueness.
function mockFetcher(): Fetcher {
  return {
    fetch: async () => Response.json({ ok: true }),
  } as unknown as Fetcher;
}

describe("MCP Pool startup registrations contract", () => {
  it("registers Provider Management with plural providers.list and providers.health", () => {
    const pool = new Pool();
    registerPreWired(pool, {
      PROVIDER_MANAGEMENT: mockFetcher(),
    });

    const entry = pool.registry.get("provider-management");
    expect(entry).toBeDefined();
    const names = entry?.manifest.capabilities.map((c) => c.name) ?? [];
    expect(names).toContain("providers.list");
    expect(names).toContain("providers.health");
    expect(names).not.toContain("provider.list");
    expect(names).not.toContain("provider.health");
    expect(names).toContain("connections.invoke");
    expect(names).toContain("connections.health");
  });

  it("maintains unique capability names within every pre-wired service manifest", () => {
    const pool = new Pool();
    registerPreWired(pool, {
      PROVIDER_MANAGEMENT: mockFetcher(),
      INTEGRATION_MANAGEMENT: mockFetcher(),
      TASK_MANAGEMENT: mockFetcher(),
      DEPLOYMENT: mockFetcher(),
      DEV_MCP: mockFetcher(),
    });

    for (const entry of pool.registry.list()) {
      const capNames = entry.manifest.capabilities.map((c) => c.name);
      expect(new Set(capNames).size).toBe(capNames.length);
    }
  });
});
