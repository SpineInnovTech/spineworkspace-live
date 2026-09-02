import { describe, expect, it, vi } from "vitest";

import worker from "./index";

function installationRow() {
  return {
    installation_id: "installation-a",
    installation_attempt_id: "attempt-a",
    channel: "chatgpt",
    status: "binding" as string,
    external_installation_id: "host-installation-a",
    external_account_id: "account-a",
    external_team_id: null,
    tenant_id: "tenant-a",
    workspace_id: "workspace-a",
    spine_network_id: "spine-network-a",
    connector_binding_id: null as string | null,
    spine_connection_id: null as string | null,
    credential_ref: null as string | null,
    granted_scopes: "[]",
    requested_scopes: "[]",
    consent_payload: "{}",
    return_url: null,
    continue_url: null,
    redirect_url: null,
    error_code: null,
    error_message: null,
    created_at: "2026-08-06T00:00:00.000Z",
    updated_at: "2026-08-06T00:00:00.000Z",
    activated_at: null as string | null,
    expires_at: null,
  };
}

function createDb() {
  const row = installationRow();
  return {
    row,
    exec: vi.fn(async () => undefined),
    prepare: vi.fn((sql: string) => ({
      bind: (...binds: Array<string | null>) => ({
        first: vi.fn(async () => ({ ...row })),
        run: vi.fn(async () => {
          if (sql.includes("SET status = ?, updated_at = ?")) {
            row.status = String(binds[0]);
            if (sql.includes("connector_binding_id = ?")) {
              row.connector_binding_id = binds[2];
              row.spine_connection_id = binds[3];
              row.credential_ref = binds[4];
            }
          }
          if (sql.includes("SET status = 'active'")) {
            row.status = "active";
            row.activated_at = binds[0];
          }
          return { success: true };
        }),
      }),
    })),
  };
}

async function activate(body: Record<string, unknown>, db: ReturnType<typeof createDb>) {
  return worker.fetch!(
    new Request(
      "https://marketplace.internal/api/v1/marketplace/installations/installation-a/activate",
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-tenant-id": "tenant-a" },
        body: JSON.stringify(body),
      }
    ),
    { DB: db as unknown as D1Database },
    { waitUntil: vi.fn(), passThroughOnException: vi.fn() } as unknown as ExecutionContext
  );
}

describe("Marketplace activation evidence", () => {
  it("does not activate without connector and Spine lineage references", async () => {
    const db = createDb();
    const response = await activate({}, db);

    expect(response.status).toBe(400);
    expect(db.row.status).toBe("binding");
  });

  it("requires both evidence identifiers", async () => {
    const db = createDb();
    const response = await activate({ connectorBindingId: "binding-a" }, db);

    expect(response.status).toBe(400);
    expect(db.row.status).toBe("binding");
  });

  it("records both lineage references before activation", async () => {
    const db = createDb();
    const response = await activate(
      { connectorBindingId: "binding-a", spineConnectionId: "spine-connection-a" },
      db
    );
    const body = (await response.json()) as any;

    expect(response.status).toBe(200);
    expect(db.row.status).toBe("active");
    expect(body.data).toMatchObject({
      status: "active",
      connectorBindingId: "binding-a",
      spineConnectionId: "spine-connection-a",
    });
  });
});
