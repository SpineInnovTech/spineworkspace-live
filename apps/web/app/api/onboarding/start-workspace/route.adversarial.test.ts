import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as routes from "./route";

const upstream = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@/lib/server/gateway-transport", async (original) => ({
  ...await original<typeof import("@/lib/server/gateway-transport")>(),
  resolveGatewayFetcher: async () => upstream.fetch,
}));

const ownerIdentity = {
  user: { id: "principal-owner", role: "owner" },
  tenant_id: "dynamic-tenant",
  workspace_id: "workspace-dynamic-tenant",
  available_work_roles: [{ role: "founder" }, { role: "sales-rep" }, { role: "cs-manager" }],
  allowed_domains: ["founderops", "sales", "account-success", "personal"],
};

const memberIdentity = {
  user: { id: "principal-member", role: "member" },
  tenant_id: "dynamic-tenant",
  workspace_id: "workspace-dynamic-tenant",
  available_work_roles: [{ role: "sales-rep" }, { role: "personal" }],
  allowed_domains: ["sales", "personal"],
};

function createRequest(body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest("https://app.test/api/onboarding/start-workspace", {
    method: "POST",
    headers: {
      cookie: "DS=verified-session",
      "content-type": "application/json",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

describe("Empirical Challenger: API Route Adversarial & Privilege Escalation Hardening", () => {
  beforeEach(() => {
    upstream.fetch.mockReset();
    vi.stubEnv("IW_GATEWAY_URL", "https://gateway.test.spineworkspace.com");
  });
  afterEach(() => vi.unstubAllEnvs());

  /* --------------------------------------------------------------------------
   * 1. Privilege Escalation Defense: Member Cannot Modify Operating Profile
   * -------------------------------------------------------------------------- */
  it("prevents non-owner member from modifying operatingProfile (privilege escalation defense)", async () => {
    // Verified non-owner cannot write organization preferences.
    upstream.fetch
      .mockResolvedValueOnce(Response.json(memberIdentity))
      .mockResolvedValueOnce(Response.json({ success: true, work_profile: { role: "sales-rep", projectionId: "sales" } }))
      // 2. Auth me readback verifies member identity
      .mockResolvedValueOnce(Response.json({
        ...memberIdentity,
        work_profile: { role: "sales-rep", projectionId: "sales" },
      }));

    // Member attempts to inject operatingProfile in payload
    const response = await routes.POST(createRequest({
      role: "sales-rep",
      entryDomain: "sales",
      operatingProfile: { offeringCategory: "services" },
    }));

    expect(response.status).toBe(200);

    // Verify /api/v1/spine/organization/profile was NEVER called because caller is not owner/admin
    const callsToProfile = upstream.fetch.mock.calls.filter((c) =>
      typeof c[0] === "string" && c[0].includes("/api/v1/spine/organization/profile")
    );
    expect(callsToProfile.length).toBe(0);
  });

  /* --------------------------------------------------------------------------
   * 2. Owner Privilege: Owner Can Modify Operating Profile
   * -------------------------------------------------------------------------- */
  it("allows verified owner/admin to configure organization operatingProfile", async () => {
    upstream.fetch
      .mockResolvedValueOnce(Response.json(ownerIdentity))
      .mockResolvedValueOnce(Response.json({ success: true }))
      .mockResolvedValueOnce(Response.json({ profile: { primary_category: "services" } }))
      // Personal profile commits only after organization preference readback.
      .mockResolvedValueOnce(Response.json({ success: true, work_profile: { role: "founder", projectionId: "founderops" } }))
      // 2. Auth me readback verifies owner identity
      .mockResolvedValueOnce(Response.json({
        ...ownerIdentity,
        work_profile: { role: "founder", projectionId: "founderops" },
      }));

    const response = await routes.POST(createRequest({
      role: "founder",
      entryDomain: "founderops",
      operatingProfile: { offeringCategory: "services" },
    }));

    expect(response.status).toBe(200);

    // Verify /api/v1/spine/organization/profile WAS called
    const callsToProfile = upstream.fetch.mock.calls.filter((c) =>
      typeof c[0] === "string" && c[0].includes("/api/v1/spine/organization/profile")
    );
    expect(callsToProfile.length).toBe(2);
    const sentProfilePayload = JSON.parse(callsToProfile[0][1].body);
    expect(sentProfilePayload.primary_category).toBe("services");
    expect(upstream.fetch.mock.calls.map((c) => new URL(c[0]).pathname)).toEqual([
      "/api/v1/auth/me", "/api/v1/spine/organization/profile", "/api/v1/spine/organization/profile",
      "/api/v1/auth/update", "/api/v1/auth/me", "/api/v1/workspace/initial-data",
    ]);
  });

  it.each(["write-failed", "read-failed", "read-mismatch"])("does not acknowledge an unverified organization profile: %s", async (failure) => {
    upstream.fetch
      .mockResolvedValueOnce(Response.json(ownerIdentity))
      .mockResolvedValueOnce(Response.json({}, { status: failure === "write-failed" ? 503 : 200 }));
    if (failure !== "write-failed") {
      upstream.fetch.mockResolvedValueOnce(Response.json(
        { profile: { primary_category: "product" } },
        { status: failure === "read-failed" ? 503 : 200 },
      ));
    }

    const response = await routes.POST(createRequest({
      role: "founder",
      entryDomain: "founderops",
      operatingProfile: { offeringCategory: "services" },
    }));

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      error: "organization_profile_not_saved",
      workProfile: null,
    });
    expect(response.cookies.get("iw_onboarding")).toBeUndefined();
    expect(upstream.fetch).toHaveBeenCalledTimes(failure === "write-failed" ? 2 : 3);
    expect(upstream.fetch.mock.calls.some((c) => c[0].includes("/auth/update"))).toBe(false);
  });

  /* --------------------------------------------------------------------------
   * 3. Adversarial Payload Injection & Schema Whitelist Rejection
   * -------------------------------------------------------------------------- */
  it("rejects unauthorized extra fields (e.g. role_override, is_admin, tenantId) with 400 work_role_fields_invalid", async () => {
    const maliciousPayloads = [
      { role: "sales-rep", is_admin: true },
      { role: "sales-rep", role_override: "owner" },
      { role: "sales-rep", tenantId: "evil-tenant-id" },
      { role: "sales-rep", permissions: ["all"] },
      { role: "sales-rep", bypass: true },
    ];

    for (const payload of maliciousPayloads) {
      const response = await routes.POST(createRequest(payload));
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data).toMatchObject({ error: "work_role_fields_invalid" });
      expect(upstream.fetch).not.toHaveBeenCalled();
    }
  });

  it("rejects malicious, SQL injection, and invalid entryDomain inputs with 400 entry_domain_invalid", async () => {
    const maliciousDomains = [
      "'; DROP TABLE tenants; --",
      "../../../etc/passwd",
      "<script>alert(1)</script>",
      "evil.com",
      "https://phishing.site",
      "unknown-unregistered-domain",
      "   ",
      "",
      12345,
      false,
      [],
      {},
    ];

    for (const domain of maliciousDomains) {
      const response = await routes.POST(createRequest({
        role: "sales-rep",
        entryDomain: domain,
      }));
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data).toMatchObject({ error: "entry_domain_invalid" });
      expect(upstream.fetch).not.toHaveBeenCalled();
    }
  });

  it("rejects invalid role not in WORK_ROLE_OPTIONS with 400 work_role_invalid", async () => {
    const maliciousRoles = ["superuser", "root", "admin", "god_mode", ""];
    for (const role of maliciousRoles) {
      const response = await routes.POST(createRequest({ role, entryDomain: "sales" }));
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data).toMatchObject({ error: "work_role_invalid" });
    }
  });

  /* --------------------------------------------------------------------------
   * 4. All 13 Canonical Domains Direct Redirection via API
   * -------------------------------------------------------------------------- */
  const ALL_13_CANONICAL = [
    { slug: "account-success", role: "cs-manager", domain: "account-success" },
    { slug: "technical-account-success", role: "tam", domain: "technical-account-success" },
    { slug: "sales", role: "sales-rep", domain: "sales" },
    { slug: "revops", role: "revops", domain: "revops" },
    { slug: "marketing", role: "marketing", domain: "marketing" },
    { slug: "content", role: "content", domain: "content" },
    { slug: "service", role: "service", domain: "service" },
    { slug: "support", role: "support", domain: "support" },
    { slug: "productengineering", role: "engineering", domain: "productengineering" },
    { slug: "finance", role: "finance", domain: "finance" },
    { slug: "humanresources", role: "hr", domain: "humanresources" },
    { slug: "legal", role: "legal", domain: "legal" },
    { slug: "founderops", role: "founder", domain: "founderops" },
  ];

  ALL_13_CANONICAL.forEach(({ slug, role, domain }) => {
    it(`[${slug}] returns direct redirect next: "/workspace/work/${slug}/dashboard"`, async () => {
      upstream.fetch
        .mockResolvedValueOnce(Response.json({ success: true, work_profile: { role, projectionId: domain } }))
        .mockResolvedValueOnce(Response.json({
          user: { id: "user-1", role: "member" },
          tenant_id: "tenant-1",
          workspace_id: "workspace-1",
          work_profile: { role, projectionId: domain },
          allowed_domains: [
            "account-success",
            "technical-account-success",
            "sales",
            "revops",
            "marketing",
            "content",
            "service",
            "support",
            "productengineering",
            "finance",
            "humanresources",
            "legal",
            "founderops",
            "operations",
            "personal",
          ],
        }));

      const response = await routes.POST(createRequest({
        role,
        entryDomain: slug,
      }));

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.next).toBe(`/workspace/work/${slug}/dashboard`);
    });
  });

  it("normalizes entry_domain and domain fields identically to entryDomain", async () => {
    // Test entry_domain
    upstream.fetch
      .mockResolvedValueOnce(Response.json({ success: true, work_profile: { role: "sales-rep", projectionId: "sales" } }))
      .mockResolvedValueOnce(Response.json({
        user: { id: "user-1", role: "member" },
        tenant_id: "tenant-1",
        workspace_id: "workspace-1",
        work_profile: { role: "sales-rep", projectionId: "sales" },
        allowed_domains: ["sales", "personal"],
      }));

    const res1 = await routes.POST(createRequest({ role: "sales-rep", entry_domain: "sales" }));
    expect(res1.status).toBe(200);
    expect((await res1.json()).next).toBe("/workspace/work/sales/dashboard");

    // Test domain
    upstream.fetch
      .mockResolvedValueOnce(Response.json({ success: true, work_profile: { role: "sales-rep", projectionId: "sales" } }))
      .mockResolvedValueOnce(Response.json({
        user: { id: "user-1", role: "member" },
        tenant_id: "tenant-1",
        workspace_id: "workspace-1",
        work_profile: { role: "sales-rep", projectionId: "sales" },
        allowed_domains: ["sales", "personal"],
      }));

    const res2 = await routes.POST(createRequest({ role: "sales-rep", domain: "sales" }));
    expect(res2.status).toBe(200);
    expect((await res2.json()).next).toBe("/workspace/work/sales/dashboard");
  });

  /* --------------------------------------------------------------------------
   * 5. Required Domain Aliases Resolution & Empirical Defect Proofs
   * -------------------------------------------------------------------------- */
  describe("5. Required Domain Aliases Resolution", () => {
    const verifiedAliases = [
      { alias: "cs", expectedTarget: "account-success", role: "cs-manager", domain: "account-success" },
      { alias: "ops", expectedTarget: "ops", role: "ops", domain: "ops" },
      { alias: "businessops", expectedTarget: "operations", role: "operations", domain: "operations" },
      { alias: "engineering", expectedTarget: "productengineering", role: "engineering", domain: "productengineering" },
      { alias: "hr", expectedTarget: "humanresources", role: "hr", domain: "humanresources" },
    ];

    for (const { alias, expectedTarget, role, domain } of verifiedAliases) {
      it(`resolves alias "${alias}" to canonical destination /workspace/work/${expectedTarget}/dashboard`, async () => {
        upstream.fetch
          .mockResolvedValueOnce(Response.json({ success: true, work_profile: { role, projectionId: domain } }))
          .mockResolvedValueOnce(Response.json({
            user: { id: "user-1", role: "member" },
            tenant_id: "tenant-1",
          workspace_id: "workspace-1",
            work_profile: { role, projectionId: domain },
            allowed_domains: [domain, expectedTarget, "sales", "personal"],
          }));

        const response = await routes.POST(createRequest({
          role,
          entryDomain: alias,
        }));

        expect(response.status).toBe(200);
        const body = await response.json();
        expect(body.next).toBe(`/workspace/work/${expectedTarget}/dashboard`);
      });
    }

    it("resolves alias 'tam' to canonical '/workspace/work/technical-account-success/dashboard'", async () => {
      upstream.fetch
        .mockResolvedValueOnce(Response.json({ success: true, work_profile: { role: "tam", projectionId: "technical-account-success" } }))
        .mockResolvedValueOnce(Response.json({
          user: { id: "user-1", role: "member" },
          tenant_id: "tenant-1",
          workspace_id: "workspace-1",
          work_profile: { role: "tam", projectionId: "technical-account-success" },
          allowed_domains: ["technical-account-success", "account-success", "personal"],
        }));

      const response = await routes.POST(createRequest({
        role: "tam",
        entryDomain: "tam",
      }));

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body.next).toBe("/workspace/work/technical-account-success/dashboard");
    });

    it("resolves alias 'contracts' to canonical '/workspace/work/legal/dashboard'", async () => {
      upstream.fetch
        .mockResolvedValueOnce(Response.json({ success: true, work_profile: { role: "legal", projectionId: "legal" } }))
        .mockResolvedValueOnce(Response.json({
          user: { id: "user-1", role: "member" },
          tenant_id: "tenant-1",
          workspace_id: "workspace-1",
          work_profile: { role: "legal", projectionId: "legal" },
          allowed_domains: ["legal", "personal"],
        }));

      const response = await routes.POST(createRequest({
        role: "legal",
        entryDomain: "contracts",
      }));

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body.next).toBe("/workspace/work/legal/dashboard");
    });
  });
});
