import { describe, expect, it, vi, afterEach } from "vitest";

import { installActorGatewayDouble } from "@/lib/capability/test-actor-gateway";
import { encodeOnboardingState } from "@/lib/onboarding/server-state";

process.env.GOVERN_SERVICE_SECRET = "svc-secret-test";
process.env.GOVERN_URL = "https://govern.test";

import { POST } from "./route";
import { DEFAULT_POLICY_SNAPSHOT, hashPolicySnapshot } from "@spineworkspace/capability";

const localPolicy = {
  ...DEFAULT_POLICY_SNAPSHOT,
  id: "pol_tenant_test_live", tenantId: "tenant_test",
  approverRoles: ["owner", "admin", "approver", "manager", "role:founder", "role:bizops", "role:owner", "role:admin"],
};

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
    vi.unstubAllEnvs();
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

  it("fails closed (503) when remote Govern times out or is unreachable", async () => {
    process.env.GOVERN_SERVICE_SECRET = "svc-secret-test";
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error("fetch failed (timeout)"));
    installActorGatewayDouble(fetchMock);

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/approve", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie("Owner"),
        },
        body: JSON.stringify({ execution_plan_id: "xpl_1", governance_decision_id: "gdc_1" }),
      })
    );

    expect(response.status).toBe(503);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.error).toBe("governance_service_unavailable");
  });

  it("returns 503 when designated approval signing authority is missing in production", async () => {
    vi.stubEnv("IW_ONBOARDING_SECRET", "fixture-onboarding-signing-key-with-no-authority");
    const origNodeEnv = process.env.NODE_ENV;
    try {
      process.env.NODE_ENV = "production";
      delete process.env.GOVERN_SERVICE_SECRET;
      delete process.env.APPROVAL_SIGNING_SECRET;

      installActorGatewayDouble(vi.fn());
      const response = await POST(
        new Request("https://app.spineworkspace.com/api/capability/approve", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            cookie: await onboardingCookie("Owner"),
          },
          body: JSON.stringify({ execution_plan_id: "xpl_1", governance_decision_id: "gdc_1" }),
        })
      );

      expect(response.status).toBe(503);
      const json = (await response.json()) as Record<string, unknown>;
      expect(json.error).toBe("approval_signing_authority_unavailable");
    } finally {
      process.env.NODE_ENV = origNodeEnv;
    }
  });

  it("falls back to development signing secret when unset in non-production", async () => {
    delete process.env.GOVERN_SERVICE_SECRET;
    delete process.env.APPROVAL_SIGNING_SECRET;

    const { saveExecutionPlan, saveGovernanceDecision } = await import("@/lib/capability/authority-store");

    await saveExecutionPlan({
      id: "xpl_fallback_secret",
      tenantId: "tenant_test",
      workspaceId: "tenant_test",
      actorId: "actor_1",
      capabilityId: "crm.task.create",
      toolCapabilityId: "github.issue.create@1",
      connectionId: "conn_1",
      idempotencyKey: "idem_fallback_secret",
      normalizedInput: {},
    });

    await saveGovernanceDecision(
      {
        id: "gdc_fallback_secret",
        decision: "approval_required",
        executionPlanId: "xpl_fallback_secret",
        policySnapshotHash: await hashPolicySnapshot(localPolicy),
      } as any,
      "tenant_test"
    );

    installActorGatewayDouble(vi.fn());
    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/approve", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie("Owner"),
        },
        body: JSON.stringify({
          execution_plan_id: "xpl_fallback_secret",
          governance_decision_id: "gdc_fallback_secret",
        }),
      })
    );

    expect(response.status).toBe(200);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.ok).toBe(true);
    expect(typeof json.approval_token).toBe("string");
    expect((json.claims as Record<string, unknown>).jti).toMatch(/^apt_/);
  });

  it("rejects a legacy decision without persisted policy authority instead of inventing a hash", async () => {
    delete process.env.GOVERN_SERVICE_SECRET;
    process.env.APPROVAL_SIGNING_SECRET = "test-approval-secret-key-12345";
    const { saveExecutionPlan, saveGovernanceDecision } = await import("@/lib/capability/authority-store");
    await saveExecutionPlan({ id: "xpl_legacy_policy", tenantId: "tenant_test", workspaceId: "tenant_test",
      actorId: "actor_1", capabilityId: "crm.task.create", toolCapabilityId: "github.issue.create@1",
      connectionId: "conn_1", idempotencyKey: "idem_legacy_policy", normalizedInput: {} });
    await saveGovernanceDecision({ id: "gdc_legacy_policy", decision: "approval_required",
      executionPlanId: "xpl_legacy_policy" } as any, "tenant_test");
    installActorGatewayDouble(vi.fn());
    const response = await POST(new Request("https://app.spineworkspace.com/api/capability/approve", {
      method: "POST", headers: { "content-type": "application/json", cookie: await onboardingCookie("Owner") },
      body: JSON.stringify({ execution_plan_id: "xpl_legacy_policy", governance_decision_id: "gdc_legacy_policy" }),
    }));
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ error: "policy_changed" });
  });

  it("does not borrow authority from another workspace in the same tenant", async () => {
    delete process.env.GOVERN_SERVICE_SECRET;
    process.env.APPROVAL_SIGNING_SECRET = "test-approval-secret-key-12345";
    const { saveExecutionPlan, saveGovernanceDecision } = await import("@/lib/capability/authority-store");
    await saveExecutionPlan({ id: "xpl_foreign_workspace", tenantId: "tenant_test", workspaceId: "workspace-other",
      actorId: "actor_1", capabilityId: "crm.task.create", toolCapabilityId: "github.issue.create@1",
      connectionId: "conn_1", idempotencyKey: "idem_foreign_workspace", normalizedInput: {} });
    await saveGovernanceDecision({ id: "gdc_foreign_workspace", decision: "approval_required",
      executionPlanId: "xpl_foreign_workspace", policySnapshotHash: await hashPolicySnapshot(localPolicy),
    } as any, "tenant_test");
    installActorGatewayDouble(vi.fn());
    const response = await POST(new Request("https://app.spineworkspace.com/api/capability/approve", {
      method: "POST", headers: { "content-type": "application/json", cookie: await onboardingCookie("Owner") },
      body: JSON.stringify({ execution_plan_id: "xpl_foreign_workspace", governance_decision_id: "gdc_foreign_workspace" }),
    }));
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: "mismatched_plan_decision_authority" });
  });

  it("returns 400 when plan and decision authority are mismatched", async () => {
    delete process.env.GOVERN_SERVICE_SECRET;
    process.env.APPROVAL_SIGNING_SECRET = "test-approval-secret-key-12345";

    const { saveExecutionPlan, saveGovernanceDecision } = await import("@/lib/capability/authority-store");

    await saveExecutionPlan({
      id: "xpl_mismatch_1",
      tenantId: "tenant_test",
      workspaceId: "tenant_test",
      actorId: "actor_1",
      capabilityId: "crm.task.create",
      toolCapabilityId: "github.issue.create@1",
      connectionId: "conn_1",
      idempotencyKey: "idem_1",
      normalizedInput: {},
    });

    await saveGovernanceDecision(
      {
        id: "gdc_mismatch_1",
        decision: "approval_required",
        executionPlanId: "different_plan_id_999",
      } as any,
      "tenant_test"
    );

    installActorGatewayDouble(vi.fn());
    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/approve", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie("Owner"),
        },
        body: JSON.stringify({
          execution_plan_id: "xpl_mismatch_1",
          governance_decision_id: "gdc_mismatch_1",
        }),
      })
    );

    expect(response.status).toBe(400);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.error).toBe("mismatched_plan_decision_authority");
  });

  it("issues single-use approval token via permitted local governance when Govern is unset", async () => {
    delete process.env.GOVERN_SERVICE_SECRET;
    process.env.APPROVAL_SIGNING_SECRET = "test-approval-secret-key-12345";

    const { saveExecutionPlan, saveGovernanceDecision } = await import("@/lib/capability/authority-store");

    await saveExecutionPlan({
      id: "xpl_valid_local",
      tenantId: "tenant_test",
      workspaceId: "tenant_test",
      actorId: "actor_1",
      capabilityId: "crm.task.create",
      toolCapabilityId: "github.issue.create@1",
      connectionId: "conn_1",
      idempotencyKey: "idem_valid_local",
      normalizedInput: {},
    });

    await saveGovernanceDecision(
      {
        id: "gdc_valid_local",
        decision: "approval_required",
        executionPlanId: "xpl_valid_local",
        policySnapshotHash: await hashPolicySnapshot(localPolicy),
      } as any,
      "tenant_test"
    );

    installActorGatewayDouble(vi.fn());
    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/approve", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie("Owner"),
        },
        body: JSON.stringify({
          execution_plan_id: "xpl_valid_local",
          governance_decision_id: "gdc_valid_local",
        }),
      })
    );

    expect(response.status).toBe(200);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.ok).toBe(true);
    expect(typeof json.approval_token).toBe("string");
    expect((json.claims as Record<string, unknown>).jti).toMatch(/^apt_/);
  });

  it("rejects duplicate approval with HTTP 409 Conflict (replay protection)", async () => {
    delete process.env.GOVERN_SERVICE_SECRET;
    process.env.APPROVAL_SIGNING_SECRET = "test-approval-secret-key-12345";

    const { saveExecutionPlan, saveGovernanceDecision } = await import("@/lib/capability/authority-store");

    await saveExecutionPlan({
      id: "xpl_replay_guard",
      tenantId: "tenant_test",
      workspaceId: "tenant_test",
      actorId: "actor_1",
      capabilityId: "crm.task.create",
      toolCapabilityId: "github.issue.create@1",
      connectionId: "conn_1",
      idempotencyKey: "idem_replay_guard",
      normalizedInput: {},
    });

    await saveGovernanceDecision(
      {
        id: "gdc_replay_guard",
        decision: "approval_required",
        executionPlanId: "xpl_replay_guard",
        policySnapshotHash: await hashPolicySnapshot(localPolicy),
      } as any,
      "tenant_test"
    );

    installActorGatewayDouble(vi.fn());

    // First call -> 200 OK
    const res1 = await POST(
      new Request("https://app.spineworkspace.com/api/capability/approve", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie("Owner"),
        },
        body: JSON.stringify({
          execution_plan_id: "xpl_replay_guard",
          governance_decision_id: "gdc_replay_guard",
        }),
      })
    );
    expect(res1.status).toBe(200);
    const json1 = (await res1.json()) as Record<string, unknown>;
    expect(json1.ok).toBe(true);

    // Duplicate call with same decision ID -> 409 Conflict
    const res2 = await POST(
      new Request("https://app.spineworkspace.com/api/capability/approve", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie("Owner"),
        },
        body: JSON.stringify({
          execution_plan_id: "xpl_replay_guard",
          governance_decision_id: "gdc_replay_guard",
        }),
      })
    );
    expect(res2.status).toBe(409);
    const json2 = (await res2.json()) as Record<string, unknown>;
    expect(json2.error).toBe("decision_already_approved");
    expect(json2.message).toContain("already been approved");
  });
  it.each(["", "   ", "not-a-url", "file:///tmp/govern"])("requires an explicit valid Govern endpoint before sending service credentials: %s", async (endpoint) => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("VITEST", "");
    vi.stubEnv("GOVERN_SERVICE_SECRET", "test-service-assertion");
    vi.stubEnv("GOVERN_URL", endpoint);
    const remote = vi.fn();
    installActorGatewayDouble(remote);
    const response = await POST(new Request("https://app.spineworkspace.com/api/capability/approve", {
      method: "POST", headers: { "content-type": "application/json", cookie: await onboardingCookie("Owner") },
      body: JSON.stringify({ execution_plan_id: "xpl_target", governance_decision_id: "gdc_target" }),
    }) as any);
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ error: "governance_endpoint_unconfigured" });
    expect(remote).not.toHaveBeenCalled();
  });

});
