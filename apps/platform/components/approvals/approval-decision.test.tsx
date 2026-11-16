// @vitest-environment jsdom
import { act, type ButtonHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ApprovalDecision } from "./approval-decision";
vi.mock("@spineworkspace/design-system/primitives", () => ({
  Panel: ({children}: {children: ReactNode}) => <section>{children}</section>,
  Banner: ({children}: {children: ReactNode}) => <aside>{children}</aside>,
  Button: ({ children, variant: _variant, size: _size, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: string; size?: string }) => <button {...props}>{children}</button>,
  Textarea: (props: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...props} />,
}));
const scope = {tenantId: "tenant", workspaceId: "workspace", userId: "reviewer"};
const planId = "xpl_fixture", planHash = "a".repeat(64);
let root: Root, container: HTMLDivElement, writes: number, deny: string, readFails: boolean;
const decision = {id: "hrd_fixture", decision: "approve" as const, decided_by: "reviewer", decided_at: "2026-11-11T00:00:00Z", reason: "Reviewed"};
function workflow(claimed = false) {
  return { review: {planId, planHash, capabilityId: "email.send", toolCapabilityId: "gmail.email.send@2", risk: "medium", reversibility: "reversible", createdAt: "2026-11-11T00:00:00Z",
    effects: [{operation: "send", targetType: "email", description: "Send reviewed email"}]},
    inputReview: {available: true, value: {input: {subject: "Reviewed"}}},
    outcome: {scope: {tenantId: scope.tenantId, workspaceId: scope.workspaceId}, execution_plan_id: planId,
      governance_decision_id: "gvd_fixture", plan_hash: planHash, decision: claimed ? decision : null,
      history: claimed ? [decision] : [], execution: claimed ? {id: "exec_fixture", claimed_at: "2026-11-11T00:01:00Z", receipt: null} : null, complete: false} };
}
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div"); document.body.appendChild(container); root = createRoot(container);
  writes = 0; deny = "plan_domain_context_required"; readFails = false;
  vi.stubGlobal("fetch", vi.fn(async (_url: string, init?: RequestInit) => {
    if (init?.method === "POST") { writes++; return Response.json({error: deny}, {status: deny === "plan_domain_context_required" ? 409 : 403}); }
    return readFails && writes ? Response.json({error: "unavailable"}, {status: 503}) : Response.json({workflow: workflow()});
  }));
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); });
const button = (text: string) => [...container.querySelectorAll("button")].find(node => node.textContent === text)!;
async function render() { await act(async () => root.render(<ApprovalDecision scope={scope} planId={planId} planHash={planHash} />)); }
async function approve() {
  await act(async () => (container.querySelector('input[type="checkbox"]') as HTMLInputElement).click());
  await act(async () => button("Approve and execute").click());
}
it("shows a definite domain-context denial and pauses mutations without suggesting retry", async () => {
  await render(); await approve();
  expect(container.textContent).toContain("This saved plan lacks verified domain context");
  expect(container.textContent).not.toContain("before retrying");
  expect(button("Approve and execute").disabled).toBe(true); expect(button("Reject plan").disabled).toBe(true);
  await act(async () => button("Refresh decision and receipt").click());
  expect(button("Approve and execute").disabled).toBe(true);
  expect(container.textContent).toContain("This saved plan lacks verified domain context");
  expect(writes).toBe(1);
});
it("retains definitive denial when its independent follow-up read is unavailable", async () => {
  readFails = true; await render(); await approve();
  expect(container.textContent).toContain("This saved plan lacks verified domain context");
  expect(container.textContent).toContain("Decision controls are paused"); expect(writes).toBe(1);
});
it.each(["domain_policy_invalid", "domain_membership_required"])("shows a safe current-authority refusal for %s", async code => {
  deny = code; await render(); await approve();
  expect(container.textContent).toContain("Current domain authority does not permit this decision");
  expect(button("Approve and execute").disabled).toBe(true); expect(writes).toBe(1);
});
it("preserves definite execution denial through unavailable readback and later refresh", async () => {
  deny = "execution_authority_denied"; readFails = true;
  await render(); await approve();
  expect(container.textContent).toContain("execution was blocked by its current permissions or policy");
  expect(container.textContent).toContain("Decision controls are paused");
  readFails = false;
  await act(async () => button("Refresh decision and receipt").click());
  expect(container.textContent).toContain("execution was blocked by its current permissions or policy");
  expect(button("Approve and execute").disabled).toBe(true);
  expect(button("Reject plan").disabled).toBe(true);
  expect(writes).toBe(1);
});
it("reloaded claim-only evidence remains unconfirmed without inventing refusal or provider failure", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({workflow: workflow(true)})));
  await render();
  expect(container.textContent).toContain("dispatch and completion are unconfirmed");
  expect(container.textContent).not.toContain("execution was blocked");
  expect(container.textContent).not.toContain("provider failure");
  expect(container.textContent).not.toContain("Approve and execute");
});
it("reloads durable refusal evidence without offering an unsafe execution retry", async () => {
  const value = workflow(true);
  const refusal = { id: "ref_exec_fixture", tenantId: scope.tenantId, workspaceId: scope.workspaceId, executionId: "exec_fixture",
    executionPlanId: planId, governanceDecisionId: "gvd_fixture", planHash, reason: "execution_authority_revoked",
    refusedAt: "2026-11-11T00:02:00Z", providerDispatched: false, requiresNewPlan: true };
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ workflow: { ...value, outcome: { ...value.outcome,
    execution: { ...value.outcome.execution, refusal } } } })));
  await render();
  expect(container.textContent).toContain("Stopped before provider dispatch");
  expect(container.textContent).toContain("ref_exec_fixture");
  expect(container.textContent).not.toContain("completion are unconfirmed");
  expect(container.textContent).not.toContain("Approve and execute");
  expect(writes).toBe(0);
});
