import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { encodeOnboardingState } from "@/lib/onboarding/server-state";

process.env.GOVERN_SERVICE_SECRET = "svc-secret-test";
process.env.GOVERN_URL = "https://govern.test";
process.env.HERMES_URL = "https://hermes.test";

const { gatewayFetch, TestGatewayError } = vi.hoisted(() => ({
  gatewayFetch: vi.fn(),
  TestGatewayError: class TestGatewayError extends Error {
    constructor(
      message: string,
      public status: number,
      public path: string
    ) {
      super(message);
    }
  },
}));

vi.mock("@/lib/gateway/proxy", () => ({
  gatewayFetch,
  GatewayError: TestGatewayError,
}));

import { POST } from "./route";

async function onboardingCookie(role = "Manager") {
  const value = await encodeOnboardingState({
    tenantId: "tenant-1",
    steps: {},
    profile: { name: "Test", email: "test@example.com", role, department: "sales" },
    completed: true,
  });
  return `iw_onboarding=${value}`;
}

describe("Twin BFF authority and execution", () => {
  beforeEach(() => {
    gatewayFetch.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("does not execute a browser-supplied proposal without governed bindings and receipts", async () => {
    const response = await POST(
      new Request("https://sales.spineworkspace.com/api/twin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "execute", proposal: { id: "proposal-1" } }),
      })
    );

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      error: "governed_twin_execution_unavailable",
      state: "unavailable",
    });
    expect(gatewayFetch).not.toHaveBeenCalled();
  });

  it("fails closed when One Access omits a projection dimension", async () => {
    gatewayFetch.mockResolvedValueOnce({
      tenant: { id: "tenant-1" },
      user: { id: "user-1", role: "sales-rep" },
    });
    const response = await POST(
      new Request("https://sales.spineworkspace.com/api/twin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "analyze", prompt: "Review pipeline" }),
      })
    );

    expect(response.status).toBe(502);
    expect(gatewayFetch).toHaveBeenCalledTimes(1);
  });

  it("uses only the trusted Gateway profile for an analysis request", async () => {
    gatewayFetch
      .mockResolvedValueOnce({
        tenant: { id: "tenant-1" },
        user: { id: "user-1", department: "sales", role: "sales-rep" },
      })
      .mockResolvedValueOnce({ response: "Grounded analysis" });

    const response = await POST(
      new Request("https://sales.spineworkspace.com/api/twin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "analyze",
          prompt: "Review pipeline",
          account_id: "acct-1",
          context: { tenantId: "attacker", userId: "attacker", department: "admin" },
        }),
      })
    );

    expect(response.status).toBe(200);
    expect(gatewayFetch).toHaveBeenNthCalledWith(2, "/api/v1/cognitive/twin/ask", {
      method: "POST",
      body: {
        query: "Review pipeline",
        account_id: "acct-1",
        context: {
          tenantId: "tenant-1",
          userId: "user-1",
          department: "sales",
          role: "sales-rep",
          spine_anchor: {
            tenant_id: "tenant-1",
            account_id: "acct-1",
            entity_id: undefined,
            entity_type: undefined,
            kpi_id: undefined,
            objective_id: undefined,
            process_id: undefined,
            signal_id: undefined,
            work_id: undefined,
          },
        },
      },
    });
  });

  it("approves a Twin proposal through the governed capability chain", async () => {
    gatewayFetch.mockResolvedValueOnce({
      tenant: { id: "tenant-1" },
      user: { id: "user-1", department: "sales", role: "Manager" },
    });

    const plan = {
      id: "xpl_twin",
      tenantId: "tenant-1",
      workspaceId: "tenant-1",
      actorId: "user-1",
      capabilityId: "slack.message.send",
      toolCapabilityId: "slack.message.send@1",
      connectionId: "con_slack",
      idempotencyKey: "idem_twin",
      normalizedInput: { channel: "C123", text: "Hello" },
    };

    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url.includes("/api/capability/prepare")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              execution_plan: plan,
              governance_decision: { id: "gdc_twin", decision: "approval_required" },
            }),
            { status: 201 }
          )
        );
      }
      if (url.includes("/api/capability/approve")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              ok: true,
              approval_token: "apt_twin",
              execution_plan_id: plan.id,
              governance_decision_id: "gdc_twin",
            }),
            { status: 200 }
          )
        );
      }
      if (url.includes("/api/capability/execute")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              state: "healthy",
              execution_id: "exe_twin",
              complete: true,
              reconciliation: { state: "reconciled" },
            }),
            { status: 200 }
          )
        );
      }
      if (url.includes("/v1/authority/plans/")) {
        return Promise.resolve(new Response(JSON.stringify({ execution_plan: plan }), { status: 200 }));
      }
      if (url.includes("/v1/authority/decisions/")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({ governance_decision: { id: "gdc_twin", decision: "approval_required" } }),
            { status: 200 }
          )
        );
      }
      if (url.includes("/v1/approvals")) {
        return Promise.resolve(
          new Response(JSON.stringify({ success: true, approval_token: "apt_twin" }), { status: 201 })
        );
      }
      if (url.includes("/execute")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              state: "healthy",
              execution_id: "exe_twin",
              complete: true,
              reconciliation: { state: "reconciled" },
            }),
            { status: 200 }
          )
        );
      }
      return Promise.resolve(new Response(JSON.stringify({ error: "unexpected" }), { status: 500 }));
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(
      new Request("https://sales.spineworkspace.com/api/twin", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie(),
        },
        body: JSON.stringify({
          action: "approve",
          proposal: {
            proposal_id: "prop_twin",
            governance_prepare: {
              capability_id: "slack.message.send",
              input: { channel: "C123", text: "Hello" },
              expected_effects: [{ description: "Message sent", targetId: "C123" }],
              work_id: "wrk_twin",
            },
          },
        }),
      })
    );

    expect(response.status).toBe(200);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.success).toBe(true);
    expect(json.action).toBe("approve");

    const localPrepare = fetchMock.mock.calls.find((c) =>
      String(c[0]).includes("/api/capability/prepare")
    );
    expect(localPrepare).toBeDefined();
    const prepareBody = JSON.parse((localPrepare![1] as RequestInit).body as string) as Record<string, unknown>;
    expect(prepareBody.capability_id).toBe("slack.message.send");
    expect(prepareBody.work_id).toBe("wrk_twin");

    const localApprove = fetchMock.mock.calls.find((c) =>
      String(c[0]).includes("/api/capability/approve")
    );
    expect(localApprove).toBeDefined();

    const localExecute = fetchMock.mock.calls.find((c) =>
      String(c[0]).includes("/api/capability/execute")
    );
    expect(localExecute).toBeDefined();
    const executeBody = JSON.parse((localExecute![1] as RequestInit).body as string) as Record<string, unknown>;
    expect(executeBody.approval_token).toBe("apt_twin");
  });

  it("fails closed when a Twin proposal has no executable capability intent", async () => {
    gatewayFetch.mockResolvedValueOnce({
      tenant: { id: "tenant-1" },
      user: { id: "user-1", department: "sales", role: "Manager" },
    });

    const response = await POST(
      new Request("https://sales.spineworkspace.com/api/twin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "approve", proposal: { id: "prop_1" } }),
      })
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: "twin_proposal_not_executable",
    });
  });
});
