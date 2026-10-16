import { describe, expect, it, vi, afterEach } from "vitest";

import { installActorGatewayDouble } from "@/lib/capability/test-actor-gateway";
import { encodeOnboardingState } from "@/lib/onboarding/server-state";

process.env.GOVERN_SERVICE_SECRET = "svc-secret-test";
process.env.GOVERN_URL = "https://govern.test";

import { POST } from "./route";

async function onboardingCookie(role = "Owner") {
  const value = await encodeOnboardingState({
    tenantId: "tenant_test",
    steps: {},
    profile: { name: "Test Human Approver", email: "approver@example.com", role, department: "exec" },
    completed: true,
  });
  return `iw_session=test-session-${role}; iw_onboarding=${value}`;
}

describe("Capability Approve BFF", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns 401 when no session is present", async () => {
    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/approve", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ execution_plan_id: "xpl_1", governance_decision_id: "gdc_1" }),
      })
    );

    expect(response.status).toBe(401);
  });

  it("returns 400 when missing required body fields", async () => {
    installActorGatewayDouble(vi.fn());
    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/approve", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie("Owner"),
        },
        body: JSON.stringify({}),
      })
    );

    expect(response.status).toBe(400);
  });

  it("fails closed (403) when actor lacks approver role", async () => {
    installActorGatewayDouble(vi.fn());
    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/approve", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie("Member"),
        },
        body: JSON.stringify({ execution_plan_id: "xpl_1", governance_decision_id: "gdc_1" }),
      })
    );

    expect(response.status).toBe(403);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.error).toBe("approver_not_authorized");
  });

  it("delegates to Govern /v1/approvals when service secret configured and returns token", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: true,
          approval_token: "apt_cryptographic_single_use_token_123",
          expires_at: new Date(Date.now() + 300000).toISOString(),
          approved_by: "approver@example.com",
        }),
        { status: 201 }
      )
    );
    installActorGatewayDouble(fetchMock);

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/approve", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie("Owner"),
        },
        body: JSON.stringify({
          execution_plan_id: "xpl_1",
          governance_decision_id: "gdc_1",
          review_notes: "Approved by Founder",
          ttl_seconds: 300,
        }),
      })
    );

    expect(response.status).toBe(200);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.ok).toBe(true);
    expect(json.approval_token).toBe("apt_cryptographic_single_use_token_123");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const call = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(call[0]).toBe("https://govern.test/v1/approvals");
  });

  it("fails closed when Govern rejects approval with 403", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({ error: "approver_not_authorized", message: "Role unauthorized" }),
        { status: 403 }
      )
    );
    installActorGatewayDouble(fetchMock);

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/approve", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie("Admin"),
        },
        body: JSON.stringify({ execution_plan_id: "xpl_1", governance_decision_id: "gdc_1" }),
      })
    );

    expect(response.status).toBe(403);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.error).toBe("approver_not_authorized");
  });
});
