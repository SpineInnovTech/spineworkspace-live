import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installActorGatewayDouble } from "@/lib/capability/test-actor-gateway";

import { encodeOnboardingState } from "@/lib/onboarding/server-state";

process.env.PIPELINE_SERVICE_SECRET = "pipeline-secret-test";
process.env.PIPELINE_URL = "https://pipeline.test";

import { GET } from "./route";

async function onboardingCookie(tenantId = "tenant_test", role = "Manager") {
  const value = await encodeOnboardingState({
    tenantId,
    steps: {},
    profile: { name: "Test", email: "test@example.com", role, department: "sales" },
    completed: true,
  });
  return `iw_onboarding=${value}; iw_session=test-session-${role}`;
}

describe("Memory promotion pending BFF", () => {
  beforeEach(() => installActorGatewayDouble(vi.fn()));
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("returns 401 when no session is present", async () => {
    const response = await GET(
      new Request("https://app.spineworkspace.com/api/memory-promotion/pending")
    );

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      error: "Authentication required to review promotions",
    });
  });

  it("forwards the server-resolved tenant and ignores a client-asserted tenant header", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: [] }), { status: 200 })
    );
    installActorGatewayDouble(fetchMock);

    const response = await GET(
      new Request("https://app.spineworkspace.com/api/memory-promotion/pending", {
        headers: {
          cookie: await onboardingCookie("tenant_test"),
          "x-tenant-id": "tenant-evil-browser-asserted",
        },
      })
    );

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://pipeline.test/v1/memory/promotion/pending");
    const headers = init.headers as Record<string, string>;
    expect(headers["x-tenant-id"]).toBe("tenant_test");
    expect(headers["Authorization"]).toBe("Bearer pipeline-secret-test");
  });

  it("passes an upstream tenant/role denial through to the browser", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: "forbidden" }), { status: 403 })
    );
    installActorGatewayDouble(fetchMock);

    const response = await GET(
      new Request("https://app.spineworkspace.com/api/memory-promotion/pending", {
        headers: { cookie: await onboardingCookie("tenant_test", "Member") },
      })
    );

    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: "forbidden" });
  });

  it("returns 503 when the pipeline service secret is not configured", async () => {
    delete process.env.PIPELINE_SERVICE_SECRET;

    const response = await GET(
      new Request("https://app.spineworkspace.com/api/memory-promotion/pending", {
        headers: { cookie: await onboardingCookie() },
      })
    );

    expect(response.status).toBe(503);
    process.env.PIPELINE_SERVICE_SECRET = "pipeline-secret-test";
  });
});
