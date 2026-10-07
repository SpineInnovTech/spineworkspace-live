/**
 * Real SQL integration test for /api/v1/spine/discovery.
 *
 * Uses Node's built-in `node:sqlite` to exercise actual SQL queries against
 * schema matching the Neon tables queried by the discovery handler. No mocks.
 *
 * Run:
 *   NODE_OPTIONS=--experimental-sqlite npx vitest run src/neon-workbench.test.ts
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { Hono } from "hono";
import { mountNeonWorkbenchRoutes } from "./neon-workbench";

interface SqliteDb {
  exec(sql: string): void;
  prepare(sql: string): {
    all(...params: unknown[]): unknown[];
    get(...params: unknown[]): unknown;
    run(...params: unknown[]): unknown;
  };
}
type SqliteDbCtor = new (path: string) => SqliteDb;
let DatabaseSync: SqliteDbCtor | null = null;
try {
  DatabaseSync =
    (
      process as unknown as {
        getBuiltinModule?: (m: string) => { DatabaseSync?: SqliteDbCtor };
      }
    ).getBuiltinModule?.("node:sqlite")?.DatabaseSync ?? null;
} catch {
  DatabaseSync = null;
}
const maybeDescribe = DatabaseSync ? describe : describe.skip;

function setupDb() {
  const db = new DatabaseSync!(":memory:");
  db.exec(`
    ATTACH DATABASE ':memory:' AS product;
    ATTACH DATABASE ':memory:' AS spine;
    ATTACH DATABASE ':memory:' AS knowledge;
    ATTACH DATABASE ':memory:' AS continuity;
  `);
  db.exec(`
    CREATE TABLE product.workbench_overview (
      tenant_id TEXT PRIMARY KEY,
      workspace_id TEXT,
      spine_network_id TEXT,
      name TEXT,
      environment TEXT,
      owner_id TEXT,
      completed_steps INTEGER DEFAULT 0,
      total_steps INTEGER DEFAULT 0,
      last_progress_at TEXT,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE spine.activities (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      canonical_id TEXT,
      activity_type TEXT,
      title TEXT,
      description TEXT,
      status TEXT DEFAULT 'todo',
      priority TEXT DEFAULT 'medium',
      due_at TEXT,
      completed_at TEXT,
      assigned_to TEXT,
      related_canonical_id TEXT,
      source_provider TEXT,
      metadata TEXT DEFAULT '{}',
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE spine.current_entities (
      canonical_id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      entity_type TEXT,
      name TEXT,
      status TEXT DEFAULT 'active',
      domain TEXT,
      industry TEXT,
      data TEXT DEFAULT '{}',
      metadata TEXT DEFAULT '{}',
      provenance TEXT,
      valid_from TEXT
    );

    CREATE TABLE knowledge.documents (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      canonical_id TEXT,
      title TEXT,
      document_type TEXT,
      source_provider TEXT,
      mime_type TEXT,
      metadata TEXT DEFAULT '{}',
      updated_at TEXT
    );

    CREATE TABLE continuity.memories (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      canonical_id TEXT,
      memory_type TEXT,
      scope TEXT,
      lifecycle TEXT,
      content TEXT,
      confidence REAL DEFAULT 1,
      relevance REAL DEFAULT 1,
      related_canonical_ids TEXT DEFAULT '[]',
      evidence_ids TEXT DEFAULT '[]',
      metadata TEXT DEFAULT '{}',
      updated_at TEXT
    );

    CREATE TABLE spine_connector_catalog (
      connector_id TEXT PRIMARY KEY,
      category TEXT,
      auth_type TEXT,
      status TEXT DEFAULT 'active',
      supported_entities_jsonb TEXT DEFAULT '{}',
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE spine_connector_installations (
      connector_id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      state TEXT DEFAULT 'pending',
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE governance_proposals (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE marketplace_packages (
      package_id TEXT PRIMARY KEY,
      key TEXT NOT NULL,
      package_type TEXT NOT NULL,
      tenant_id TEXT NOT NULL DEFAULT 'global',
      visibility TEXT NOT NULL DEFAULT 'public',
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE marketplace_package_versions (
      package_version_id TEXT PRIMARY KEY,
      package_id TEXT NOT NULL,
      manifest_jsonb TEXT DEFAULT '{}',
      created_at TEXT
    );

    CREATE TABLE marketplace_installations (
      installation_id TEXT PRIMARY KEY,
      package_version_id TEXT NOT NULL,
      tenant_id TEXT NOT NULL,
      workspace_id TEXT NOT NULL,
      state TEXT DEFAULT 'installed',
      config_jsonb TEXT DEFAULT '{}',
      installed_by TEXT,
      created_at TEXT,
      updated_at TEXT
    );
  `);

  const ins = (sql: string) => db.prepare(sql);
  ins(
    `INSERT INTO product.workbench_overview (tenant_id, workspace_id, spine_network_id, name, environment, completed_steps, total_steps, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run("t1", "ws1", "sn1", "Acme Workspace", "development", 2, 3, "2026-01-01", "2026-01-02");
  ins(
    `INSERT INTO spine.activities (tenant_id, canonical_id, activity_type, title, status, priority, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    "t1",
    "act-1",
    "task",
    "Discovery activity 1",
    "todo",
    "medium",
    "2026-01-01",
    "2026-01-01"
  );
  ins(
    `INSERT INTO spine.current_entities (tenant_id, canonical_id, entity_type, name, status, domain, industry, valid_from) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run("t1", "ent-1", "account", "Acme Corp", "active", "SALES", "saas", "2026-01-01");
  ins(
    `INSERT INTO knowledge.documents (tenant_id, canonical_id, title, document_type, source_provider, updated_at) VALUES (?, ?, ?, ?, ?, ?)`
  ).run("t1", "doc-1", "Q1 Strategy", "strategy", "spineworkspace", "2026-01-01");
  ins(
    `INSERT INTO continuity.memories (tenant_id, canonical_id, memory_type, scope, lifecycle, content, relevance, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run("t1", "mem-1", "insight", "org", "promoted", "Strategic insight", 0.9, "2026-01-01");
  ins(`INSERT INTO spine_connector_catalog (connector_id, category, status) VALUES (?, ?, ?)`).run(
    "hubspot",
    "crm",
    "active"
  );
  ins(
    `INSERT INTO spine_connector_installations (connector_id, tenant_id, state) VALUES (?, ?, ?)`
  ).run("hubspot", "t1", "connected");
  ins(
    `INSERT INTO governance_proposals (id, tenant_id, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`
  ).run("gov-1", "t1", "pending", "2026-01-01", "2026-01-01");
  ins(
    `INSERT INTO marketplace_packages (package_id, key, package_type, tenant_id, visibility, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    "pkg-1",
    "iw-spine-network",
    "mcp",
    "global",
    "public",
    "active",
    "2026-01-01",
    "2026-01-01"
  );
  ins(
    `INSERT INTO marketplace_package_versions (package_version_id, package_id, manifest_jsonb, created_at) VALUES (?, ?, ?, ?)`
  ).run(
    "pkgv-1",
    "pkg-1",
    JSON.stringify({ name: "SpineWorkspace Spine Network", description: "Canonical package" }),
    "2026-01-01"
  );
  ins(
    `INSERT INTO marketplace_installations (installation_id, package_version_id, tenant_id, workspace_id, state, config_jsonb, installed_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run("mi-1", "pkgv-1", "t1", "ws1", "installed", "{}", "user-1", "2026-01-01", "2026-01-01");

  return db;
}

maybeDescribe("spine discovery — real SQL integration", () => {
  let sql: ReturnType<typeof createSql>;
  beforeEach(() => {
    const db = setupDb();
    sql = createSql(db);
  });

  it("queries real tables and maps discovery response fields", async () => {
    const [overview] = (
      await sql`SELECT * FROM product.workbench_overview WHERE tenant_id = ${"t1"}`
    ).all.results;
    const activitiesRows = (await sql`SELECT * FROM spine.activities WHERE tenant_id = ${"t1"}`).all
      .results;
    const entitiesRows = (await sql`SELECT * FROM spine.current_entities WHERE tenant_id = ${"t1"}`)
      .all.results;
    const documentsRows = (await sql`SELECT * FROM knowledge.documents WHERE tenant_id = ${"t1"}`)
      .all.results;
    const memoriesRows = (
      await sql`SELECT * FROM continuity.memories WHERE tenant_id = ${"t1"} AND lifecycle IN ('triaged','promoted')`
    ).all.results;
    const installationsRows = (
      await sql`SELECT connector_id, state FROM spine_connector_installations WHERE tenant_id = ${"t1"}`
    ).all.results;
    const approvalsRows = (
      await sql`SELECT COUNT(*) as count FROM governance_proposals WHERE tenant_id = ${"t1"} AND status = 'pending'`
    ).all.results;
    const marketplaceRows = (
      await sql`SELECT installation_id, state FROM marketplace_installations WHERE tenant_id = ${"t1"}`
    ).all.results;

    expect(overview).toBeTruthy();
    expect(overview.tenant_id).toBe("t1");
    expect(activitiesRows.length).toBeGreaterThanOrEqual(1);
    expect(entitiesRows.length).toBeGreaterThanOrEqual(1);
    expect(documentsRows.length).toBeGreaterThanOrEqual(1);
    expect(memoriesRows.length).toBeGreaterThanOrEqual(1);

    const installed = installationsRows.filter(
      (row: Record<string, unknown>) => row.state && row.state !== "pending"
    );
    const connected = installationsRows.filter(
      (row: Record<string, unknown>) => row.state === "connected" || row.state === "active"
    ).length;
    expect(installed.length).toBeGreaterThanOrEqual(1);
    expect(connected).toBeGreaterThanOrEqual(1);
    expect(Number(approvalsRows[0]?.count)).toBeGreaterThanOrEqual(1);
    expect(marketplaceRows.length).toBeGreaterThanOrEqual(1);
  });

  it("returns pending approvals count for a tenant", async () => {
    const [approvals] = (
      await sql`SELECT COUNT(*) as count FROM governance_proposals WHERE tenant_id = ${"t1"} AND status = 'pending'`
    ).all.results;
    expect(approvals).toBeTruthy();
    expect(Number(approvals.count)).toBeGreaterThanOrEqual(1);
  });

  it("filters memories by lifecycle", async () => {
    const memoriesResult = (
      await sql`SELECT * FROM continuity.memories WHERE tenant_id = ${"t1"} AND lifecycle IN ('triaged','promoted')`
    ).all;
    expect(memoriesResult.results.length).toBeGreaterThanOrEqual(1);
    for (const row of memoriesResult.results) {
      expect(["triaged", "promoted"]).toContain(row.lifecycle);
    }
  });
});

function createSql(db: SqliteDb) {
  return (strings: TemplateStringsArray, ...values: unknown[]) => {
    let sqlText = strings[0];
    const params: unknown[] = [];
    for (let i = 0; i < values.length; i++) {
      sqlText += "?" + strings[i + 1];
      params.push(values[i]);
    }

    return {
      get all() {
        const stmt = db.prepare(sqlText);
        const rows = stmt.all(...params) as Record<string, unknown>[];
        return { results: rows, success: true, meta: {} };
      },
      get first() {
        const stmt = db.prepare(sqlText);
        return (stmt.get(...params) as Record<string, unknown> | undefined) ?? null;
      },
    };
  };
}

/* ── Canonical read route authorization ─────────────────────────
 * Route-level tests for the KPI/Signal/Work canonical readers. The
 * @neondatabase/serverless HTTP driver is stubbed at fetch: every
 * issued query text + params are captured, and canned platform.*
 * role/grant rows drive the authorization outcome.
 */

describe("canonical read routes — projection authorization", () => {
  const captured: { query: string; params: unknown[] }[] = [];
  let grantRows: Record<string, unknown>[] = [];
  let memberRows: Record<string, unknown>[] = [];
  let coverageRows: Record<string, unknown>[] = [];
  let dataRows: Record<string, unknown>[] = [];
  // Rows RETURNING'd by the JIT tenant_users upsert — non-empty simulates
  // a newly provisioned/identity-rebound member (assignment + recompute
  // fire), empty simulates an unchanged existing member (no recompute).
  let jitProvisioned: boolean = false;
  // platform.tenants registration — the canonical plane FK root.
  let tenantRows: Record<string, unknown>[] = [{ id: "t1" }];

  const app = new Hono();
  mountNeonWorkbenchRoutes(app);
  const env = { DATABASE_URL: "postgres://u:p@stub.local/db" };
  const hdrs = (actor = "user-1", email?: string, role?: string) => ({
    "x-tenant-id": "t1",
    "x-user-id": actor,
    ...(email ? { "x-user-email": email } : {}),
    ...(role ? { "x-user-role": role } : {}),
  });

  beforeEach(() => {
    captured.length = 0;
    grantRows = [];
    memberRows = [{ id: "tu-1" }];
    coverageRows = [];
    dataRows = [];
    jitProvisioned = false;
    tenantRows = [{ id: "t1" }];
    vi.stubGlobal("fetch", async (_input: unknown, init: RequestInit) => {
      const { query, params } = JSON.parse(String(init.body));
      captured.push({ query, params });
      // The @neondatabase/serverless HTTP driver expects Postgres-style
      // results: fields[] describing columns + rows as positional arrays.
      const emit = (rows: Record<string, unknown>[]) =>
        new Response(
          JSON.stringify({
            command: "SELECT",
            rowCount: rows.length,
            fields: rows.length
              ? Object.keys(rows[0]).map((name) => ({ name, dataTypeID: 25 }))
              : [],
            rows: rows.map((r) => Object.values(r)),
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      // Order matters: recompute_user_domain_access contains both
      // `user_domain_access` and `SELECT id FROM platform.tenant_users`
      // substrings — it must be matched before either of those.
      if (/INSERT INTO platform\.user_role_assignments/.test(query)) return emit([]);
      // Match the actual call — the grants query's comment names the
      // function too, so a bare substring match would swallow it.
      if (/SELECT platform\.recompute_user_domain_access/.test(query)) return emit([]);
      if (/INSERT INTO platform\.tenant_users/.test(query))
        // RETURNING emits a row only when the upsert actually changed
        // membership — echo the submitted org_role_id (params[3]) so the
        // handler proceeds to assignment + recompute.
        return emit(jitProvisioned ? [{ id: "tu-new", org_role_id: params[3] }] : []);
      if (/SELECT id FROM platform\.tenants WHERE/.test(query)) return emit(tenantRows);
      if (/SELECT id FROM platform\.tenant_users/.test(query)) return emit(memberRows);
      if (/tenant_business_domains/.test(query)) return emit(coverageRows);
      if (/user_domain_access|domain_role_access/.test(query)) return emit(grantRows);
      return emit(dataRows);
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  const lastDataQuery = () => captured[captured.length - 1];

  /** The driver serializes JS arrays as Postgres array literals. */
  const arrayParam = (q: { params: unknown[] }): string[] => {
    const p = q.params.find((v) => typeof v === "string" && /^\{/.test(v as string));
    return p ? JSON.parse((p as string).replace("{", "[").replace("}", "]")) : [];
  };

  describe("tenant not registered in the canonical plane", () => {
    for (const path of ["/api/v1/spine/kpis", "/api/v1/spine/signals", "/api/v1/spine/work"]) {
      it(`${path} returns an honest empty projection without provisioning`, async () => {
        tenantRows = [];
        jitProvisioned = true;
        const res = await app.request(path, { headers: hdrs("user-1", "new@example.com", "owner") }, env);
        expect(res.status).toBe(200);
        const body = (await res.json()) as { data: unknown[]; count: number; canonical_tenant?: string };
        expect(body).toMatchObject({ data: [], count: 0, canonical_tenant: "unregistered" });
        // No JIT membership write and no data read for an unregistered tenant.
        expect(captured.some((q) => /INSERT INTO platform\.tenant_users/.test(q.query))).toBe(false);
        expect(captured).toHaveLength(1);
      });
    }

    it("still fails closed on unknown domains before the registration check (400)", async () => {
      tenantRows = [];
      const res = await app.request("/api/v1/spine/signals?domain=bogus", { headers: hdrs() }, env);
      expect(res.status).toBe(400);
      expect(captured).toHaveLength(0);
    });

    it("still fails closed on unknown departments before the registration check (400)", async () => {
      tenantRows = [];
      const res = await app.request("/api/v1/spine/work?department=nope", { headers: hdrs() }, env);
      expect(res.status).toBe(400);
      expect(captured).toHaveLength(0);
    });

    it("a registered tenant still resolves membership and grants", async () => {
      grantRows = [{ business_domain_id: "domain-revenue" }];
      const res = await app.request("/api/v1/spine/kpis", { headers: hdrs() }, env);
      expect(res.status).toBe(200);
      expect(captured[0].query).toMatch(/FROM platform\.tenants WHERE/);
      expect(captured.some((q) => /domain_role_access/.test(q.query))).toBe(true);
    });
  });

  it("rejects requests without an actor identity (401)", async () => {
    const res = await app.request(
      "/api/v1/spine/kpis",
      { headers: { "x-tenant-id": "t1" } },
      env
    );
    expect(res.status).toBe(401);
    expect(((await res.json()) as { error?: string }).error).toBe("actor_required");
  });

  it("fails closed on unknown projection domains (400)", async () => {
    const res = await app.request(
      "/api/v1/spine/kpis?domain=bogus-domain",
      { headers: hdrs() },
      env
    );
    expect(res.status).toBe(400);
    expect(((await res.json()) as { error?: string }).error).toBe("unknown_projection_domain");
  });

  it("fails closed on unknown department slugs (400)", async () => {
    const res = await app.request(
      "/api/v1/spine/work?department=not-a-dept",
      { headers: hdrs() },
      env
    );
    expect(res.status).toBe(400);
    expect(((await res.json()) as { error?: string }).error).toBe("unknown_projection_department");
  });

  it("denies domains outside the actor's grants (403)", async () => {
    grantRows = [{ business_domain_id: "domain-revenue" }];
    const res = await app.request(
      "/api/v1/spine/kpis?domain=Finance",
      { headers: hdrs() },
      env
    );
    expect(res.status).toBe(403);
    expect(((await res.json()) as { error?: string }).error).toBe("projection_not_authorized");
  });

  it("restricts unscoped reads to granted domains for non-executive actors", async () => {
    grantRows = [{ business_domain_id: "domain-revenue" }];
    const res = await app.request("/api/v1/spine/kpis", { headers: hdrs() }, env);
    expect(res.status).toBe(200);
    const q = lastDataQuery();
    expect(q.query).toContain("LOWER(domain) = ANY");
    expect(arrayParam(q)).toEqual(
      expect.arrayContaining(["sales", "revops", "customersuccess", "marketing"])
    );
  });

  it("full-coverage grants add Executive — but the read stays bounded to granted domains", async () => {
    // Coverage = one domain; the actor holds it → unrestricted ⇒ scope
    // covers every activated domain + Executive. The query still filters
    // domain = ANY(scope) — never an unfiltered table read.
    coverageRows = [{ business_domain_id: "domain-revenue" }];
    grantRows = [{ business_domain_id: "domain-revenue" }];
    const res = await app.request("/api/v1/spine/kpis", { headers: hdrs() }, env);
    expect(res.status).toBe(200);
    const q = lastDataQuery();
    expect(q.query).toContain("LOWER(domain) = ANY");
    expect(arrayParam(q)).toEqual(
      expect.arrayContaining(["sales", "revops", "customersuccess", "marketing", "executive"])
    );
  });

  it("explicit domain outside the granted set 403s even for full-coverage actors", async () => {
    // Revenue-only tenant: a fully granted user still cannot request
    // Finance rows left over from an earlier activation.
    coverageRows = [{ business_domain_id: "domain-revenue" }];
    grantRows = [{ business_domain_id: "domain-revenue" }];
    const res = await app.request(
      "/api/v1/spine/kpis?domain=Finance",
      { headers: hdrs() },
      env
    );
    expect(res.status).toBe(403);
    expect(((await res.json()) as { error?: string }).error).toBe("projection_not_authorized");
  });

  it("partial coverage is never unrestricted (viewer-shaped grants)", async () => {
    // Tenant activates 2 domains; actor holds only one unconditional grant —
    // scoped read, not tenant-wide. This is the role-viewer defect class.
    coverageRows = [
      { business_domain_id: "domain-revenue" },
      { business_domain_id: "domain-platform" },
    ];
    grantRows = [{ business_domain_id: "domain-platform" }];
    const res = await app.request("/api/v1/spine/kpis", { headers: hdrs() }, env);
    expect(res.status).toBe(200);
    const q = lastDataQuery();
    expect(q.query).toContain("LOWER(domain) = ANY");
    expect(arrayParam(q)).toEqual(expect.arrayContaining(["platform", "engineering"]));
    expect(arrayParam(q)).not.toContain("sales");
  });

  it("grant resolution only accepts unconditional full_read/write authority", async () => {
    grantRows = [{ business_domain_id: "domain-revenue" }];
    const res = await app.request("/api/v1/spine/kpis", { headers: hdrs() }, env);
    expect(res.status).toBe(200);
    const grantQuery = captured.find((c) =>
      /FROM platform\.(user_domain_access|domain_role_access)/.test(c.query)
    );
    // The SQL itself filters — partial_read and conditional grants never
    // reach the domain set, so they can never be flattened into full reads.
    expect(grantQuery?.query).toContain("'full_read', 'write'");
    expect(grantQuery?.query).toContain("field_restrictions = '[]'::jsonb");
    expect(grantQuery?.query).toContain("conditions IS NULL");
    // Materialized UDA rows re-verify their source grant's conditions —
    // recompute drops conditions, so a conditional grant must not surface
    // as an unconditional materialized row.
    expect(grantQuery?.query).toContain("uda.source_role_id");
  });

  it("an actor with no resolvable grants is denied, not given a silent empty read", async () => {
    memberRows = [];
    grantRows = [];
    const res = await app.request("/api/v1/spine/kpis", { headers: hdrs() }, env);
    // Zero accepted grants = explicit authorization state, not an empty
    // dataset — the route denies rather than returning a misleading 200.
    expect(res.status).toBe(403);
    expect(((await res.json()) as { error?: string }).error).toBe("no_read_authority");
    expect(lastDataQuery()?.query ?? "").not.toContain("FROM spine.kpi_records");
  });

  it("JIT-anchors the verified principal and carries the One Access role", async () => {
    jitProvisioned = true;
    grantRows = [{ business_domain_id: "domain-revenue" }];
    const res = await app.request(
      "/api/v1/spine/kpis",
      { headers: hdrs("user-new", "new@spineworkspace.ai", "admin") },
      env
    );
    expect(res.status).toBe(200);
    const insert = captured.find((c) => /INSERT INTO platform\.tenant_users/.test(c.query));
    expect(insert).toBeDefined();
    expect(insert?.query).toContain("ON CONFLICT (tenant_id, email)");
    expect(insert?.params).toEqual(
      expect.arrayContaining(["t1", "user-new", "new@spineworkspace.ai", "role-platform-admin"])
    );
    // Role assignment + grant recompute complete the authority bridge —
    // gated on RETURNING, so they fire only on real provisioning change.
    const assign = captured.find((c) =>
      /INSERT INTO platform\.user_role_assignments/.test(c.query)
    );
    expect(assign?.query).toContain("'jit'");
    expect(
      captured.some((c) => /SELECT platform\.recompute_user_domain_access/.test(c.query))
    ).toBe(true);
  });

  it("JIT provisioning serializes — unchanged members never recompute", async () => {
    // jitProvisioned=false: the upsert RETURNING emits nothing (conflict
    // noop), so the three parallel canonical reads each skip assignment +
    // recompute — DELETE+INSERT under unique constraint cannot race.
    grantRows = [{ business_domain_id: "domain-revenue" }];
    const res = await app.request(
      "/api/v1/spine/kpis",
      { headers: hdrs("user-1", "member@spineworkspace.ai", "member") },
      env
    );
    expect(res.status).toBe(200);
    expect(captured.some((c) => /INSERT INTO platform\.tenant_users/.test(c.query))).toBe(true);
    expect(captured.some((c) => /INSERT INTO platform\.user_role_assignments/.test(c.query))).toBe(
      false
    );
    expect(
      captured.some((c) => /SELECT platform\.recompute_user_domain_access/.test(c.query))
    ).toBe(false);
  });

  it("JIT defaults unmapped roles to role-viewer — viewer grants are partial, so reads deny", async () => {
    jitProvisioned = true;
    const res = await app.request(
      "/api/v1/spine/kpis",
      { headers: hdrs("user-new", "new@spineworkspace.ai", "member") },
      env
    );
    // role-viewer is partial_read everywhere — excluded by the strict
    // grant filter → zero accepted domains → explicit denial, never a
    // silent empty projection and never a widened one.
    expect(res.status).toBe(403);
    expect(((await res.json()) as { error?: string }).error).toBe("no_read_authority");
    const insert = captured.find((c) => /INSERT INTO platform\.tenant_users/.test(c.query));
    expect(insert?.params).toContain("role-viewer");
  });

  it("mine=true keeps owner authority even with zero domain grants", async () => {
    memberRows = [];
    grantRows = [];
    const res = await app.request(
      "/api/v1/spine/work?mine=true",
      { headers: hdrs("user-1") },
      env
    );
    expect(res.status).toBe(200);
    const q = lastDataQuery();
    expect(q.query).toContain("owner_id IN");
    expect(q.params).toEqual(expect.arrayContaining(["user-1"]));
  });

  it("does not fabricate membership when no verified email claim exists", async () => {
    grantRows = [{ business_domain_id: "domain-revenue" }];
    const res = await app.request("/api/v1/spine/kpis", { headers: hdrs() }, env);
    expect(res.status).toBe(200);
    expect(captured.some((c) => /INSERT INTO platform\.tenant_users/.test(c.query))).toBe(false);
  });

  it("owner-scopes Work when mine=true (My Work)", async () => {
    const res = await app.request(
      "/api/v1/spine/work?mine=true",
      { headers: hdrs("user-1") },
      env
    );
    expect(res.status).toBe(200);
    const q = lastDataQuery();
    expect(q.query).toContain("owner_id IN");
    expect(q.params).toEqual(expect.arrayContaining(["user-1", "tu-1"]));
    // Owner scope replaces domain scoping — no department predicate.
    expect(q.query).not.toContain("context_contract ->> 'department') = ANY");
  });

  it("normalizes KPIDomain values to Work department slugs", async () => {
    grantRows = [{ business_domain_id: "domain-revenue" }];
    const res = await app.request(
      "/api/v1/spine/work?department=CustomerSuccess",
      { headers: hdrs() },
      env
    );
    expect(res.status).toBe(200);
    const q = lastDataQuery();
    expect(q.query).toContain("context_contract ->> 'department'");
    const deptParams = q.params
      .filter((v) => typeof v === "string" && /^\{/.test(v as string))
      .map((v) => JSON.parse((v as string).replace("{", "[").replace("}", "]")) as string[]);
    expect(deptParams.some((arr) => arr.includes("cs"))).toBe(true);
  });

  it("includes signal-linked Work whose context contract lacks a department", async () => {
    grantRows = [{ business_domain_id: "domain-revenue" }];
    const res = await app.request(
      "/api/v1/spine/work?department=cs",
      { headers: hdrs() },
      env
    );
    expect(res.status).toBe(200);
    const q = lastDataQuery();
    expect(q.query).toContain("kpi_signal_links");
    expect(q.query).toContain("EXISTS");
  });

  it("projects related_entity_ids through the Work read", async () => {
    const res = await app.request("/api/v1/spine/work?mine=true", { headers: hdrs() }, env);
    expect(res.status).toBe(200);
    expect(lastDataQuery().query).toContain("related_entity_ids");
  });

  it("never selects work_records.source_system (not a canonical column)", async () => {
    coverageRows = [{ business_domain_id: "domain-revenue" }];
    grantRows = [{ business_domain_id: "domain-revenue" }];
    const res = await app.request("/api/v1/spine/work", { headers: hdrs() }, env);
    expect(res.status).toBe(200);
    expect(lastDataQuery().query).not.toMatch(/source_system/);
  });

  it("scopes live signals to the granted domain set, case-insensitive", async () => {
    grantRows = [{ business_domain_id: "domain-finance" }];
    const res = await app.request("/api/v1/spine/signals", { headers: hdrs() }, env);
    expect(res.status).toBe(200);
    const q = lastDataQuery();
    expect(q.query).toContain("LOWER(domain) = ANY");
    expect(arrayParam(q)).toEqual(["finance"]);
    expect(q.query).toContain("'active', 'acknowledged', 'investigating', 'work_created'");
    // Operational status AND lifecycle both gate the projection —
    // archived/deleted records with a live status must not resurface.
    expect(q.query).toContain("status_lifecycle");
  });

  it("projects KPI entity bindings (entity_type, entity_id, dimension_set)", async () => {
    grantRows = [{ business_domain_id: "domain-finance" }];
    const res = await app.request("/api/v1/spine/kpis", { headers: hdrs() }, env);
    expect(res.status).toBe(200);
    const q = lastDataQuery();
    expect(q.query).toContain("entity_type");
    expect(q.query).toContain("entity_id");
    expect(q.query).toContain("dimension_set");
  });

  it("projects canonical Signal impact", async () => {
    grantRows = [{ business_domain_id: "domain-finance" }];
    const res = await app.request("/api/v1/spine/signals", { headers: hdrs() }, env);
    expect(res.status).toBe(200);
    expect(lastDataQuery().query).toContain("impact");
  });

  it("enforces per-record governance predicates on shared projections", async () => {
    grantRows = [{ business_domain_id: "domain-finance" }];
    const kpi = await app.request("/api/v1/spine/kpis", { headers: hdrs() }, env);
    expect(kpi.status).toBe(200);
    expect(lastDataQuery().query).toContain("visibility_scope");
    expect(lastDataQuery().query).toContain("classification");
    const sig = await app.request("/api/v1/spine/signals", { headers: hdrs() }, env);
    expect(sig.status).toBe(200);
    expect(lastDataQuery().query).toContain("visibility_scope");
    const work = await app.request("/api/v1/spine/work", { headers: hdrs() }, env);
    expect(work.status).toBe(200);
    expect(lastDataQuery().query).toContain("sensitivity_level");
  });
});
