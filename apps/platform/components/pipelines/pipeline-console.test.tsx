// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig, type Cache } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { PipelineConsoleEvidence } from "@spineworkspace/contracts";
import { boardScopeKey, BOARD_SCOPE_HEADER, type BoardScope } from "@/lib/board-scope";
import { BoardScopeProvider } from "@/lib/board-scope-context";
import { PipelineConsole } from "./pipeline-console";
const scope: BoardScope = { tenantId: "tenant-a", workspaceId: "workspace-a", userId: "actor-a" };
const fixture = (): PipelineConsoleEvidence => ({ version: "pipeline-console.v1", scope: { tenantId: scope.tenantId, workspaceId: scope.workspaceId, principalId: scope.userId }, observedAt: "2026-11-10T12:00:00.000Z", workflow: { id: "normalization", revision: 0, enabled: true, pendingIntakeCount: 0, deliveryUnconfirmedCount: 0, updatedAt: null, updatedBy: null }, runs: [{ id: `pr_${"a".repeat(64)}`, traceId: "private-trace-fixture", source: "hubspot", sourceType: "webhook", runsAs: scope.userId, bindingId: null, firstObservedAt: "2026-11-10T12:00:00.000Z", lastObservedAt: "2026-11-10T12:00:00.000Z", latestStage: "analyze", latestObservation: "processed", checkpointCount: 1, errorCount: 0 }], steps: [], truncated: false });
let root: Root, container: HTMLDivElement, cache: Cache<unknown>, evidence: PipelineConsoleEvidence;
let requests: { path: string; init?: RequestInit }[], respond: (path: string, init?: RequestInit) => Promise<Response>;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true); container = document.createElement("div"); document.body.appendChild(container); root = createRoot(container); cache = new Map(); evidence = fixture(); requests = [];
  respond = async (_path, init) => Response.json({ scope: new Headers(init?.headers).get(BOARD_SCOPE_HEADER), data: evidence });
  vi.stubGlobal("fetch", vi.fn(async (path: string, init?: RequestInit) => { requests.push({ path, init }); return respond(path, init); }));
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); });
async function render(nextScope = scope, manage = true, mode: "overview" | "runs" | "workflows" = "workflows") {
  await act(async () => root.render(<SWRConfig value={{ provider: () => cache, dedupingInterval: 0 }}><BoardScopeProvider scope={nextScope}><PipelineConsole mode={mode} canManage={manage} /></BoardScopeProvider></SWRConfig>));
}
function button(label: string) { const found = [...container.querySelectorAll("button")].find(item => item.textContent === label); if (!found) throw new Error(`Missing button: ${label}`); return found; }
it("uses the console body when a recorded run cannot be read", async () => {
  await render(scope, true, "overview");
  respond = async (path) => path.includes("/runs/") ? Response.json({ error: "unavailable" }, { status: 503 }) : Response.json({ scope: boardScopeKey(scope), data: evidence });
  await act(async () => button("Inspect run").click());
  const alert = container.querySelector('[role="alert"]');
  expect(alert?.textContent).toContain("could not be read");
  expect(alert?.className).toContain("text-sm");
  expect(alert?.className).toContain("leading-6");
});
it("uses the console body while pipeline evidence is loading", async () => {
  respond = () => new Promise(() => {});
  await render();
  const status = container.querySelector('[role="status"]');
  expect(status?.textContent).toContain("Reading pipeline evidence");
  expect(status?.className).toContain("text-sm");
  expect(status?.className).toContain("leading-6");
});
it("presents actual stages, recorded evidence and admin workflow controls", async () => {
  await render(scope, true, "overview"); expect(container.textContent).toContain("private-trace-fixture"); expect(container.textContent).toContain("Stage 8"); expect(container.textContent).toContain("sectorize");
  const trace = [...container.querySelectorAll("span")].find((node) => node.textContent === "private-trace-fixture");
  expect(trace?.className).toContain("font-mono");
  expect(trace?.className).toContain("text-sm");
  expect(trace?.className).toContain("leading-6");
  expect(trace?.className).not.toContain("text-xs");
  const pipelineView = container.querySelector('[aria-label="Pipeline views"] [aria-current="page"]');
  expect(pipelineView?.textContent).toBe("Stage observations");
  expect(pipelineView?.className).toContain("bg-primary");
  const stage = [...container.querySelectorAll("button")].find((item) => item.textContent?.includes("Stage 8"));
  expect(stage?.className).toContain("rounded-lg");
  expect(stage?.className).toContain("shadow-sm");
  expect(stage?.querySelector("span")?.className).toContain("tracking-[0.16em]");
  expect(stage?.querySelector("strong")?.className).toContain("text-sm");
  expect(stage?.querySelector("strong")?.className).toContain("font-semibold");
  expect(stage?.querySelector("strong")?.className).toContain("leading-6");
  await act(async () => button("Refresh").click()); expect(requests.at(-1)?.init?.cache).toBe("no-store");
  await render(); expect(button("Pause new intake")).toBeTruthy(); expect(container.textContent).toContain("not a general business automation builder");
});
it.each([401, 403, 409, 503])("hides previous records and controls after a denied/unavailable HTTP %s read", async status => {
  await render(); respond = async () => Response.json({ error: "unavailable" }, { status });
  await act(async () => button("Refresh").click());
  expect(container.textContent).not.toContain("private-trace-fixture"); expect(container.textContent).not.toContain("Pause new intake"); expect(container.textContent).toContain("previous records are hidden");
});
it.each(["tenantId", "workspaceId", "userId"] as const)("does not reuse records after the %s changes", async key => {
  await render(); respond = () => new Promise(() => {}); await render({ ...scope, [key]: "new-scope" });
  expect(container.textContent).not.toContain("private-trace-fixture"); expect(requests.at(-1)?.init?.headers).toEqual({ [BOARD_SCOPE_HEADER]: boardScopeKey({ ...scope, [key]: "new-scope" }) });
});
it("requires an independent read before confirming pause and suppresses a duplicate click", async () => {
  await render(); let release: (() => void) | undefined;
  respond = async (_path, init) => {
    if (init?.method === "PUT") { await new Promise<void>(resolve => { release = resolve; }); evidence = { ...evidence, workflow: { ...evidence.workflow, revision: 1, enabled: false, updatedAt: "2026-11-10T13:00:00.000Z", updatedBy: scope.userId } }; return Response.json({ accepted: true, revision: 1 }); }
    return Response.json({ scope: boardScopeKey(scope), data: evidence });
  };
  await act(async () => { const pause = button("Pause new intake"); pause.click(); pause.click(); });
  expect(requests.filter(item => item.init?.method === "PUT")).toHaveLength(1); expect(container.textContent).not.toContain("Intake is paused.");
  await act(async () => release?.());
  expect(requests.at(-1)?.init?.method).not.toBe("PUT"); expect(container.textContent).toContain("Intake is paused."); expect(button("Resume intake")).toBeTruthy();
});
it("does not confirm a mutation when the subsequent read fails", async () => {
  await render(); respond = async (_path, init) => init?.method === "PUT" ? Response.json({ accepted: true, revision: 1 }) : Response.json({ error: "read unavailable" }, { status: 503 });
  await act(async () => button("Pause new intake").click()); expect(container.textContent).toContain("could not be confirmed"); expect(container.textContent).not.toContain("Intake is paused."); expect(container.textContent).not.toContain("private-trace-fixture");
});
it("shows a real empty state and restricts workflow changes for readers", async () => {
  evidence.runs = []; await render(scope, false); expect(container.textContent).toContain("No workspace-scoped pipeline runs"); expect(container.textContent).toContain("owner or administrator"); expect(container.textContent).not.toContain("Pause new intake");
});
