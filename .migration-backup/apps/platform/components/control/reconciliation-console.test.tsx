// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig, type Cache } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { OperatorReconciliationEvidence } from "@spineworkspace/contracts";
import { boardScopeKey, type BoardScope } from "@/lib/board-scope";
import { BoardScopeProvider } from "@/lib/board-scope-context";
import { OperatorReconciliationConsole } from "./reconciliation-console";
const scope: BoardScope = { tenantId: "operator-tenant", workspaceId: "operator-workspace", userId: "operator-a" };
let root: Root, container: HTMLDivElement, cache: Cache<unknown>, data: OperatorReconciliationEvidence, respond: () => Promise<Response>;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true); container = document.createElement("div"); document.body.appendChild(container); root = createRoot(container); cache = new Map();
  data = { version: "operator-reconciliation.v1", scope: { tenantId: scope.tenantId, workspaceId: scope.workspaceId, principalId: scope.userId }, observedAt: "2026-11-10T12:00:00Z", authority: { role: "observer", verifiedAt: "2026-11-10T12:00:00Z" }, truncated: false, failures: [{ tenantId: "customer-tenant", workspaceId: "customer-workspace", runId: "run-a", correlationId: "correlation-a", stage: "reconciliation", status: "failed", verificationState: null, reconciliationState: "mismatch", updatedAt: "2026-11-10T12:00:00Z" }] };
  respond = async () => Response.json({ scope: boardScopeKey(scope), data }); vi.stubGlobal("fetch", vi.fn(() => respond()));
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); });
async function render(nextScope = scope) { await act(async () => root.render(<SWRConfig value={{ provider: () => cache, dedupingInterval: 0 }}><BoardScopeProvider scope={nextScope}><OperatorReconciliationConsole /></BoardScopeProvider></SWRConfig>)); }
function refresh() { const found = [...container.querySelectorAll("button")].find(item => item.textContent?.includes("Refresh operator evidence")); if (!found) throw new Error("Missing refresh"); return found; }
it("renders bounded operational evidence and verified observer authority without action controls", async () => {
  await render(); expect(container.textContent).toContain("customer-tenant"); expect(container.textContent).toContain("correlation-a"); expect(container.textContent).toContain("Tenants verified observer access"); expect(container.textContent).toContain("Not recorded");
  const workspace = [...container.querySelectorAll("div")].find((node) => node.textContent === "customer-workspace");
  expect(workspace?.className).toContain("font-mono");
  expect(workspace?.className).toContain("text-sm");
  expect(workspace?.className).toContain("leading-6");
  expect(workspace?.className).not.toContain("text-xs");
  expect(container.querySelectorAll("button")).toHaveLength(1); expect(container.textContent).not.toContain("Approve");
});
it.each([401, 403, 409, 503])("suppresses prior cross-tenant records after HTTP%s", async status => {
  await render(); respond = async () => Response.json({}, { status }); await act(async () => refresh().click()); expect(container.textContent).toContain("Operator evidence unavailable"); expect(container.textContent).not.toContain("customer-tenant"); expect(container.textContent).not.toContain("records shown");
});
it.each(["tenantId", "workspaceId", "userId"] as const)("clears previous results when operator %s changes", async field => {
  await render(); respond = () => new Promise(() => {}); await render({ ...scope, [field]: "other" }); expect(container.textContent).not.toContain("customer-tenant");
});
it("distinguishes an authorized empty read from failure and discloses truncation", async () => {
  data.failures = []; await render(); expect(container.textContent).toContain("No failed or mismatched records"); expect(container.textContent).not.toContain("evidence unavailable");
  data.truncated = true; await act(async () => refresh().click()); expect(container.textContent).toContain("additional records exist outside this window");
});
it("rejects foreign operator scope instead of showing another viewer's cached evidence", async () => {
  data.scope.principalId = "other"; await render(); expect(container.textContent).toContain("Operator evidence unavailable"); expect(container.textContent).not.toContain("customer-tenant");
});
