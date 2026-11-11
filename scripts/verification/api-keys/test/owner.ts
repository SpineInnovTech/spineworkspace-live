/** Actual retained key owner and Gateway adapter; synthetic loopback human identity. */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import {
  handleApiKeysGateway,
  handleApiKeyAccessGateway,
} from "../../../../services/gateway/src/api-keys";
import {
  handleApiKeyManagement,
  handleApiKeyRead,
} from "../../../../services/tenants/src/api-keys";
const address = new URL(process.env.FIXTURE_GATEWAY_ORIGIN!),
  database = process.env.FIXTURE_KEY_DATABASE!;
if (address.hostname !== "127.0.0.1" || address.protocol !== "http:")
  throw new Error("Loopback required");
let raw = new DatabaseSync(database);
for (const name of ["0001_init_tenants", "0012_workspace_activations", "0022_api_keys"])
  raw.exec(
    readFileSync(
      new URL(`../../../../services/tenants/migrations/${name}.sql`, import.meta.url),
      "utf8"
    )
  );
raw.exec(`ALTER TABLE tenant_users ADD COLUMN principal_id TEXT;
INSERT INTO tenants(id,name,slug) VALUES('key-fixture-tenant','Fixture organization','fixture');
INSERT INTO workspaces(id,tenant_id,name) VALUES('key-fixture-workspace','key-fixture-tenant','Fixture workspace');
INSERT INTO tenant_users(id,tenant_id,principal_id,email,role) VALUES('key-fixture-membership','key-fixture-tenant','key-fixture-user','fixture@example.test','owner');`);
function statement(sql: string, values: SQLInputValue[] = []) {
  return {
    bind: (...args: SQLInputValue[]) => statement(sql, args),
    async first() {
      return raw.prepare(sql).get(...values) ?? null;
    },
    async all() {
      return { success: true, results: raw.prepare(sql).all(...values) };
    },
    async run() {
      return { success: true, meta: { changes: Number(raw.prepare(sql).run(...values).changes) } };
    },
  };
}
let tail = Promise.resolve();
const db = {
  prepare: statement,
  async batch(statements: ReturnType<typeof statement>[]) {
    const result = tail.then(async () => {
      raw.exec("BEGIN");
      try {
        const rows = [];
        for (const stmt of statements) rows.push(await stmt.run());
        raw.exec("COMMIT");
        return rows;
      } catch (error) {
        raw.exec("ROLLBACK");
        throw error;
      }
    });
    tail = result.then(
      () => undefined,
      () => undefined
    );
    return result;
  },
} as unknown as D1Database;
const assertionSecret = "local-key-browser-assertion-secret-only";
const tenants = {
  fetch: (request: Request) =>
    new URL(request.url).pathname.startsWith("/internal/key-access/")
      ? handleApiKeyRead(request, { DB: db })
      : handleApiKeyManagement(request, {
          DB: db,
          CONTEXT_GATEWAY_ASSERTION_SECRET: assertionSecret,
        }),
};
let unavailable = false;
let loseNextRevokeResponse = false;
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", address),
      headers = new Headers();
    for (const [name, value] of Object.entries(req.headers))
      if (value !== undefined) headers.set(name, Array.isArray(value) ? value.join(",") : value);
    const send = async (response: Response) => {
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(await response.text());
    };
    if (url.pathname === "/fixture-ready") return send(Response.json({ fixture: true }));
    if (url.pathname.startsWith("/api/v1/key-access/"))
      return send(await handleApiKeyAccessGateway(new Request(url, { headers }), { tenants }));
    if (headers.get("authorization") !== "Bearer local-key-human")
      return send(Response.json({ error: "unauthorized" }, { status: 401 }));
    if (url.pathname === "/api/v1/workbench/actor")
      return send(
        Response.json({
          actor_id: "key-fixture-user",
          tenant_id: "key-fixture-tenant",
          workspace_id: "key-fixture-workspace",
          roles: ["owner"],
        })
      );
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 4096) throw new Error("Fixture body too large");
    }
    if (url.pathname === "/fixture-control") {
      const command = body ? JSON.parse(body) : {};
      if (command.action === "reopen") {
        raw.close();
        raw = new DatabaseSync(database);
      }
      if (command.action === "role")
        raw
          .prepare("UPDATE tenant_users SET role=? WHERE id='key-fixture-membership'")
          .run(command.role);
      if (command.action === "unavailable") unavailable = command.value === true;
      if (command.action === "lose-revoke-response") loseNextRevokeResponse = true;
      return send(
        Response.json({
          keys: raw.prepare("SELECT count(*) AS n FROM platform_api_keys").get()?.n,
          audits: raw.prepare("SELECT count(*) AS n FROM platform_api_key_audit").get()?.n,
        })
      );
    }
    if (unavailable)
      return send(Response.json({ error: "fixture_owner_unavailable" }, { status: 503 }));
    const request = new Request(url, { method: req.method, headers, body: body || undefined });
    const response = await handleApiKeysGateway(
      request,
      {
        tenantId: "key-fixture-tenant",
        workspaceId: "key-fixture-workspace",
        actorId: "key-fixture-user",
        membershipRole: "owner",
        productSessionVerified: true,
      },
      { tenants, assertionSecret }
    );
    if (req.method === "DELETE" && response.ok && loseNextRevokeResponse) {
      loseNextRevokeResponse = false;
      return send(Response.json({ error: "fixture_lost_committed_response" }, { status: 503 }));
    }
    return send(response);
  } catch {
    res.writeHead(503, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: "fixture_owner_unavailable" }));
  }
});
server.listen(Number(address.port), "127.0.0.1");
