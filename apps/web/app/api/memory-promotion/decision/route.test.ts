import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { encodeOnboardingState } from "@/lib/onboarding/server-state";

process.env.PIPELINE_SERVICE_SECRET = "pipeline-secret-test";
process.env.PIPELINE_URL = "https://pipeline.test";

vi.mock("@clerk/nextjs/server", () => ({
  auth: async () => ({ userId: "user_reviewer_1" }),
}));

import { POST } from "./route";

async function onboardingCookie(tenantId = "tenant_test", role = "Manager") {
  const value = await encodeOnboardingState({
    tenantId,
    steps: {},
    profile: { name: "Test", email: "test@example.com", role, department: "sales" },
    completed: true,
  });
  return `iw_onboarding=${value}`;
}

describe("Memory promotion decision BFF", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = "pk_test_clerk";
  });

  afterEach(() => {
    delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("returns 401 when no identity boundary is present", async () => {
    delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/memory-promotion/decision", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ memory_id: "mem_1", decision: "approve" }),
      })
    );

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      error: "Authentication required to review promotions",
    });
  });

  it("injects the server-side reviewer and tenant, ignoring client-asserted tenant", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: true }), { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/memory-promotion/decision", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie("tenant_test"),
          "x-tenant-id": "tenant-evil-browser-asserted",
        },
        body: JSON.stringify({ memory_id: "mem_1", decision: "approve", reason: "LGTM" }),
      })
    );

    expect(response.status).toBe(200);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://pipeline.test/v1/memory/promotion/decision");
    const headers = init.headers as Record<string, string>;
    expect(headers["x-tenant-id"]).toBe("tenant_test");
    const body = JSON.parse(init.body as string) as Record<string, unknown>;
    expect(body.reviewer_id).toBe("user_reviewer_1");
    expect(body.memory_id).toBe("mem_1");
    expect(body.decision).toBe("approve");
    expect(body.reason).toBe("LGTM");
  });

  it("passes an upstream denial through to the browser", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: "reviewer_not_permitted" }), { status: 403 })
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/memory-promotion/decision", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie("tenant_test", "Member"),
        },
        body: JSON.stringify({ memory_id: "mem_1", decision: "approve" }),
      })
    );

    expect(response.status).toBe(403);
  });
});