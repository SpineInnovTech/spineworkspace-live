import { describe, expect, it, vi, afterEach, beforeEach } from "vitest";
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
  beforeEach(() => { vi.stubEnv("GOVERN_SERVICE_SECRET", ""); vi.stubEnv("GOVERN_URL", "https://govern.test"); });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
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
      workspaceId: "tenant_test",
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
        workspaceId: "tenant_test",
        executionPlanId: planId,
        reasons: ["External communication requires human authorization"],
        riskScore: 60,
      } as any,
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
  const preparedPlan = (workspaceId: string | undefined = "tenant_test", id = "xpl_scope") => ({
    id, tenantId: "tenant_test", workspaceId: workspaceId as string, actorId: "actor_mcp",
    capabilityId: "crm.account.update", toolCapabilityId: "salesforce.account.update@1", connectionId: "conn_scope",
    idempotencyKey: "idem_scope", normalizedInput: { industry: "Renewal" },
  });
  const read = async (query: string) => GET(new Request(`https://app.spineworkspace.com/api/capability/plan?${query}`, {
    headers: { cookie: await onboardingCookie("Owner") },
  }) as any);

  it.each([401, 403, 404])("preserves remote %s even when a scoped cached plan exists", async (status) => {
    await saveExecutionPlan(preparedPlan());
    vi.stubEnv("GOVERN_SERVICE_SECRET", "test-govern-secret");
    installActorGatewayDouble(vi.fn(async () => Response.json({ error: "denied" }, { status })));
    const response = await read("id=xpl_scope");
    expect(response.status).toBe(status);
    expect(await response.json()).not.toHaveProperty("plan");
  });

  it.each(["workspace-other", ""])("denies local plan with unowned or missing workspace %s", async (workspace) => {
    installActorGatewayDouble(vi.fn());
    await saveExecutionPlan(preparedPlan(workspace));
    const response = await read("id=xpl_scope");
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: "plan_access_denied" });
  });

  it("checks remote plan scope instead of trusting an OK status", async () => {
    vi.stubEnv("GOVERN_SERVICE_SECRET", "test-govern-secret");
    installActorGatewayDouble(vi.fn(async () => Response.json({ found: true, plan: preparedPlan("workspace-other") })));
    const response = await read("id=xpl_scope");
    expect(response.status).toBe(403);
    expect(await response.json()).not.toHaveProperty("plan");
  });

  it.each([
    { workspaceId: "workspace-other", executionPlanId: "xpl_scope" },
    { workspaceId: "tenant_test", executionPlanId: "xpl_different" },
    { workspaceId: undefined, executionPlanId: "xpl_scope" },
  ])("refuses a mismatched decision authority %j", async (authority) => {
    installActorGatewayDouble(vi.fn());
    await saveExecutionPlan(preparedPlan());
    await saveGovernanceDecision({ id: "gdc_scope", decision: "approval_required", ...authority } as any, "tenant_test");
    const response = await read("id=xpl_scope&decision=gdc_scope");
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: "plan_decision_authority_mismatch" });
  });

  it.each(["", "   ", "not-a-url", "file:///tmp/govern"])("requires an explicit valid Govern endpoint before sending service credentials: %s", async (endpoint) => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("VITEST", "");
    vi.stubEnv("GOVERN_SERVICE_SECRET", "test-service-assertion");
    vi.stubEnv("GOVERN_URL", endpoint);
    const remote = vi.fn();
    installActorGatewayDouble(remote);
    const response = await GET(new Request("https://app.spineworkspace.com/api/capability/plan?id=xpl_target", {
      headers: { cookie: await onboardingCookie("Owner") },
    }) as any);
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ error: "governance_endpoint_unconfigured" });
    expect(remote).not.toHaveBeenCalled();
  });

});
