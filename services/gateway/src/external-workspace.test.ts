import { describe, expect, it } from "vitest";
import { CUSTOMER_ZERO_TENANT_ID, provisionExternalWorkspace } from "./external-workspace";

function memoryDb() {
  const rows: Array<Record<string, unknown>> = [];
  return {
    rows,
    prepare(sql: string) {
      return {
        bind(...args: unknown[]) {
          return {
            async first() {
              if (sql.includes("FROM tenant_users WHERE id")) {
                return rows.find((row) => row.kind === "user" && row.id === args[0]) ?? null;
              }
              return null;
            },
            async run() {
              if (sql.includes("INTO tenant_users")) {
                rows.push({
                  kind: "user",
                  id: args[0],
                  tenant_id: args[1],
                  email: args[2],
                  role: "owner",
                  status: "active",
                });
              }
              if (sql.includes("INTO tenants")) {
                rows.push({ kind: "tenant", id: args[0] });
              }
              return { meta: { changes: 1 } };
            },
          };
        },
      };
    },
  };
}

describe("provisionExternalWorkspace", () => {
  it("creates a workspace for an external user and does not use Customer Zero", async () => {
    const db = memoryDb();
    const created = await provisionExternalWorkspace(db, {
      userId: "user-ada",
      email: "ada@example.com",
    });
    expect(created).toEqual({ tenantId: "tenant-user-ada", created: true, role: "owner" });
    expect(created.tenantId).not.toBe(CUSTOMER_ZERO_TENANT_ID);
    const again = await provisionExternalWorkspace(db, {
      userId: "user-ada",
      email: "ada@example.com",
    });
    expect(again).toEqual({ tenantId: "tenant-user-ada", created: false, role: "owner" });
  });
});
