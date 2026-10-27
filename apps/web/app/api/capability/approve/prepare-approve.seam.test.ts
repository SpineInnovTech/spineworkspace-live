import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hashPolicySnapshot, localGovernancePolicySnapshot } from "@spineworkspace/capability";
import { POST as prepare } from "../prepare/route";
import { POST as approve } from "./route";
import { saveGovernanceDecision } from "@/lib/capability/authority-store";

// Only external connection discovery is a fixture; preparation, stored plan,
// governance evaluation, policy hashing and approval-token issuance are real.
vi.mock("@/lib/capability/authority-store", async (importOriginal) => {
  const store = await importOriginal<typeof import("@/lib/capability/authority-store")>();
  return { ...store, fetchAuthoritativeConnection: vi.fn(async () => ({
    id: "connection-local", tenantId: "tenant-local", workspaceId: "workspace-local",
    connectorId: "google", provider: "gmail", connectionType: "google_workspace", status: "healthy",
    grantedScopes: ["https://www.googleapis.com/auth/gmail.send"],
  })) };
});
beforeEach(() => {
  vi.stubEnv("NODE_ENV", "test");
  vi.stubEnv("GOVERN_SERVICE_SECRET", "");
  vi.stubEnv("APPROVAL_SIGNING_SECRET", "isolated-local-approval-secret");
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    if (!url.endsWith("/api/v1/workbench/actor")) throw new Error("unexpected external request");
    return Response.json({ actor_id: "owner-local", actor_type: "human", tenant_id: "tenant-local",
      workspace_id: "workspace-local", roles: ["Owner"] });
  }));
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
const request = (path: string, body: unknown) => new Request(`https://app.spineworkspace.com/api/capability/${path}`, {
  method: "POST", headers: { authorization: "Bearer verified-session", "content-type": "application/json" }, body: JSON.stringify(body),
});
async function prepareMail() {
  const response = await prepare(request("prepare", { capability_id: "email.send", preferred_provider: "gmail",
    input: { to: ["recipient@example.test"], subject: "Reviewed subject", body: "Reviewed message" },
    expected_effects: [{ description: "Send reviewed message", assertions: { status: "SENT" } }],
  }) as any);
  expect(response.status).toBe(200);
  const prepared = await response.json();
  expect(prepared.decision.decision).toBe("approval_required");
  return prepared;
}
describe("Actual local capability prepare → approve policy contract", () => {
  it("approves the freshly prepared immutable plan with the same policy content hash", async () => {
    const prepared = await prepareMail();
    const response = await approve(request("approve", { execution_plan_id: prepared.plan.id, governance_decision_id: prepared.decision.id }) as any);
    expect(response.status).toBe(200);
    expect(prepared.decision.policySnapshotHash).toBe(await hashPolicySnapshot(localGovernancePolicySnapshot("tenant-local")));
    const issued = await response.json();
    expect(issued.claims).toMatchObject({ tenantId: "tenant-local", workspaceId: "workspace-local",
      executionPlanId: prepared.plan.id, governanceDecisionId: prepared.decision.id, planHash: prepared.plan.planHash });
    expect(typeof issued.approval_token).toBe("string");
  });
  it("still rejects stored policy-hash drift after real preparation", async () => {
    const prepared = await prepareMail();
    await saveGovernanceDecision({ ...prepared.decision, policySnapshotHash: "different-policy-content" }, "tenant-local");
    const response = await approve(request("approve", { execution_plan_id: prepared.plan.id, governance_decision_id: prepared.decision.id }) as any);
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ error: "policy_changed" });
  });
});
