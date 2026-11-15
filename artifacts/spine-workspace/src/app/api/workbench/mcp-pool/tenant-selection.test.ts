import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { encodeTenantSelection, TENANT_SELECTION_COOKIE } from "@/lib/auth/tenant-selection";
const gateway = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@/lib/server/gateway-transport", () => ({ resolveGatewayFetcher: async () => gateway.fetch }));
vi.mock("@spineworkspace/contracts", () => ({ SPINE_NETWORK_RATIFIED_TOOLS: [] }));
import { GET } from "./route";

describe("production MCP evidence uses the selected application membership", () => {
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production"); vi.stubEnv("PLAYWRIGHT", "true");
    vi.stubEnv("IW_ONBOARDING_SECRET", "fixture-signing-secret-not-live");
    gateway.fetch.mockReset(); gateway.fetch.mockResolvedValue(Response.json({ evidence: "fixture" }));
  });
  afterEach(() => vi.unstubAllEnvs());
  it("forwards the signed selection and ignores raw tenant, organization, and QA hints", async () => {
    const bearer = "Bearer header.payload.signature";
    const cookie = await encodeTenantSelection({ principalId: "person", tenantId: "tenant-b", bearer });
    const response = await GET(new NextRequest("https://app.example.test/api/workbench/mcp-pool", { headers: {
      authorization: bearer, cookie: `${TENANT_SELECTION_COOKIE}=${cookie}; iw_qa=true`,
      "x-tenant-id": "foreign-tenant", "x-organization-id": "foreign-org", "x-workbench-qa": "true",
    } }));
    expect(response.status).toBe(200);
    const headers = new Headers(gateway.fetch.mock.calls[0][1].headers);
    expect(headers.get("x-tenant-id")).toBe("tenant-b");
    expect(headers.get("x-organization-id")).toBeNull();
    expect(response.headers.get("cache-control")).toContain("no-store");
  });
  it.each(["", "tampered.value"])("does not fabricate a tenant without a valid choice (%s)", async (value) => {
    await GET(new NextRequest("https://app.example.test/api/workbench/mcp-pool", { headers: {
      authorization: "Bearer header.payload.signature", cookie: `${TENANT_SELECTION_COOKIE}=${value}`,
      "x-tenant-id": "foreign-tenant", "x-org-id": "foreign-org",
    } }));
    const headers = new Headers(gateway.fetch.mock.calls[0][1].headers);
    expect(headers.get("x-tenant-id")).toBeNull();
    expect(headers.get("x-organization-id")).toBeNull();
  });
});
