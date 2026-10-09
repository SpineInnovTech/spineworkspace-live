import { describe, expect, it } from "vitest";
import {
  isTenantMembershipRowId,
  membershipPrincipalId,
  SQL_PRINCIPAL_MATCH,
  SQL_TENANT_PRINCIPAL_MATCH,
  tenantMembershipRowId,
} from "./tenant-membership";

describe("tenant membership association", () => {
  it("keys a membership row by tenant and principal, not by principal alone", () => {
    expect(tenantMembershipRowId("tenant-a", "user-p")).toBe("mem:tenant-a:user-p");
    expect(tenantMembershipRowId("tenant-b", "user-p")).toBe("mem:tenant-b:user-p");
    expect(isTenantMembershipRowId("mem:tenant-a:user-p")).toBe(true);
    expect(isTenantMembershipRowId("user-p")).toBe(false);
  });

  it("prefers principal_id over a membership row id", () => {
    expect(membershipPrincipalId({ id: "mem:tenant-a:user-p", principal_id: "user-p" })).toBe("user-p");
    expect(membershipPrincipalId({ id: "user-p", principal_id: null })).toBe("user-p");
  });

  it("exports predicates that bind principal twice so legacy id rows still match", () => {
    expect(SQL_TENANT_PRINCIPAL_MATCH).toContain("principal_id = ?");
    expect(SQL_PRINCIPAL_MATCH).toContain("id = ?");
  });
});
