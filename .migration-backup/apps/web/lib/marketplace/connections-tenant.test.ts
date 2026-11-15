import { describe, expect, it } from "vitest";
import { assertedConnectionsTenant } from "./connections-tenant";

describe("assertedConnectionsTenant", () => {
  it("uses the authenticated tenant when the query is empty", () => {
    expect(assertedConnectionsTenant("tenant-a", null)).toEqual({
      ok: true,
      tenantId: "tenant-a",
    });
  });

  it("accepts a query that matches the authenticated tenant", () => {
    expect(assertedConnectionsTenant("tenant-a", " tenant-a ")).toEqual({
      ok: true,
      tenantId: "tenant-a",
    });
  });

  it("rejects a query that names another tenant", () => {
    expect(assertedConnectionsTenant("tenant-a", "tenant-b")).toEqual({
      ok: false,
      code: "TENANT_MISMATCH",
    });
  });
});
