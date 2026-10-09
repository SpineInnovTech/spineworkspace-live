import { describe, expect, it } from "vitest";
import app from "./index";

/**
 * The shared D1 database can hold either membership shape:
 * - tenants-service shape (0001 + 0011): has avatar_url
 * - gateway-auth shape (016 + 023): no avatar_url
 * The user-list read must succeed and keep its contract on both.
 */
function dbWithRows(rows: Record<string, unknown>[]) {
  return {
    DB: {
      prepare: (_sql: string) => ({
        bind: (..._args: unknown[]) => ({
          all: async () => ({ results: rows }),
        }),
      }),
    },
  } as never;
}

describe("GET /v1/tenants/:tenantId/users", () => {
  it("returns users from the tenants-service shape, including avatar_url", async () => {
    const res = await app.request(
      "/v1/tenants/tenant-a/users",
      { headers: { "x-tenant-id": "tenant-a" } },
      dbWithRows([
        {
          id: "mem-1",
          tenant_id: "tenant-a",
          principal_id: "user-1",
          email: "p@example.com",
          name: "P",
          avatar_url: "https://cdn.example/p.png",
          role: "owner",
          status: "active",
          metadata: "{}",
          created_at: "2026-10-08T00:00:00Z",
        },
      ])
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { users: Array<Record<string, unknown>> };
    expect(body.users[0].avatar_url).toBe("https://cdn.example/p.png");
    expect(body.users[0].metadata).toEqual({});
  });

  it("returns users from the gateway-auth shape with avatar_url null", async () => {
    const res = await app.request(
      "/v1/tenants/tenant-a/users",
      { headers: { "x-tenant-id": "tenant-a" } },
      dbWithRows([
        {
          id: "mem-1",
          tenant_id: "tenant-a",
          principal_id: "user-1",
          email: "p@example.com",
          name: "P",
          role: "owner",
          status: "active",
          metadata: "{}",
          created_at: "2026-10-08T00:00:00Z",
        },
      ])
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { users: Array<Record<string, unknown>> };
    expect(body.users[0].avatar_url).toBe(null);
  });
});