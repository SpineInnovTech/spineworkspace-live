/**
 * Empirical Challenge: Gateway Context Resolution & Token Claim Precedence
 *
 * Stress-tests services/mcp-gateway/src/gateway/request-context.ts:
 * 1. Token claim vs header extraction precedence (tenantId, orgId, accountId, clientId, workId)
 * 2. Spoofing resilience (header attempting to override token tenant or org)
 * 3. Access profile resolution (dev, customerzero, external) and external permission filtering
 * 4. Error boundaries (missing auth, malformed auth, expired token, invalid signature)
 * 5. Database-backed tokens (API key iw_ and service token st_)
 */

import { describe, it, expect } from "vitest";
import { resolveRequestContext, resolveAccessProfile } from "../services/mcp-gateway/src/gateway/request-context";

const TEST_SECRET = "super-secret-key-for-testing-only-123456";

function base64UrlEncode(str: string): string {
  return Buffer.from(str)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

async function createHS256Token(
  payload: Record<string, unknown>,
  secret: string = TEST_SECRET
): Promise<string> {
  const header = { alg: "HS256", typ: "JWT" };
  const headerB64 = base64UrlEncode(JSON.stringify(header));
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `${headerB64}.${payloadB64}`;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(signingInput)
  );
  const sigB64 = Buffer.from(signature)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return `${signingInput}.${sigB64}`;
}

describe("Empirical Challenge: Gateway Context Resolution & Token Claim Precedence", () => {
  const env = {
    AUTH_SECRET: TEST_SECRET,
  };

  describe("Token Claim vs Header Precedence (Security & Anti-Spoofing)", () => {
    it("strictly preserves token tenantId when client sends spoofed x-tenant-id header", async () => {
      const token = await createHS256Token({
        sub: "usr_legit_1",
        tenant_id: "tenant_authoritative_token",
        roles: ["admin"],
        permissions: ["read", "write"],
      });

      const request = new Request("https://mcp.spineworkspace.com/mcp", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "x-tenant-id": "tenant_malicious_spoof",
          "x-organization-id": "org_header_1",
        },
      });

      const context = await resolveRequestContext(request, env);

      // Precedence: Token claim MUST win over spoofed header
      expect(context.tenantId).toBe("tenant_authoritative_token");
      expect(context.userId).toBe("usr_legit_1");
    });

    it("strictly preserves token orgId when client sends spoofed x-organization-id header", async () => {
      const token = await createHS256Token({
        sub: "usr_legit_2",
        tenant_id: "tenant_valid",
        org_id: "org_authoritative_token",
        roles: ["member"],
        permissions: ["read"],
      });

      const request = new Request("https://mcp.spineworkspace.com/mcp", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "x-organization-id": "org_malicious_spoof",
        },
      });

      const context = await resolveRequestContext(request, env);

      // Precedence: Token claim org_id MUST win over spoofed header
      expect(context.orgId).toBe("org_authoritative_token");
    });

    it("falls back to x-tenant-id header when token lacks tenant_id, dct, org_id, selected_team_id, and aud", async () => {
      const token = await createHS256Token({
        sub: "usr_no_tenant",
        roles: ["member"],
        permissions: ["read"],
      });

      const request = new Request("https://mcp.spineworkspace.com/mcp", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "x-tenant-id": "tenant_from_header",
        },
      });

      const context = await resolveRequestContext(request, env);

      // Fallback: When token doesn't supply tenant, header is accepted
      expect(context.tenantId).toBe("tenant_from_header");
    });

    it("falls back to default 'spineworkspace' when neither token nor header provides tenantId", async () => {
      const token = await createHS256Token({
        sub: "usr_no_tenant",
        roles: ["member"],
      });

      const request = new Request("https://mcp.spineworkspace.com/mcp", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const context = await resolveRequestContext(request, env);
      expect(context.tenantId).toBe("spineworkspace");
    });

    it("falls back to x-organization-id header when token lacks org_id", async () => {
      const token = await createHS256Token({
        sub: "usr_no_org",
        tenant_id: "tenant_xyz",
      });

      const request = new Request("https://mcp.spineworkspace.com/mcp", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "x-organization-id": "org_from_header_fallback",
        },
      });

      const context = await resolveRequestContext(request, env);
      expect(context.orgId).toBe("org_from_header_fallback");
    });

    it("allows x-account-id header to target specific account over token defaultAccountId", async () => {
      const token = await createHS256Token({
        sub: "usr_multi_account",
        tenant_id: "tenant_enterprise",
        default_account_id: "acc_default_from_token",
      });

      const request = new Request("https://mcp.spineworkspace.com/mcp", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "x-account-id": "acc_targeted_by_request",
        },
      });

      const context = await resolveRequestContext(request, env);
      // Explicit target account in header overrides user default account
      expect(context.accountId).toBe("acc_targeted_by_request");
    });

    it("falls back to defaultAccountId when x-account-id header is absent", async () => {
      const token = await createHS256Token({
        sub: "usr_multi_account",
        tenant_id: "tenant_enterprise",
        default_account_id: "acc_default_from_token",
      });

      const request = new Request("https://mcp.spineworkspace.com/mcp", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const context = await resolveRequestContext(request, env);
      expect(context.accountId).toBe("acc_default_from_token");
    });

    it("extracts clientId and workId from request headers", async () => {
      const token = await createHS256Token({
        sub: "usr_worker",
        tenant_id: "tenant_dev",
      });

      const request = new Request("https://mcp.spineworkspace.com/mcp", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "x-client-id": "spinenetworkMCP-cursor-agent",
          "x-work-id": "work_item_7890",
        },
      });

      const context = await resolveRequestContext(request, env);
      expect(context.clientId).toBe("spinenetworkMCP-cursor-agent");
      expect(context.workId).toBe("work_item_7890");
    });

    it("applies TENANT_OVERRIDES map based on token sub claim", async () => {
      const token = await createHS256Token({
        sub: "usr_override_me",
        tenant_id: "tenant_original",
      });

      const overrideEnv = {
        ...env,
        TENANT_OVERRIDES: JSON.stringify({
          usr_override_me: "tenant_forced_override",
        }),
      };

      const request = new Request("https://mcp.spineworkspace.com/mcp", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "x-tenant-id": "tenant_header_ignored",
        },
      });

      const context = await resolveRequestContext(request, overrideEnv);
      expect(context.tenantId).toBe("tenant_forced_override");
    });
  });

  describe("Access Profile Resolution & External Profile Security Filtering", () => {
    it("resolves profile to dev when tenantId is dev or local or roles include platform_owner", () => {
      expect(resolveAccessProfile("dev")).toBe("dev");
      expect(resolveAccessProfile("local")).toBe("dev");
      expect(resolveAccessProfile("other", ["platform_owner"])).toBe("dev");
    });

    it("resolves profile to customerzero when tenantId is customer-zero or iw-customer-zero", () => {
      expect(resolveAccessProfile("customer-zero")).toBe("customerzero");
      expect(resolveAccessProfile("iw-customer-zero")).toBe("customerzero");
    });

    it("resolves profile to external for general tenants", () => {
      expect(resolveAccessProfile("acme-corp")).toBe("external");
    });

    it("honors explicit valid profileClaim in token", () => {
      expect(resolveAccessProfile("dev", [], "customerzero")).toBe("customerzero");
      expect(resolveAccessProfile("acme-corp", [], "dev")).toBe("dev");
      expect(resolveAccessProfile("acme-corp", [], "external")).toBe("external");
    });

    it("filters out mutation and admin permissions for external profile", async () => {
      const token = await createHS256Token({
        sub: "usr_external_1",
        tenant_id: "tenant_external_corp",
        roles: ["operator"],
        permissions: ["read", "write", "admin", "debug", "approve", "*", "custom_read"],
      });

      const request = new Request("https://mcp.spineworkspace.com/mcp", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const context = await resolveRequestContext(request, env);
      expect(context.profile).toBe("external");
      // External profile must strip "write", "admin", "debug", "approve", "*"
      expect(context.permissions).toEqual(["read", "custom_read"]);
      expect(context.permissions).not.toContain("write");
      expect(context.permissions).not.toContain("admin");
      expect(context.permissions).not.toContain("debug");
      expect(context.permissions).not.toContain("approve");
      expect(context.permissions).not.toContain("*");
    });
  });

  describe("Error Boundaries & Adversarial Inputs", () => {
    it("fails closed when Authorization header is missing", async () => {
      const request = new Request("https://mcp.spineworkspace.com/mcp", {
        method: "POST",
        headers: {
          "x-tenant-id": "tenant_1",
        },
      });

      await expect(resolveRequestContext(request, env)).rejects.toThrow(
        "Missing Authorization header"
      );
    });

    it("fails closed when Authorization header format is not Bearer", async () => {
      const request = new Request("https://mcp.spineworkspace.com/mcp", {
        method: "POST",
        headers: {
          Authorization: "Basic dXNlcjpwYXNz",
        },
      });

      await expect(resolveRequestContext(request, env)).rejects.toThrow(
        "Invalid Authorization format"
      );
    });

    it("fails closed on expired JWT token", async () => {
      const token = await createHS256Token({
        sub: "usr_expired",
        tenant_id: "tenant_1",
        exp: Math.floor(Date.now() / 1000) - 300, // expired 5 minutes ago
      });

      const request = new Request("https://mcp.spineworkspace.com/mcp", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      await expect(resolveRequestContext(request, env)).rejects.toThrow(
        "Invalid JWT token"
      );
    });

    it("fails closed on corrupted or tampered signature", async () => {
      const token = await createHS256Token({
        sub: "usr_tampered",
        tenant_id: "tenant_1",
      });

      // Tamper with the token signature
      const tamperedToken = token.slice(0, -6) + "xxxxxx";

      const request = new Request("https://mcp.spineworkspace.com/mcp", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tamperedToken}`,
        },
      });

      await expect(resolveRequestContext(request, env)).rejects.toThrow(
        "Invalid JWT token"
      );
    });

    it("fails closed on token signed with wrong secret", async () => {
      const token = await createHS256Token(
        { sub: "usr_attacker", tenant_id: "tenant_1" },
        "wrong-secret-key-attacker"
      );

      const request = new Request("https://mcp.spineworkspace.com/mcp", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      await expect(resolveRequestContext(request, env)).rejects.toThrow(
        "Invalid JWT token"
      );
    });

    it("fails closed on non-JWT token (iw_ or st_) when identity store EDGE_DB is not configured", async () => {
      const requestApiKey = new Request("https://mcp.spineworkspace.com/mcp", {
        headers: { Authorization: "Bearer iw_api_key_test_123" },
      });
      await expect(resolveRequestContext(requestApiKey, env)).rejects.toThrow(
        "Identity store not configured"
      );

      const requestServiceToken = new Request("https://mcp.spineworkspace.com/mcp", {
        headers: { Authorization: "Bearer st_service_token_test_123" },
      });
      await expect(resolveRequestContext(requestServiceToken, env)).rejects.toThrow(
        "Identity store not configured"
      );
    });
  });
});
