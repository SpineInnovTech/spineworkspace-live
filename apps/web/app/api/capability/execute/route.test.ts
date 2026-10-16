import { describe, expect, it, vi, afterEach } from "vitest";

import { installActorGatewayDouble } from "@/lib/capability/test-actor-gateway";

import { encodeOnboardingState } from "@/lib/onboarding/server-state";

process.env.GOVERN_SERVICE_SECRET = "svc-secret-test";
process.env.GOVERN_URL = "https://govern.test";
process.env.HERMES_URL = "https://hermes.test";

import { POST } from "./route";
import { resetExecutedPlanDecisionsForTesting } from "@/lib/capability/authority-store";

async function onboardingCookie(role = "Manager") {
  const value = await encodeOnboardingState({
    tenantId: "tenant_test",
    steps: {},
    profile: { name: "Test", email: "test@example.com", role, department: "sales" },
    completed: true,
  });
  return `iw_session=test-session-${role}; iw_onboarding=${value}`;
}

function planResponse(): Record<string, unknown> {
  return {
    execution_plan: {
      id: "xpl_1",
      tenantId: "tenant_test",
      workspaceId: "tenant_test",
      actorId: "act_twin",
      capabilityId: "crm.account.update",
      toolCapabilityId: "salesforce.account.update@3",
      connectionId: "con_sfdc",
      idempotencyKey: "idem_1",
      normalizedInput: { accountId: "001", fields: { Status: "Active" } },
    },
  };
}

function decisionResponse(decision: string): Record<string, unknown> {
  return {
    governance_decision: {
      id: "gdc_1",
      decision,
    },
  };
}

describe("Capability Execute BFF", () => {
  afterEach(() => {
    resetExecutedPlanDecisionsForTesting();
    vi.restoreAllMocks();
  });

  it("returns 401 when no session is present", async () => {
    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/execute", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ execution_plan_id: "xpl_1", governance_decision_id: "gdc_1" }),
      })
    );

    expect(response.status).toBe(401);
  });

  it("executes an allowed decision without minting an approval token", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(planResponse()), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(decisionResponse("allowed")), { status: 200 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            state: "healthy",
            execution_id: "exe_1",
            complete: true,
            reconciliation: { state: "reconciled" },
          }),
          { status: 200 }
        )
      );
    installActorGatewayDouble(fetchMock);

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/execute", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie(),
        },
        body: JSON.stringify({ execution_plan_id: "xpl_1", governance_decision_id: "gdc_1" }),
      })
    );

    expect(response.status).toBe(200);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.state).toBe("healthy");
    expect(json.complete).toBe(true);

    expect(fetchMock).toHaveBeenCalledTimes(3);
    const hermesCall = fetchMock.mock.calls[2] as [string, RequestInit];
    expect(hermesCall[0]).toBe("https://hermes.test/execute");
    const hermesBody = JSON.parse(hermesCall[1].body as string) as Record<string, unknown>;
    expect(hermesBody.actor_id).toBe("act_twin");
    expect(hermesBody.approval_token).toBeUndefined();
    expect(hermesBody.capability_id).toBe("crm.account.update");
    expect(hermesBody.normalized_input).toEqual({ accountId: "001", fields: { Status: "Active" } });
  });

  it("mints an approval token for approval_required decisions before executing", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(planResponse()), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(decisionResponse("approval_required")), { status: 200 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            approval_token: "apt_123",
          }),
          { status: 201 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            state: "healthy",
            execution_id: "exe_1",
            complete: true,
            reconciliation: { state: "reconciled" },
          }),
          { status: 200 }
        )
      );
    installActorGatewayDouble(fetchMock);

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/execute", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie(),
        },
        body: JSON.stringify({
          execution_plan_id: "xpl_1",
          governance_decision_id: "gdc_1",
          review_notes: "Approved by manager",
        }),
      })
    );

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(4);

    const approvalCall = fetchMock.mock.calls[2] as [string, RequestInit];
    expect(approvalCall[0]).toBe("https://govern.test/v1/approvals");
    const approvalBody = JSON.parse(approvalCall[1].body as string) as Record<string, unknown>;
    expect(approvalBody.governance_decision_id).toBe("gdc_1");
    expect(approvalBody.execution_plan_id).toBe("xpl_1");
    expect(approvalBody.review_notes).toBe("Approved by manager");

    const hermesCall = fetchMock.mock.calls[3] as [string, RequestInit];
    const hermesBody = JSON.parse(hermesCall[1].body as string) as Record<string, unknown>;
    expect(hermesBody.approval_token).toBe("apt_123");
  });

  it("fails closed when the approver lacks approver authority", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(planResponse()), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(decisionResponse("approval_required")), { status: 200 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ error: "approver_not_authorized" }),
          { status: 403 }
        )
      );
    installActorGatewayDouble(fetchMock);

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/execute", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie("Member"),
        },
        body: JSON.stringify({ execution_plan_id: "xpl_1", governance_decision_id: "gdc_1" }),
      })
    );

    expect(response.status).toBe(403);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const hermesCalls = fetchMock.mock.calls.filter((c) => String(c[0]).includes("hermes.test"));
    expect(hermesCalls).toHaveLength(0);
  });

  it("fails closed for denied or blocked decisions", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(planResponse()), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(decisionResponse("denied")), { status: 200 }));
    installActorGatewayDouble(fetchMock);

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/execute", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie(),
        },
        body: JSON.stringify({ execution_plan_id: "xpl_1", governance_decision_id: "gdc_1" }),
      })
    );

    expect(response.status).toBe(403);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
