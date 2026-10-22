import { describe, expect, it, vi, afterEach } from "vitest";
import { installActorGatewayDouble } from "@/lib/capability/test-actor-gateway";
import { encodeOnboardingState } from "@/lib/onboarding/server-state";
import {
  saveExecutionPlan,
  saveGovernanceDecision,
} from "@/lib/capability/authority-store";
import { GET } from "./route";

async function onboardingCookie(role = "Owner") {
  const value = await encodeOnboardingState({
    tenantId: "tenant_test",
    steps: {},
    profile: { name: "Test Human Approver", email: "approver@example.com", role, department: "exec" },
    completed: true,
  });
  return `iw_session=test-session-${role}; iw_onboarding=${value}`;
}

describe("Capability Plan BFF Route", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns 401 when no session is present", async () => {
    const response = await GET(
      new Request("https://app.spineworkspace.com/api/capability/plan?id=xpl_123") as any
    );
    expect(response.status).toBe(401);
  });

  it("returns 400 when missing plan id parameter", async () => {
    installActorGatewayDouble(vi.fn());
    const response = await GET(
      new Request("https://app.spineworkspace.com/api/capability/plan", {
        headers: {
          cookie: await onboardingCookie("Owner"),
        },
      }) as any
    );
    expect(response.status).toBe(400);
  });

  it("returns 404 when plan is not found in store", async () => {
    installActorGatewayDouble(vi.fn());
    const response = await GET(
      new Request("https://app.spineworkspace.com/api/capability/plan?id=nonexistent_plan", {
        headers: {
          cookie: await onboardingCookie("Owner"),
        },
      }) as any
    );
    expect(response.status).toBe(404);
    const body = await response.json();
    expect(body.error).toBe("plan_not_found");
  });

  it("returns 200 with plan and decision when found", async () => {
    installActorGatewayDouble(vi.fn());
    const planId = "xpl_test_plan_456";
    const decisionId = "gdc_test_dec_456";

    await saveExecutionPlan({
      id: planId,
      tenantId: "tenant_test",
      workspaceId: "ws_default",
      actorId: "actor_mcp",
      capabilityId: "communication:email:send",
      toolCapabilityId: "gmail.send_message",
      connectionId: "conn_gmail",
      idempotencyKey: "idem_456",
      normalizedInput: { to: "partner@example.com", subject: "Partnership" },
      expectedEffects: ["Send confirmation email"],
    });

    await saveGovernanceDecision(
      {
        id: decisionId,
        decision: "approval_required",
        reasons: ["External communication requires human authorization"],
        riskScore: 60,
      },
      "tenant_test"
    );

    const response = await GET(
      new Request(`https://app.spineworkspace.com/api/capability/plan?plan=${planId}&decision=${decisionId}`, {
        headers: {
          cookie: await onboardingCookie("Owner"),
        },
      }) as any
    );

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.ok).toBe(true);
    expect(body.plan.id).toBe(planId);
    expect(body.plan.capabilityId).toBe("communication:email:send");
    expect(body.decision.id).toBe(decisionId);
    expect(body.decision.decision).toBe("approval_required");
  });
});
