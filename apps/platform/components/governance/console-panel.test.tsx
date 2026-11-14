// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { governanceConsoleCounts, type GovernanceConsoleEvidence, type GovernanceConsoleView } from "@spineworkspace/contracts";
import { boardScopeKey, BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { BoardScopeProvider } from "@/lib/board-scope-context";
import { GovernanceConsolePanel } from "./console-panel";
const board = { tenantId: "tenant", workspaceId: "workspace", userId: "actor" };
const scope = { tenantId: board.tenantId, workspaceId: board.workspaceId, principalId: board.userId };
function fixture(view: GovernanceConsoleView): GovernanceConsoleEvidence {
  const rows: GovernanceConsoleEvidence["rows"] = view === "policies" ? [] : [{ planId: "xpl_fixture", capabilityId: "email.send", risk: "medium", requestedAt: "2026-11-10T12:00:00Z", correlationId: "correlation-fixture", policyDecision: "approval_required", policySnapshotId: "policy-fixture",
    outcome: { scope, execution_plan_id: "xpl_fixture", governance_decision_id: "decision-fixture", plan_hash: "a".repeat(64), decision: null, history: [], execution: null, complete: false } }];
  return { version: "governance-console.v1", scope, view, asOf: "2026-11-10T12:00:00Z", rows, truncated: false, counts: governanceConsoleCounts(rows),
    ...(view === "policies" ? { policy: { source: "default" as const, id: "pol_fixture", version: "1", hash: "a".repeat(64), approvalRiskThreshold: "medium", approvalReversibilities: ["irreversible"], blockedCapabilityIds: [], approverRoles: ["Owner", "Admin"], decisionTtlSeconds: 900, evidenceRequirements: ["expected_effects"] }, policyChanges: [] } : {}) };
}
let root: Root, container: HTMLDivElement, data: GovernanceConsoleEvidence;
let requests: { path: string; init?: RequestInit }[];
let respond: (path: string, init?: RequestInit) => Promise<Response>;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true); container = document.createElement("div"); document.body.appendChild(container); root = createRoot(container); requests = [];
  respond = async () => Response.json({ scope: boardScopeKey(board), data });
  vi.stubGlobal("fetch", vi.fn(async (path: string, init?: RequestInit) => { requests.push({ path, init }); return respond(path, init); }));
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); });
async function render(view: GovernanceConsoleView, nextBoard = board) {
  data ??= fixture(view);
  await act(async () => root.render(<BoardScopeProvider scope={nextBoard}><GovernanceConsolePanel view={view} scope={scope} initial={{ state: "ready", data }} /></BoardScopeProvider>));
}
function button(label: string) { const found = [...container.querySelectorAll("button")].find(item => item.textContent === label); if (!found) throw new Error(`Missing button ${label}`); return found; }
async function fillReason() {
  const field = [...container.querySelectorAll("textarea")].at(-1)!;
  await act(async () => { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(field, "Fixture policy review"); field.dispatchEvent(new Event("input", { bubbles: true })); });
}
it("stacks plan identifiers under the console eyebrow", async () => {
  data = fixture("activity"); await render("activity");
  const plan = [...container.querySelectorAll("dd")].find((item) => item.textContent === "xpl_fixture");
  expect(plan?.className).toContain("mt-1");
  expect(plan?.className).toContain("font-mono");
  const missing = [...container.querySelectorAll("dd")].find((item) => item.textContent === "No dispatch recorded");
  expect(missing?.className).toContain("mt-1");
  expect(missing?.className).not.toContain("font-mono");
  const decision = [...container.querySelectorAll("dd")].find((item) => item.textContent === "approval required");
  const record = [...container.querySelectorAll("dd")].find((item) => item.textContent === "decision-fixture");
  expect(decision?.className).not.toContain("font-mono");
  expect(record?.className).toContain("font-mono");
  const planCard = container.querySelector("details");
  expect(planCard?.className).toContain("rounded-lg");
  expect(planCard?.className).toContain("bg-card");
  expect(planCard?.className).toContain("p-4");
  expect(planCard?.className).not.toContain("bg-muted");
});
it.each<GovernanceConsoleView>(["activity", "executions", "audit", "traces", "observability", "policies"])("renders inspectable %s main-panel contents", async view => {
  data = fixture(view); await render(view);
  expect(container.textContent).not.toContain("needs contract");
  expect(container.textContent).toContain(view === "policies" ? "Current policy" : "email.send");
  expect(container.textContent).toContain(view === "policies" ? "Save policy and verify" : "Counts cover these 1 loaded plans");
});
it.each([401, 403, 409, 503])("hides old records after an HTTP %s refresh and offers recovery", async status => {
  data = fixture("audit"); await render("audit"); respond = async () => Response.json({}, { status });
  await act(async () => button("Refresh evidence").click());
  expect(container.textContent).not.toContain("email.send"); expect(container.textContent).toMatch(/Access needs to be verified|Governance records are unavailable/);
});
it("immediately hides old records and controls when the shared workspace changes", async () => {
  data = fixture("policies"); await render("policies");
  await render("policies", { ...board, workspaceId: "new-workspace" });
  expect(container.textContent).toContain("Previous records are hidden"); expect(container.textContent).not.toContain("Save policy and verify");
});
it("requires independent policy readback and prevents a double submission", async () => {
  data = fixture("policies"); await render("policies"); await fillReason();
  let release!: () => void;
  respond = async (_path, init) => {
    if (init?.method === "PUT") { await new Promise<void>(resolve => { release = resolve; }); data = { ...data, policy: { ...data.policy!, id: "pol_saved", version: "console-1", source: "persisted" } }; return Response.json({ scope: boardScopeKey(board), accepted: true, policyId: "pol_saved" }); }
    return Response.json({ scope: boardScopeKey(board), data });
  };
  await act(async () => { container.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); container.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
  expect(requests.filter(request => request.init?.method === "PUT")).toHaveLength(1);
  expect(container.textContent).not.toContain("Policy saved and independently verified.");
  await act(async () => release());
  expect(requests.at(-1)?.init?.method).not.toBe("PUT"); expect(container.textContent).toContain("Policy saved and independently verified.");
  const saved = [...container.querySelectorAll('[role="status"]')].find((node) => node.textContent?.includes("Policy saved and independently verified."));
  expect(saved?.className).toContain("rounded-lg");
  expect(saved?.className).toContain("bg-card");
  expect(saved?.className).toContain("p-4");
  expect(saved?.className).not.toContain("p-3");
  expect(new Headers(requests[0].init?.headers).get(BOARD_SCOPE_HEADER)).toBe(boardScopeKey(board));
});
it("does not show saved when independent policy readback fails", async () => {
  data = fixture("policies"); await render("policies"); await fillReason();
  respond = async (_path, init) => init?.method === "PUT" ? Response.json({ scope: boardScopeKey(board), accepted: true, policyId: "pol_saved" }) : Response.json({}, { status: 503 });
  await act(async () => container.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
  expect(container.textContent).not.toContain("Policy saved and independently verified."); expect(container.textContent).toContain("could not be independently confirmed"); expect(container.textContent).not.toContain("Save policy and verify");
});
