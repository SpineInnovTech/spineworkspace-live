// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig, type Cache } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DEFAULT_WORKSPACE_INTELLIGENCE_POLICY, type IntelligenceConsoleEvidence } from "@spineworkspace/contracts";
import { boardScopeKey, type BoardScope } from "@/lib/board-scope";
import { BoardScopeProvider } from "@/lib/board-scope-context";
import { IntelligenceConsole } from "./intelligence-console";
const scope: BoardScope = { tenantId: "tenant-a", workspaceId: "workspace-a", userId: "actor-a" };
type Mode = Parameters<typeof IntelligenceConsole>[0]["mode"];
let root: Root, container: HTMLDivElement, cache: Cache<unknown>, data: IntelligenceConsoleEvidence, respond: (path: string, init?: RequestInit) => Promise<Response>;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true); container = document.createElement("div"); document.body.appendChild(container); root = createRoot(container); cache = new Map();
  data = { version: "intelligence-console.v1", scope: { tenantId: scope.tenantId, workspaceId: scope.workspaceId, principalId: scope.userId }, observedAt: "2026-11-10T12:00:00Z", control: { revision: 0, updatedAt: null, updatedBy: null, policy: structuredClone(DEFAULT_WORKSPACE_INTELLIGENCE_POLICY) }, catalogState: "loaded", routes: [{ id: "fixture:model", provider: "Fixture provider", model: "Private fixture model", contextWindow: 8000, admitted: false }], routesTruncated: false, memoryProvider: { id: "supermemory", configured: true, scope: "tenant_workspace_user", canonicalAuthority: false }, previews: [] };
  respond = async () => Response.json({ scope: boardScopeKey(scope), data }); vi.stubGlobal("fetch", vi.fn((path: string, init?: RequestInit) => respond(path, init)));
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); });
async function render(mode: Mode = "routing", nextScope = scope, canManage = true) { await act(async () => root.render(<SWRConfig value={{ provider: () => cache, dedupingInterval: 0 }}><BoardScopeProvider scope={nextScope}><IntelligenceConsole mode={mode} canManage={canManage} /></BoardScopeProvider></SWRConfig>)); }
function button(text: string) { const found = [...container.querySelectorAll("button")].find(item => item.textContent?.includes(text)); if (!found) throw new Error(`Missing ${text}`); return found; }
it("uses the console body while intelligence evidence is loading", async () => {
  respond = () => new Promise(() => {});
  await render();
  const status = container.querySelector('[role="status"]');
  expect(status?.textContent).toContain("Reading workspace intelligence");
  expect(status?.className).toContain("text-sm");
  expect(status?.className).toContain("leading-6");
});
it("uses the console body when the model catalog is unavailable", async () => {
  data.catalogState = "unavailable";
  await render("routing");
  const alert = container.querySelector('[role="alert"]');
  expect(alert?.textContent).toContain("model catalog is unavailable");
  expect(alert?.className).toContain("text-sm");
  expect(alert?.className).toContain("leading-6");
  const routeLabel = [...container.querySelectorAll("label")].find((item) => item.textContent?.includes("Allow admitted model routes"));
  expect(routeLabel?.className).toContain("text-sm");
  expect(routeLabel?.className).toContain("leading-6");
});
it("uses the console body for a model route admission", async () => {
  await render("routing");
  const admission = [...container.querySelectorAll("div")].find((node) => node.textContent === "Blocked by current policy");
  expect(admission?.className).toContain("text-sm");
  expect(admission?.className).toContain("leading-6");
  expect(admission?.className).not.toContain("text-xs");
});
it("uses the panel title for memory records", async () => {
  await render("memory");
  const memory = [...container.querySelectorAll("strong")].find((item) => item.textContent === "Supermemory");
  expect(memory?.className).toContain("font-semibold");
  expect(memory?.className).toContain("tracking-tight");
});
it.each(["routing", "memory"] as const)("renders usable %s controls backed by owner evidence", async mode => {
  await render(mode); expect(container.textContent).toContain("Intelligence owner"); expect(container.textContent).not.toContain("evidence unavailable");
  const intelligenceView = container.querySelector('[aria-label="Intelligence controls"] [aria-current="page"]');
  const labels = { routing: "Model routing", memory: "Memory providers" };
  expect(intelligenceView?.textContent).toBe(labels[mode]);
  expect(intelligenceView?.className).toContain("bg-primary");
  expect(container.querySelectorAll("input, select").length).toBeGreaterThan(0);
});
it("requires independent changed-policy GET before confirming save", async () => {
  await render(); await act(async () => container.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click());
  const methods: string[] = []; respond = async (_path, init) => { methods.push(init?.method ?? "GET"); if (init?.method === "PUT") { const input = JSON.parse(String(init.body)); data.control = { revision: 1, updatedAt: "2026-11-10T12:01:00Z", updatedBy: scope.userId, policy: input.policy }; return Response.json({ scope: boardScopeKey(scope), accepted: true, revision: 1 }); } return Response.json({ scope: boardScopeKey(scope), data }); };
  await act(async () => button("Save workspace settings").click()); expect(methods).toEqual(["PUT", "GET"]); expect(container.textContent).toContain("independently verified"); expect(data.control.policy.routing.enabled).toBe(true);
});
it("does not claim a save when an acknowledgement has no changed owner readback", async () => {
  await render(); respond = async (_path, init) => init?.method === "PUT" ? Response.json({ accepted: true, revision: 1 }) : Response.json({ scope: boardScopeKey(scope), data });
  await act(async () => button("Save workspace settings").click()); expect(container.textContent).toContain("could not be confirmed"); expect(container.textContent).not.toContain("were independently verified");
});
it("shows administrator controls as read-only for a member", async () => { await render("memory", scope, false); expect(container.querySelector("select")?.disabled).toBe(true); expect(container.textContent).not.toContain("Save workspace settings"); });
it.each([401, 403, 409, 503])("hides prior settings and routes after HTTP%s", async status => {
  await render(); expect(container.textContent).toContain("Private fixture model"); respond = async () => Response.json({}, { status }); await act(async () => button("Refresh intelligence").click());
  expect(container.textContent).toContain("Intelligence evidence unavailable"); expect(container.textContent).not.toContain("Private fixture model"); expect(container.querySelector("input")).toBeNull();
});
it.each(["tenantId", "workspaceId", "userId"] as const)("clears private data when %s changes", async field => {
  await render(); respond = () => new Promise(() => {}); await render("routing", { ...scope, [field]: "other" }); expect(container.textContent).not.toContain("Private fixture model");
});
