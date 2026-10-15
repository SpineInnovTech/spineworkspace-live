import { describe, expect, it } from "vitest";
import {
  resolveAuthorizedWorkbenchContext,
  isDomainPermitted,
  validateTenantAccess,
  TenantAccessDeniedError,
  ALL_CANONICAL_DOMAINS,
} from "./role-domain-resolver";

describe("Role & Domain Security Resolver (SEC-01 to SEC-05)", () => {
  it("SEC-01: enforces single_domain lock for regular users and specialists", () => {
    const rolesToTest = [
      { role: "Account Success Lead", dept: "Customer Success", expectedDomain: "account_success" },
      { role: "Enterprise Sales Director", dept: "Sales", expectedDomain: "sales" },
      { role: "Staff Software Engineer", dept: "Engineering", expectedDomain: "engineering" },
      { role: "VP of Product", dept: "Product", expectedDomain: "product" },
      { role: "Finance Manager", dept: "Finance", expectedDomain: "finance" },
      { role: "Head of Marketing", dept: "Marketing", expectedDomain: "marketing" },
      { role: "Support Specialist", dept: "Customer Support", expectedDomain: "support" },
      { role: "Corporate Counsel", dept: "Legal", expectedDomain: "legal" },
      { role: "People Operations Partner", dept: "HR", expectedDomain: "hr" },
    ];

    for (const testCase of rolesToTest) {
      const ctx = resolveAuthorizedWorkbenchContext({
        principalId: "usr_regular_spec",
        role: testCase.role,
        department: testCase.dept,
      });

      expect(ctx.domainAccessMode).toBe("single_domain");
      expect(ctx.primaryDomainId).toBe(testCase.expectedDomain);
      expect(ctx.allowedDomainIds).toEqual([testCase.expectedDomain]);
      expect(isDomainPermitted(ctx, testCase.expectedDomain)).toBe(true);
    }
  });

  it("SEC-02: rejects domain spoofing attempts and unpermitted cross-domain requests", () => {
    const salesCtx = resolveAuthorizedWorkbenchContext({
      principalId: "usr_sales_rep",
      role: "Sales Representative",
      department: "Sales",
    });

    // Sales user attempting to access other domains
    expect(isDomainPermitted(salesCtx, "sales")).toBe(true);
    expect(isDomainPermitted(salesCtx, "founderops")).toBe(false);
    expect(isDomainPermitted(salesCtx, "finance")).toBe(false);
    expect(isDomainPermitted(salesCtx, "engineering")).toBe(false);
    expect(isDomainPermitted(salesCtx, "hr")).toBe(false);
    expect(isDomainPermitted(salesCtx, "legal")).toBe(false);
  });

  it("SEC-03: authorizes Founder and BizOps across all 13 canonical domains via verified membership or entitlement", () => {
    // Verified Founder via membershipRoleId === "owner"
    const ownerCtx = resolveAuthorizedWorkbenchContext({
      principalId: "usr_founder_owner",
      role: "CEO",
      membershipRoleId: "owner",
    });
    expect(ownerCtx.domainAccessMode).toBe("all_domains");
    expect(ownerCtx.allowedDomainIds.length).toBe(13);
    for (const domain of ALL_CANONICAL_DOMAINS) {
      expect(isDomainPermitted(ownerCtx, domain.id)).toBe(true);
    }

    // Verified Founder via explicit 'role:founder' entitlement
    const founderEntitlementCtx = resolveAuthorizedWorkbenchContext({
      principalId: "usr_founder_entitled",
      membershipRoleId: "member",
      entitlements: ["role:founder"],
    });
    expect(founderEntitlementCtx.domainAccessMode).toBe("all_domains");
    expect(founderEntitlementCtx.allowedDomainIds.length).toBe(13);

    // Verified BizOps via explicit 'role:bizops' entitlement
    const bizOpsCtx = resolveAuthorizedWorkbenchContext({
      principalId: "usr_bizops_entitled",
      membershipRoleId: "member",
      entitlements: ["role:bizops"],
    });
    expect(bizOpsCtx.domainAccessMode).toBe("all_domains");
    expect(bizOpsCtx.allowedDomainIds.length).toBe(13);
  });

  it("SEC-04: strictly fails closed to single_domain when cosmetic role strings lack verified membership/entitlements", () => {
    const unverifiedFounderRoles = [
      "   fOuNdEr   &   CeO  ",
      "founder",
      "Executive Lead",
      "Chief Executive Officer",
      "BUSINESS_OPERATIONS_MANAGER",
      "BizOps Lead",
    ];

    for (const role of unverifiedFounderRoles) {
      const ctx = resolveAuthorizedWorkbenchContext({
        principalId: "usr_unverified",
        role,
        // No membershipRoleId or entitlements! Must fail closed to single_domain!
      });
      expect(ctx.domainAccessMode).toBe("single_domain");
      expect(ctx.allowedDomainIds.length).toBe(1);
    }
  });

  it("SEC-01 (Hardened): prevents role string spoofing when immutable membershipRoleId is 'member'", () => {
    // Malicious user attempts to acquire Founder privileges by passing role="Founder & CEO"
    // while their server-verified One Access membership role is "member"
    const spoofedCtx = resolveAuthorizedWorkbenchContext({
      principalId: "usr_attacker",
      role: "Founder & CEO",
      membershipRoleId: "member",
      department: "Customer Success",
      assignedDomainId: "account_success",
    });

    expect(spoofedCtx.domainAccessMode).toBe("single_domain");
    expect(spoofedCtx.primaryDomainId).toBe("account_success");
    expect(spoofedCtx.allowedDomainIds).toEqual(["account_success"]);
    expect(isDomainPermitted(spoofedCtx, "founderops")).toBe(false);
    expect(isDomainPermitted(spoofedCtx, "finance")).toBe(false);

    // Server-verified owner or admin role grants all_domains
    const ownerCtx = resolveAuthorizedWorkbenchContext({
      principalId: "usr_legit_owner",
      role: "Employee",
      membershipRoleId: "owner",
    });
    expect(ownerCtx.domainAccessMode).toBe("all_domains");
    expect(ownerCtx.allowedDomainIds.length).toBe(13);

    // Administrative membership ('admin') manages platform/settings and receives a single domain ('platform') unless granted explicit 'domain:all' or BizOps
    const adminCtx = resolveAuthorizedWorkbenchContext({
      principalId: "usr_legit_admin",
      role: "Employee",
      membershipRoleId: "admin",
    });
    expect(adminCtx.domainAccessMode).toBe("single_domain");
    expect(adminCtx.primaryDomainId).toBe("platform");
    expect(adminCtx.allowedDomainIds).toEqual(["platform"]);

    // Server-signed entitlement claim grants all_domains
    const entitlementCtx = resolveAuthorizedWorkbenchContext({
      principalId: "usr_entitled",
      membershipRoleId: "member",
      entitlements: ["domain:all"],
    });
    expect(entitlementCtx.domainAccessMode).toBe("all_domains");
  });

  it("SEC-05: enforces explicit tenant isolation and throws on cross-tenant attempts (Rule R20)", () => {
    const ctx = resolveAuthorizedWorkbenchContext({
      principalId: "usr_isolated",
      role: "Account Success Lead",
      tenantId: "tenant_customer_zero",
      workspaceId: "ws_cz_456",
    });

    expect(ctx.tenantId).toBe("tenant_customer_zero");
    expect(ctx.workspaceId).toBe("ws_cz_456");
    expect(ctx.permissionsRef).toBe("perm:usr_isolated:account_success");

    // Same-tenant access succeeds without throwing
    expect(() => validateTenantAccess(ctx, "tenant_customer_zero")).not.toThrow();

    // Cross-tenant attempt strictly throws TenantAccessDeniedError
    expect(() => validateTenantAccess(ctx, "tenant_malicious_attacker")).toThrow(
      TenantAccessDeniedError
    );
    expect(() => validateTenantAccess(ctx, "tenant_malicious_attacker")).toThrow(
      /Rule R20: Strict Tenant Isolation/
    );
  });
});
