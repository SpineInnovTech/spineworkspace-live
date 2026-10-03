import { describe, expect, it } from "vitest";

import { resolveActiveTenant } from "./resolve-active-tenant.js";

type PrepareResult = { results?: unknown[]; success: boolean };

function mockDb(rows: Array<{ status: string; tenant_id: string | null; id: string; slug?: string }>) {
  return {
    prepare(_sql: string) {
      return {
        bind(tenantId: string) {
          return {
            async first<T>() {
              const row = rows.find(
                (r) => r.tenant_id === tenantId || r.id === tenantId || r.slug === tenantId
              );
              return (row as T | undefined) ?? null;
            },
          };
        },
      };
    },
  } as unknown as D1Database;
}

describe("resolveActiveTenant", () => {
  it("resolves Customer Zero by canonical id when tenant_id column is drifted", async () => {
    const db = mockDb([
      {
        id: "iw-customer-zero",
        slug: "integratewise",
        tenant_id: "integratewise",
        status: "active",
      },
    ]);

    const tenant = await resolveActiveTenant(db, "iw-customer-zero");
    expect(tenant).toEqual({ status: "active", registryTenantId: "iw-customer-zero" });
  });

  it("returns null when no tenant row matches", async () => {
    const db = mockDb([]);
    expect(await resolveActiveTenant(db, "missing")).toBeNull();
  });
});
