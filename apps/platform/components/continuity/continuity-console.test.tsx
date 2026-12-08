// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig, type Cache } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ContinuityConsoleEvidence } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey, type BoardScope } from "@/lib/board-scope";
import { BoardScopeProvider } from "@/lib/board-scope-context";
import { ContinuityConsole } from "./continuity-console";
const scope: BoardScope = { tenantId: "tenant-a", workspaceId: "workspace-a", userId: "actor-a" };
let root: Root, container: HTMLDivElement, cache: Cache<unknown>, data: ContinuityConsoleEvidence, respond: () => Promise<Response>;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true); container = document.createElement("div"); document.body.appendChild(container); root = createRoot(container); cache = new Map();
  data = { version: "continuity-console.v1", scope: { tenantId: scope.tenantId, workspaceId: scope.workspaceId, principalId: scope.userId }, observedAt: "2026-11-10T12:00:00Z", truncated: false, runs: [{ runId: "run-a", workId: "work-a", workTitle: "Private fixture Work", currentStage: "reconciliation", status: "in_progress", capabilityId: null, planId: "xpl_fixture", executionId: "execution", receiptId: "receipt", verificationState: "pending_verification", reconciliationState: "reconciled", startedAt: "2026-11-10T12:00:00Z", updatedAt: "2026-11-10T12:00:00Z", completedAt: null, verifiedAt: null, reconciledAt: "2026-11-10T12:00:00Z", canonicalRefreshAt: null, stages: [{ stage: "outcome", enteredAt: "2026-11-10T12:00:00Z", outcome: "recorded" }], stagesTruncated: false }] };
  respond = async () => Response.json({ scope: boardScopeKey(scope), data }); vi.stubGlobal("fetch", vi.fn(() => respond()));
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); });
async function render(mode: "summary" | "continuity" | "reconciliation" = "continuity", nextScope = scope) { await act(async () => root.render(<SWRConfig value={{ provider: () => cache, dedupingInterval: 0 }}><BoardScopeProvider scope={nextScope}><ContinuityConsole mode={mode} /></BoardScopeProvider></SWRConfig>)); }
function button(text: string) { const found = [...container.querySelectorAll("button")].find(item => item.textContent?.includes(text)); if (!found) throw new Error(`Missing ${text}`); return found; }
it.each(["summary", "reconciliation"] as const)("renders %s only from owned workspace evidence", async mode => {
  await render(mode); expect(container.textContent).toContain("Your Work in this workspace"); expect(container.textContent).toContain("pending_verification"); expect(container.textContent).not.toContain("Promotion candidates"); expect(container.querySelector("[data-slot=input]")).toBeTruthy();
  const runId = [...container.querySelectorAll("p")].find((item) => item.textContent === "run-a");
  expect(runId?.className).toContain("font-mono");
  expect(runId?.className).toContain("text-sm");
  expect(runId?.className).toContain("leading-6");
  expect(runId?.className).not.toContain("text-xs");
  await act(async () => button("Private fixture Work").click()); expect(container.textContent).toContain("recorded run"); expect(container.querySelector('a[href="/govern/approvals/xpl_fixture"]')).toBeTruthy(); expect(container.textContent).toContain("Not recorded");
  const execution = [...container.querySelectorAll("dd")].find((item) => item.textContent === "execution");
  expect(execution?.className).toContain("mt-1");
  expect(execution?.className).toContain("font-mono");
  const stage = [...container.querySelectorAll("p")].find((item) => item.textContent?.startsWith("outcome"));
  expect(stage?.className).toContain("p-4");
  expect(stage?.className).not.toContain("p-2");
});
it.each([401, 403, 409, 503])("suppresses previous private rows, counts and selected detail after HTTP%s", async status => {
  await render("summary"); await act(async () => button("Private fixture Work").click()); respond = async () => Response.json({}, { status }); await act(async () => button("Refresh continuity").click());
  expect(container.textContent).toContain("Continuity evidence unavailable"); expect(container.textContent).not.toContain("Private fixture Work"); expect(container.textContent).not.toContain("Recorded runs shown"); expect(container.textContent).not.toContain("receipt");
});
it.each(["tenantId", "workspaceId", "userId"] as const)("clears the previous viewer when %s changes", async field => {
  await render(); await act(async () => button("Private fixture Work").click()); respond = () => new Promise(() => {}); await render("continuity", { ...scope, [field]: "other" }); expect(container.textContent).not.toContain("Private fixture Work");
});
it("distinguishes verified empty records from unavailable and discloses bounded counts", async () => {
  data.runs = []; await render("summary"); expect(container.textContent).toContain("No continuity records with current ownership"); expect(container.textContent).not.toContain("evidence unavailable");
  data.truncated = true; await act(async () => button("Refresh continuity").click()); expect(container.textContent).toContain("more records exist outside this window");
});

it("selects a run with a native button and inspects only its persisted checkpoints", async () => {
  const [run] = data.runs;
  run.stages.push({ stage: "reconciliation", enteredAt: "2026-11-10T12:13:00Z", outcome: "readback recorded" });
  run.stagesTruncated = true;
  data.runs.push({ ...run, runId: "run-b", workTitle: "Other Work", planId: null, stages: [], stagesTruncated: false });
  await render();

  const row = button("Private fixture Work");
  const inspector = container.querySelector("aside");
  expect(row.tabIndex).toBe(0);
  expect(row.getAttribute("aria-controls")).toBe(inspector?.id);
  expect(row.getAttribute("aria-pressed")).toBe("false");
  expect(container.querySelector('a[href^="/govern/approvals/"]')).toBeNull();
  row.focus();
  await act(async () => row.click());
  expect(document.activeElement).toBe(row);
  expect(row.getAttribute("aria-pressed")).toBe("true");

  const [verification, reconciliation] = inspector!.querySelectorAll("dl + div section");
  expect(verification.textContent).toContain("pending_verification");
  expect(verification.textContent).toContain("Not recorded");
  expect(verification.querySelector("time")).toBeNull();
  expect(reconciliation.textContent).toContain("reconciled");
  expect(reconciliation.querySelector("time")?.dateTime).toBe(run.reconciledAt);
  expect([...inspector!.querySelectorAll("ol li strong")].map(stage => stage.textContent)).toEqual(["outcome", "reconciliation"]);
  expect([...inspector!.querySelectorAll("ol time")].map(stage => stage.getAttribute("datetime"))).toEqual(run.stages.map(stage => stage.enteredAt));
  expect(inspector!.textContent).toContain("readback recorded");
  expect(inspector!.textContent).toContain("The first 48 recorded transitions are shown.");
  expect(inspector!.querySelector('a[href="/govern/approvals/xpl_fixture"]')).toBeTruthy();

  await act(async () => button("Other Work").click());
  expect(row.getAttribute("aria-pressed")).toBe("false");
  expect(inspector!.textContent).toContain("No stage history was recorded.");
  expect(inspector!.textContent).toContain("No governed plan reference");
  expect(inspector!.querySelector("a")).toBeNull();
});

it("filters only the loaded records and distinguishes a filtered empty result from an authorized empty read", async () => {
  await render();
  expect(fetch).toHaveBeenCalledWith("/api/v1/continuity-console", {
    headers: { [BOARD_SCOPE_HEADER]: boardScopeKey(scope) }, cache: "no-store",
  });
  await act(async () => button("Private fixture Work").click());
  const input = container.querySelector<HTMLInputElement>('input[type="search"]')!;
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, "no local match");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(container.textContent).toContain("No shown records match this filter.");
  expect(container.textContent).toContain("Showing 0 of 1 recorded runs");
  expect(container.textContent).not.toContain("Private fixture Work");
  expect(container.querySelector('a[href^="/govern/approvals/"]')).toBeNull();
  await act(async () => button("Clear filter").click());
  expect(document.activeElement).toBe(input);
  expect(container.textContent).toContain("Private fixture Work");
  expect(fetch).toHaveBeenCalledTimes(1);

  data.runs = [];
  await act(async () => button("Refresh run evidence").click());
  expect(container.textContent).toContain("No recorded runs were found for your Work in this verified workspace.");
  expect(container.textContent).not.toContain("No shown records match this filter.");
});

it.each([
  [401, "Continuity access denied"],
  [403, "Continuity access denied"],
  [409, "Workspace changed"],
  [503, "Continuity evidence unavailable"],
] as const)("hides cached evidence after HTTP%s and displays %s", async (status, message) => {
  await render();
  await act(async () => button("Private fixture Work").click());
  const success = respond;
  respond = async () => Response.json({ data }, { status });
  await act(async () => button("Refresh run evidence").click());
  expect(container.textContent).toContain(message);
  expect(container.textContent).not.toContain("Private fixture Work");
  expect(container.textContent).not.toContain("recorded runs.");
  expect(container.querySelector('a[href^="/govern/approvals/"]')).toBeNull();
  expect(container.querySelector("button")?.textContent ?? "").toBe(status === 503 ? "Retry run evidence" : "");
  if (status === 503) {
    respond = success;
    await act(async () => button("Retry run evidence").click());
    expect(container.textContent).toContain("Private fixture Work");
    expect(container.textContent).not.toContain(message);
  }
});

it.each(["envelope", "evidence"] as const)("rejects mismatched %s scope without displaying records", async mismatch => {
  respond = async () => Response.json({
    scope: boardScopeKey(mismatch === "envelope" ? { ...scope, workspaceId: "other" } : scope),
    data: mismatch === "evidence" ? { ...data, scope: { ...data.scope, principalId: "other" } } : data,
  });
  await render();
  expect(container.textContent).toContain("Continuity evidence unavailable");
  expect(container.textContent).not.toContain("Private fixture Work");
  expect(container.querySelector("table")).toBeNull();
});
