import { beforeEach, describe, expect, it } from "vitest";

import app from "../src/routes/capability";

const TENANT = "ten_acme";
const WORKSPACE = "wsp_revenue";
const SERVICE_SECRET = "svc-secret";

interface Row {
  [key: string]: unknown;
}

/** Minimal D1 stand-in covering only the statements these routes issue. */
class FakeD1 {
  connections: Row[] = [];

  prepare(query: string) {
    const sql = query.replace(/\s+/g, " ").trim().toLowerCase();
    const self = this;
    let bindings: unknown[] = [];

    const statement = {
      bind(...values: unknown[]) {
        bindings = values;
        return statement;
      },
      async first<T>(): Promise<T | null> {
        if (sql.startsWith("select") && sql.includes("from tenant_connections")) {
          const [id, tenantId] = bindings;
          return (self.connections.find((row) => row.id === id && row.tenant_id === tenantId) ??
            null) as T | null;
        }
        throw new Error(`FakeD1 cannot select: ${query}`);
      },
      async run() {
        if (sql.startsWith("insert into tenant_connections")) {
          const [
            id,
            tenant_id,
            workspace_id,
            connector_id,
            connection_type,
            provider,
            granted_scopes,
            status,
            owner_actor_id,
          ] = bindings;
          const existing = self.connections.findIndex((row) => row.id === id);
          const row: Row = {
            id,
            tenant_id,
            workspace_id,
            connector_id,
            connection_type,
            provider,
            granted_scopes,
            status,
            owner_actor_id,
            last_checked_at: null,
          };
          if (existing >= 0) self.connections[existing] = row;
          else self.connections.push(row);
          return { success: true };
        }
        if (sql.startsWith("update tenant_connections")) {
          const key = bindings[2];
          const setsAuthorization = sql.includes("authorization_status = 'revoked'");
          for (const row of self.connections) {
            if (row.tenant_id !== bindings[1]) continue;
            if (row.id === key || row.provider === key) {
              row.status = "revoked";
              if (setsAuthorization) row.authorization_status = "revoked";
            }
          }
          return { success: true };
        }
        throw new Error(`FakeD1 cannot run: ${query}`);
      },
      async all() {
        return { results: [] };
      },
    };
    return statement;
  }
}

let db: FakeD1;
let env: Record<string, unknown>;

const trusted = {
  "content-type": "application/json",
  "x-service-secret": SERVICE_SECRET,
  "x-tenant-id": TENANT,
};

const gmailRegistration = {
  connection_id: "con_gmail_acme",
  workspace_id: WORKSPACE,
  connector_id: "cnr_google_workspace",
  connection_type: "google_workspace",
  provider: "gmail",
  granted_scopes: ["https://www.googleapis.com/auth/gmail.send"],
  status: "healthy",
};

async function post(path: string, body: unknown, headers = trusted) {
  const res = await app.request(
    path,
    { method: "POST", headers, body: JSON.stringify(body) },
    env as never
  );
  return { res, body: (await res.json()) as Record<string, any> };
}

beforeEach(() => {
  db = new FakeD1();
  env = { EDGE_DB: db, SERVICE_SECRET };
});

describe("connection registration", () => {
  it("registers a tenant connection that a tool capability can bind", async () => {
    const { res, body } = await post("/internal/capability/connections", gmailRegistration);

    expect(res.status).toBe(201);
    expect(body.registered).toBe(true);
    expect(db.connections).toHaveLength(1);
    expect(db.connections[0]?.tenant_id).toBe(TENANT);
  });

  it("refuses a connection no registered tool capability can bind", async () => {
    const { res, body } = await post("/internal/capability/connections", {
      ...gmailRegistration,
      provider: "myspace",
      connection_type: "myspace",
    });

    expect(res.status).toBe(409);
    expect(body.error).toBe("no_bindable_tool_capability");
    expect(db.connections).toHaveLength(0);
  });

  it("refuses an untrusted caller", async () => {
    const { res } = await post("/internal/capability/connections", gmailRegistration, {
      "content-type": "application/json",
      "x-tenant-id": TENANT,
    });
    expect(res.status).toBe(403);
  });

  it("revokes a connection by provider", async () => {
    await post("/internal/capability/connections", gmailRegistration);
    const { res } = await post("/internal/capability/connections/revoke", { provider: "gmail" });

    expect(res.status).toBe(200);
    expect(db.connections[0]?.status).toBe("revoked");
  });

  it("propagates binding-level revocation to authorization_status", async () => {
    // G-38: revoke at the BINDING level via the authorization axis (additive)
    // alongside the operational status, so revoked bindings stop resolving.
    await post("/internal/capability/connections", gmailRegistration);
    const { res } = await post("/internal/capability/connections/revoke", { provider: "gmail" });

    expect(res.status).toBe(200);
    expect(db.connections[0]?.status).toBe("revoked");
    expect(db.connections[0]?.authorization_status).toBe("revoked");
  });
});

describe("governed provider dispatch", () => {
  it("refuses an unknown tool capability", async () => {
    await post("/internal/capability/connections", gmailRegistration);

    const { res, body } = await post("/internal/capability/dispatch", {
      tool_capability_id: "gmail.email.send@99",
      connection_id: "con_gmail_acme",
      idempotency_key: "idem_1",
      input: {},
      execution_plan_id: "xpl_1",
    });

    expect(res.status).toBe(409);
    expect(body.error.code).toBe("unknown_tool_capability");
  });

  it("refuses a connection that does not back the tool capability", async () => {
    await post("/internal/capability/connections", {
      ...gmailRegistration,
      connection_id: "con_sfdc_acme",
      connector_id: "cnr_salesforce",
      connection_type: "salesforce",
      provider: "salesforce",
      granted_scopes: ["api", "refresh_token"],
    });

    const { res, body } = await post("/internal/capability/dispatch", {
      tool_capability_id: "gmail.email.send@2",
      connection_id: "con_sfdc_acme",
      idempotency_key: "idem_2",
      input: {},
      execution_plan_id: "xpl_2",
    });

    expect(res.status).toBe(409);
    expect(body.error.code).toBe("connection_provider_mismatch");
  });

  it("refuses when the connection lacks the required scopes", async () => {
    await post("/internal/capability/connections", {
      ...gmailRegistration,
      granted_scopes: ["profile"],
    });

    const { res, body } = await post("/internal/capability/dispatch", {
      tool_capability_id: "gmail.email.send@2",
      connection_id: "con_gmail_acme",
      idempotency_key: "idem_3",
      input: {},
      execution_plan_id: "xpl_3",
    });

    expect(res.status).toBe(409);
    expect(body.error.code).toBe("insufficient_connection_scopes");
  });

  it("refuses a revoked connection", async () => {
    await post("/internal/capability/connections", gmailRegistration);
    await post("/internal/capability/connections/revoke", { provider: "gmail" });

    const { res, body } = await post("/internal/capability/dispatch", {
      tool_capability_id: "gmail.email.send@2",
      connection_id: "con_gmail_acme",
      idempotency_key: "idem_4",
      input: {},
      execution_plan_id: "xpl_4",
    });

    expect(res.status).toBe(409);
    expect(body.error.code).toBe("connection_revoked");
  });

  it("reports an unavailable provider transport instead of claiming success", async () => {
    await post("/internal/capability/connections", gmailRegistration);

    const { res, body } = await post("/internal/capability/dispatch", {
      tool_capability_id: "gmail.email.send@2",
      connection_id: "con_gmail_acme",
      idempotency_key: "idem_5",
      input: { to: ["dana@customer.example"], subject: "s", body: "b" },
      execution_plan_id: "xpl_5",
    });

    expect(res.status).toBe(503);
    expect(body.error.code).toBe("provider_transport_unavailable");
  });

  it("observes nothing when there is no provider reference to read back", async () => {
    await post("/internal/capability/connections", gmailRegistration);

    const { res, body } = await post("/internal/capability/observe", {
      tool_capability_id: "gmail.email.send@2",
      connection_id: "con_gmail_acme",
      idempotency_key: "idem_6",
      expected_effects: [],
    });

    expect(res.status).toBe(200);
    expect(body.observed_effects).toEqual([]);
  });

  it("refuses an untrusted dispatch caller", async () => {
    const { res } = await post(
      "/internal/capability/dispatch",
      {
        tool_capability_id: "gmail.email.send@2",
        connection_id: "con_gmail_acme",
        idempotency_key: "idem_7",
        input: {},
        execution_plan_id: "xpl_7",
      },
      { "content-type": "application/json", "x-tenant-id": TENANT }
    );
    expect(res.status).toBe(403);
  });
});
