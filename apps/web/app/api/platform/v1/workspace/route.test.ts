import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as route from "./route";

const mockGatewayFetch = vi.fn();
const mockGetTenantId = vi.fn();

vi.mock("@/lib/gateway/proxy", async (original) => ({
  ...(await original<typeof import("@/lib/gateway/proxy")>()),
  gatewayFetch: (...args: any[]) => mockGatewayFetch(...args),
  getTenantId: () => mockGetTenantId(),
}));

describe("GET /api/platform/v1/workspace", () => {
  beforeEach(() => {
    mockGatewayFetch.mockReset();
    mockGetTenantId.mockReset();
    mockGetTenantId.mockResolvedValue("tenant-acme");
  });

  it("successfully fetches real endpoints and maps workspace home data", async () => {
    mockGatewayFetch.mockImplementation(async (path: string) => {
      if (path.includes("/api/v1/auth/me")) {
        return {
          user: { id: "u-123", email: "alice@acme.com", name: "Alice Acme" },
        };
      }
      if (path.includes("/api/v1/connectors/catalog")) {
        return [];
      }
      if (path.includes("/api/v1/spine/workbench")) {
        return {
          version: "workbench-projection.v1",
          overview: { entity_counts: { account: 5 }, updated_at: new Date().toISOString() },
          activities: [],
          signals: [],
        };
      }
      if (path.includes("/api/v1/spine/signals")) {
        return {
          data: [
            {
              signal_id: "sig-001",
              signal_type: "acct.renewal_timing",
              severity: "high",
              status: "active",
              domain: "customer_success",
            },
          ],
        };
      }
      if (path.includes("/api/v1/capabilities/status")) {
        return [];
      }
      return {};
    });

    const req = new NextRequest("https://app.test/api/platform/v1/workspace", {
      method: "GET",
      headers: {
        cookie: "__session=valid-token",
        "x-tenant-id": "tenant-acme",
      },
    });

    const res = await route.GET(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.workspace.name).toBe("Alice Acme");
    expect(body.spine.entityCounts).toMatchObject({ account: 5 });
    expect(body.signals.items.length).toBe(1);
    expect(body.signals.items[0]).toMatchObject({
      id: "sig-001",
      type: "acct.renewal_timing",
      severity: "error",
    });
  });
});
