/**
 * Contract between the Pool's pre-wired registrations and the Workers behind
 * their bindings. The Pool invokes every capability as
 *   POST http://mcp/invoke { capability, version, args, context }
 * on the bound Worker, so a registration may advertise only capability names
 * that Worker's /invoke dispatcher serves.
 *
 * The check parses each Worker's source with the TypeScript compiler, so
 * comments and unrelated strings never count:
 *  - the Worker must register a POST /invoke route;
 *  - every advertised name must be a key of the dispatcher that route uses.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";
import { Pool } from "./pool";
import { registerPreWired } from "./registrations";

const servicesRoot = resolve(__dirname, "..", "..");

/**
 * Where each binding's Worker keeps the capability dispatcher its /invoke
 * route calls.
 *  - `map`: an object literal keyed by capability name (`toolMap["x"]`).
 *  - `tools`: an array of tool definitions, each with a `capability: "x"`
 *    property (`TOOLS.filter((t) => t.capability === x)`).
 */
type Dispatcher = { file: string; kind: "map" | "tools"; name: string };

// Binding -> the service directory whose Worker each environment binds.
const WORKERS: Record<string, { service: string; dispatcher?: Dispatcher }> = {
  PROVIDER_MANAGEMENT: {
    service: "provider-management-mcp",
    dispatcher: { file: "src/index.ts", kind: "map", name: "toolMap" },
  },
  INTEGRATION_MANAGEMENT: {
    service: "integration-management-mcp",
    dispatcher: { file: "src/index.ts", kind: "map", name: "toolMap" },
  },
  TASK_MANAGEMENT: {
    service: "task-management",
    dispatcher: { file: "src/handlers.ts", kind: "map", name: "handlers" },
  },
  DEPLOYMENT: {
    service: "deployment-mcp",
    dispatcher: { file: "src/index.ts", kind: "map", name: "handlers" },
  },
  DEV_MCP: {
    service: "dev-mcp",
    dispatcher: { file: "src/tools.ts", kind: "tools", name: "TOOLS" },
  },
  // No /invoke route and no dispatcher today; see UNSERVED_PENDING_DECISION.
  SPINE: { service: "spine" },
  CONTINUITY: { service: "continuity" },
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
      registered.push({
        id: manifest.id,
        binding,
        capabilities: manifest.capabilities.map((c) => c.name),
      });
      return { success: true };
    },
  };
  const env = Object.fromEntries(
    Object.keys(WORKERS).map((binding) => [binding, { fetch: vi.fn() }])
  );
  const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
  try {
    registerPreWired(pool as never, env);
  } finally {
    log.mockRestore();
  }
  return registered;
}

const NOT_RUNTIME = /(\.test\.|\.spec\.|\.d\.ts$)/;
const NOT_RUNTIME_DIR = new Set(["__tests__", "__mocks__", "fixtures", "test", "tests"]);

/** The Worker's runtime TypeScript sources: tests, specs, fixtures and declarations excluded. */
function runtimeSources(service: string): ts.SourceFile[] {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) {
        if (!NOT_RUNTIME_DIR.has(name)) walk(path);
      } else if (name.endsWith(".ts") && !NOT_RUNTIME.test(name)) files.push(path);
    }
  };
  walk(join(servicesRoot, service, "src"));
  return files.map(parse);
}

function parse(path: string): ts.SourceFile {
  return ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
}

function visit(node: ts.Node, fn: (n: ts.Node) => void): void {
  fn(node);
  ts.forEachChild(node, (child) => visit(child, fn));
}

const isInvoke = (n: ts.Node | undefined) =>
  !!n && ts.isStringLiteralLike(n) && n.text === "/invoke";

/**
 * True when the source registers POST /invoke: a Hono route `app.post("/invoke", …)`,
 * or a fetch handler comparing the path, `pathname === "/invoke"`. Comments and
 * other strings that merely mention /invoke do not count.
 */
function registersInvoke(sources: ts.SourceFile[]): boolean {
  let found = false;
  for (const sf of sources) {
    visit(sf, (n) => {
      if (
        ts.isCallExpression(n) &&
        ts.isPropertyAccessExpression(n.expression) &&
        n.expression.name.text === "post" &&
        isInvoke(n.arguments[0])
      )
        found = true;
      if (
        ts.isBinaryExpression(n) &&
        n.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken &&
        (isInvoke(n.left) || isInvoke(n.right))
      )
        found = true;
    });
  }
  return found;
}

function propertyName(name: ts.PropertyName): string | undefined {
  return ts.isStringLiteralLike(name) || ts.isIdentifier(name) ? name.text : undefined;
}

/** The capability names the dispatcher serves, read from its declaration. */
function dispatcherKeys(service: string, d: Dispatcher): Set<string> {
  const sf = parse(join(servicesRoot, service, d.file));
  let init: ts.Expression | undefined;
  visit(sf, (n) => {
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.name.text === d.name)
      init = n.initializer;
  });
  if (!init) throw new Error(`${service}/${d.file}: no declaration of ${d.name}`);

  const keys = new Set<string>();
  if (d.kind === "map") {
    if (!ts.isObjectLiteralExpression(init))
      throw new Error(`${service}: ${d.name} is not an object literal`);
    for (const p of init.properties) {
      if ((ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p)) && propertyName(p.name))
        keys.add(propertyName(p.name)!);
    }
  } else {
    if (!ts.isArrayLiteralExpression(init))
      throw new Error(`${service}: ${d.name} is not an array literal`);
    // Every `capability: "x"` property of the tool definitions. TOOLS.push() aliases
    // reuse an existing tool's capability, so they add no new names.
    visit(init, (n) => {
      if (
        ts.isPropertyAssignment(n) &&
        propertyName(n.name) === "capability" &&
        ts.isStringLiteralLike(n.initializer)
      )
        keys.add(n.initializer.text);
    });
  }
  return keys;
}

describe("pre-wired registrations match the Workers they bind", () => {
  const registrations = collectRegistrations();

  it("covers every binding the registrations use", () => {
    expect(registrations.length).toBeGreaterThan(0);
    for (const r of registrations) expect(WORKERS[r.binding], r.binding).toBeDefined();
  });

  it("restores console.log after collecting registrations", () => {
    expect(vi.isMockFunction(console.log)).toBe(false);
  });

  for (const r of registrations) {
    if (UNSERVED_PENDING_DECISION.has(r.id)) continue;
    const { service, dispatcher } = WORKERS[r.binding];
    it(`${r.id}: every advertised capability is a key of ${service}'s /invoke dispatcher`, () => {
      expect(
        registersInvoke(runtimeSources(service)),
        `${service} registers no POST /invoke route`
      ).toBe(true);
      expect(dispatcher, `${service} has no dispatcher declared in WORKERS`).toBeDefined();
      const keys = dispatcherKeys(service, dispatcher!);
      expect(r.capabilities.filter((name) => !keys.has(name))).toEqual([]);
    });
  }

  it("keeps the pending list honest: each entry is still unserved and still registered", () => {
    const ids = new Set(registrations.map((r) => r.id));
    for (const id of UNSERVED_PENDING_DECISION) {
      expect(ids.has(id), `${id} is no longer registered; remove it from the list`).toBe(true);
      const { service } = WORKERS[registrations.find((x) => x.id === id)!.binding];
      expect(
        registersInvoke(runtimeSources(service)),
        `${service} now registers POST /invoke; declare its dispatcher in WORKERS and remove ${id} from UNSERVED_PENDING_DECISION`
      ).toBe(false);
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

  it("reads comments and unrelated strings as nothing", () => {
    const sf = ts.createSourceFile(
      "probe.ts",
      [
        '// app.post("/invoke", handler)',
        'const note = "/invoke";',
        'const toolMap = { /* "ghost.cap": x, */ "real.cap": () => 1 };',
      ].join("\n"),
      ts.ScriptTarget.Latest,
      true
    );
    expect(registersInvoke([sf])).toBe(false);
    let init: ts.Expression | undefined;
    visit(sf, (n) => {
      if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.name.text === "toolMap")
        init = n.initializer;
    });
    const keys = (init as ts.ObjectLiteralExpression).properties.map((p) => propertyName(p.name!));
    expect(keys).toEqual(["real.cap"]);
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
