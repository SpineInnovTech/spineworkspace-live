import { describe, expect, it, vi, afterEach } from "vitest";

import { installActorGatewayDouble } from "@/lib/capability/test-actor-gateway";

import { encodeOnboardingState } from "@/lib/onboarding/server-state";

process.env.GOVERN_SERVICE_SECRET = "svc-secret-test";
process.env.GOVERN_URL = "https://govern.test";
process.env.HERMES_URL = "https://hermes.test";

import { POST } from "./route";
import {
  resetExecutedPlanDecisionsForTesting,
  resetExecutionAttemptsForTesting,
  setForceNeonFailureForTesting,
} from "@/lib/capability/authority-store";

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
    resetExecutionAttemptsForTesting();
    setForceNeonFailureForTesting(false);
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

  it("rejects with 403 approval_token_required when decision requires approval and no approval_token is provided", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(planResponse()), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(decisionResponse("approval_required")), { status: 200 }));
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
        }),
      })
    );

    expect(response.status).toBe(403);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.error).toBe("approval_token_required");
    // Hermes must NEVER be called when approval_token is missing!
    const hermesCalls = fetchMock.mock.calls.filter((c) => String(c[0]).includes("hermes.test"));
    expect(hermesCalls).toHaveLength(0);
  });

  it("executes an approval_required decision when a valid approval_token is supplied in request body", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(planResponse()), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(decisionResponse("approval_required")), { status: 200 }))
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
          approval_token: "apt_123",
          review_notes: "Approved by manager via POST /api/capability/approve",
        }),
      })
    );

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(3);

    const hermesCall = fetchMock.mock.calls[2] as [string, RequestInit];
    expect(hermesCall[0]).toBe("https://hermes.test/execute");
    const hermesBody = JSON.parse(hermesCall[1].body as string) as Record<string, unknown>;
    expect(hermesBody.approval_token).toBe("apt_123");
    expect(hermesBody.governance_decision_id).toBe("gdc_1");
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

  it("handles reconciliation persistence failure, retains state, and succeeds on retry without re-dispatching provider", async () => {
    const { setForceNeonFailureForTesting, resetExecutionAttemptsForTesting } = await import(
      "@/lib/capability/authority-store"
    );
    resetExecutionAttemptsForTesting();

    let hermesExecutionCount = 0;
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      const urlStr = String(url);
      if (urlStr.includes("authority/plans")) {
        return Promise.resolve(new Response(JSON.stringify(planResponse()), { status: 200 }));
      }
      if (urlStr.includes("authority/decisions")) {
        return Promise.resolve(new Response(JSON.stringify(decisionResponse("allowed")), { status: 200 }));
      }
      if (urlStr.includes("hermes.test/execute")) {
        hermesExecutionCount++;
        return Promise.resolve(
          new Response(
            JSON.stringify({
              state: "healthy",
              execution_id: "exe_reconcile_test",
              complete: true,
              reconciliation: { state: "reconciled" },
            }),
            { status: 200 }
          )
        );
      }
      return Promise.resolve(new Response("Not found", { status: 404 }));
    });
    installActorGatewayDouble(fetchMock);

    // Step 1: Force Neon write failure after provider completes
    setForceNeonFailureForTesting(true);

    const failResponse = await POST(
      new Request("https://app.spineworkspace.com/api/capability/execute", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie("Manager"),
        },
        body: JSON.stringify({ execution_plan_id: "xpl_1", governance_decision_id: "gdc_1" }),
      })
    );

    expect(failResponse.status).toBe(500);
    const failJson = (await failResponse.json()) as Record<string, unknown>;
    expect(failJson.error).toBe("reconciliation_persistence_failed");
    expect(failJson.state).toBe("reconciliation_pending");
    expect(failJson.retryable).toBe(true);
    expect(hermesExecutionCount).toBe(1);

    // Step 2: Unblock Neon persistence and retry the exact same execution request
    setForceNeonFailureForTesting(false);

    const retryResponse = await POST(
      new Request("https://app.spineworkspace.com/api/capability/execute", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie("Manager"),
        },
        body: JSON.stringify({ execution_plan_id: "xpl_1", governance_decision_id: "gdc_1" }),
      })
    );

    expect(retryResponse.status).toBe(200);
    const retryJson = (await retryResponse.json()) as Record<string, unknown>;
    expect(retryJson.ok).toBe(true);
    expect(retryJson.reconciliation_state).toBe("reconciled");
    // CRITICAL INVARIANT: Provider mutation must NOT have executed a second time!
    expect(hermesExecutionCount).toBe(1);

    // Step 3: Replay rejection on already reconciled plan
    const replayResponse = await POST(
      new Request("https://app.spineworkspace.com/api/capability/execute", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie("Manager"),
        },
        body: JSON.stringify({ execution_plan_id: "xpl_1", governance_decision_id: "gdc_1" }),
      })
    );

    expect(replayResponse.status).toBe(409);
    const replayJson = (await replayResponse.json()) as Record<string, unknown>;
    expect(replayJson.error).toBe("approval_token_replayed");
    expect(hermesExecutionCount).toBe(1);
  });

  it("FI-02: fails closed in every environment when Hermes fails, with no provider call", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(planResponse()), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(decisionResponse("allowed")), { status: 200 }))
      .mockResolvedValueOnce(new Response("Hermes unavailable", { status: 503 }));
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

    expect(response.status).toBe(502);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.error).toBe("hermes_execution_failed");
    // The web app never calls a provider itself (no own connections).
    const urls = fetchMock.mock.calls.map((c) => String(c[0]));
    expect(urls.some((u) => u.includes("api.github.com"))).toBe(false);
    expect(urls.filter((u) => u.includes("hermes.test/execute"))).toHaveLength(1);
  });

  it("keeps an unreadable Hermes response unverified without a fallback provider dispatch", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json(planResponse()))
      .mockResolvedValueOnce(Response.json(decisionResponse("allowed")))
      .mockResolvedValueOnce(new Response("{unreadable response", { status: 200 }));
    installActorGatewayDouble(fetchMock);
    const response = await POST(new Request("https://app.spineworkspace.com/api/capability/execute", {
      method: "POST",
      headers: { "content-type": "application/json", cookie: await onboardingCookie() },
      body: JSON.stringify({ execution_plan_id: "xpl_1", governance_decision_id: "gdc_1" }),
    }));
    expect(response.status).toBe(502);
    const body = await response.json();
    expect(body.error).toBe("hermes_execution_failed");
    expect(body.complete).not.toBe(true);
    expect(body.reconciled).not.toBe(true);
    expect(body.execution_receipt).toBeUndefined();
    const executionCalls = fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/execute"));
    expect(executionCalls).toHaveLength(1);
    expect(executionCalls[0][0]).toBe("https://hermes.test/execute");
    expect(JSON.parse(String(executionCalls[0][1].body)).idempotency_key).toBe("idem_1");
    expect(fetchMock.mock.calls).toHaveLength(3);
  });

  it("FI-02: returns 503 and executes nothing when HERMES_URL is not configured", async () => {
    const saved = process.env.HERMES_URL;
    delete process.env.HERMES_URL;
    try {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(new Response(JSON.stringify(planResponse()), { status: 200 }))
        .mockResolvedValueOnce(new Response(JSON.stringify(decisionResponse("allowed")), { status: 200 }));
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

      expect(response.status).toBe(503);
      expect(((await response.json()) as Record<string, unknown>).error).toBe("hermes_not_configured");
      expect(fetchMock.mock.calls.some((c) => String(c[0]).includes("/execute"))).toBe(false);
    } finally {
      process.env.HERMES_URL = saved;
    }
  });

  it("FI-02: an accepted but unreconciled Hermes execution is pending, not verified", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(planResponse()), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(decisionResponse("allowed")), { status: 200 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            state: "partial",
            execution_id: "exe_pending",
            complete: false,
            reconciliation: { state: "partially_reconciled" },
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
        body: JSON.stringify({ execution_plan_id: "xpl_pending", governance_decision_id: "gdc_pending" }),
      })
    );

    expect(response.status).toBe(202);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.complete).toBe(false);
    expect(json.reconciled).toBe(false);
    expect(json.reconciliation_state).toBe("pending");
    expect(json.receipt_token).toBeUndefined();
  });

  it("FI-02: requires explicit reconciliation evidence before reporting complete (healthy without reconciliation returns 202)", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(planResponse()), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(decisionResponse("allowed")), { status: 200 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            state: "healthy",
            execution_id: "exe_unverified",
            complete: true,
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
        body: JSON.stringify({ execution_plan_id: "xpl_unverified", governance_decision_id: "gdc_unverified" }),
      })
    );

    expect(response.status).toBe(202);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.state).toBe("pending_reconciliation");
    expect(json.complete).toBe(false);
    expect(json.reconciled).toBe(false);
    expect(json.reconciliation_state).toBe("pending");
  });

  it("FI-02: succeeds with HTTP 200 when readbackVerified === true is present", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(planResponse()), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(decisionResponse("allowed")), { status: 200 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            state: "healthy",
            execution_id: "exe_readback_verified",
            complete: true,
            readbackVerified: true,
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
        body: JSON.stringify({ execution_plan_id: "xpl_rb_verified", governance_decision_id: "gdc_rb_verified" }),
      })
    );

    expect(response.status).toBe(200);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.complete).toBe(true);
    expect(json.reconciled).toBe(true);
  });
});
