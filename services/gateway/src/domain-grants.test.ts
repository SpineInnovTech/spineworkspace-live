import { describe, expect, it } from "vitest";

import {
  ALL_DEPARTMENTS,
  allowedDomainsForRole,
  isInternalCompanyTenant,
  requestedDomainFromRequest,
  roleGrantFor,
} from "./domain-grants";

describe("One Access role → domain grants", () => {
  it("keeps membership-v1 semantics (owner/admin = listed departments, member = account-success + personal)", () => {
    expect(roleGrantFor("owner").departments).toEqual([...ALL_DEPARTMENTS]);
    expect(roleGrantFor("admin").departments).toEqual([...ALL_DEPARTMENTS]);
    expect(roleGrantFor("member").departments).toEqual(["account-success", "personal"]);
    expect(roleGrantFor("member").permissions).toEqual(["work:read"]);
  });

  it("unknown or prototype-key roles fall back to member", () => {
    for (const role of ["guest", "constructor", "__proto__", "toString", null, undefined, ""]) {
      expect(roleGrantFor(role).departments).toEqual(["account-success", "personal"]);
    }
  });

  it("returns copies, so callers cannot mutate the shared grant", () => {
    roleGrantFor("member").departments.push("legal");
    expect(roleGrantFor("member").departments).not.toContain("legal");
  });

  it("allowed domains are canonical and de-duplicated", () => {
    const owner = allowedDomainsForRole("owner");
    expect(owner).toContain("account-success");
    expect(owner).toContain("operations"); // businessops alias collapsed
    expect(owner).not.toContain("businessops");
    expect(owner).not.toContain("technical-account-success");
    expect(new Set(owner).size).toBe(owner.length);
    expect(allowedDomainsForRole("member")).toEqual(["account-success", "personal"]);
  });
});

describe("requestedDomainFromRequest", () => {
  it("reads ?domain=, x-spine-domain, the web host hint, then the Origin host", () => {
    const u = "https://gateway.test.spineworkspace.com/api/v1/entry";
    expect(requestedDomainFromRequest(new Request(`${u}?domain=sales`)).domain).toBe("sales");
    expect(requestedDomainFromRequest(new Request(u, { headers: { "x-spine-domain": "legal" } })).domain).toBe("legal");
    expect(requestedDomainFromRequest(new Request(u, { headers: { "x-iw-projection-hint": "cs" } })).domain).toBe(
      "account-success"
    );
    expect(
      requestedDomainFromRequest(new Request(u, { headers: { Origin: "https://finance.spineworkspace.com" } })).domain
    ).toBe("finance");
    expect(requestedDomainFromRequest(new Request(u, { headers: { Origin: "not a url" } })).domain).toBeNull();
    expect(requestedDomainFromRequest(new Request(u)).domain).toBeNull();
  });
});

describe("isInternalCompanyTenant", () => {
  it("is configured only, never inferred", () => {
    expect(isInternalCompanyTenant({}, "iw-customer-zero")).toBe(false);
    expect(isInternalCompanyTenant(undefined, "t")).toBe(false);
    expect(isInternalCompanyTenant({ INTERNAL_COMPANY_TENANT_IDS: " a , b " }, "b")).toBe(true);
    expect(isInternalCompanyTenant({ INTERNAL_COMPANY_TENANT_IDS: "a,b" }, "ab")).toBe(false);
    expect(isInternalCompanyTenant({ INTERNAL_COMPANY_TENANT_IDS: "a" }, null)).toBe(false);
  });
});
