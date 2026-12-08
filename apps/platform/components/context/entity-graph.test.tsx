// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig, type Cache } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ContextGraphEvidence } from "@spineworkspace/contracts";
import { boardScopeKey, type BoardScope } from "@/lib/board-scope";
import { BoardScopeProvider } from "@/lib/board-scope-context";
import { EntityGraph } from "./entity-graph";
const scope: BoardScope = { tenantId: "tenant-a", workspaceId: "workspace-a", userId: "actor-a" };
const node = (id: string) => ({ id, label: `Private fixture ${id}`, type: "Account", version: 1, source: "fixture", admittedAt: "2026-11-10T12:00:00Z", evidenceRef: `intake:${"a".repeat(64)}` });
let root: Root, container: HTMLDivElement, cache: Cache<unknown>, data: ContextGraphEvidence, respond: () => Promise<Response>;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true); container = document.createElement("div"); document.body.appendChild(container); root = createRoot(container); cache = new Map();
  data = { version: "context-graph.v1", scope: { tenantId: scope.tenantId, workspaceId: scope.workspaceId, principalId: scope.userId }, observedAt: "2026-11-10T12:00:00Z", nodes: [node("a"), node("b")], edges: [{ id: "edge", from: "a", to: "b", relation: "depends_on", observedAt: "2026-11-10T12:00:00Z" }], truncated: false };
  respond = async () => Response.json({ scope: boardScopeKey(scope), data }); vi.stubGlobal("fetch", vi.fn(() => respond()));
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); });
async function render(nextScope = scope) { await act(async () => root.render(<SWRConfig value={{ provider: () => cache, dedupingInterval: 0 }}><BoardScopeProvider scope={nextScope}><EntityGraph /></BoardScopeProvider></SWRConfig>)); }
function button(text: string) { const found = [...container.querySelectorAll("button")].find(item => item.textContent?.includes(text)); if (!found) throw new Error(`Missing ${text}`); return found; }
it("lets the viewer select a node, inspect real directed links and follow its neighbor", async () => {
  await render();
  const entity = button("Private fixture a");
  const title = entity.querySelector("strong");
  expect(entity.className).toContain("rounded-lg");
  expect(entity.className).toContain("shadow-sm");
  expect(title?.className).toContain("text-sm");
  expect(title?.className).toContain("font-semibold");
  expect(title?.className).toContain("leading-6");
  expect(title?.className).toContain("group-aria-pressed:text-background");
  await act(async () => entity.click());
  const diagram = container.querySelector('svg[role="img"]');
  const diagramClass = diagram?.getAttribute("class") ?? "";
  expect(diagram).toBeTruthy();
  expect(diagramClass).toContain("rounded-lg");
  expect(diagramClass).toContain("border-border");
  expect(diagramClass).not.toContain("rounded-md");
  expect(container.textContent).toContain("a → depends_on → Private fixture b"); expect(container.textContent).toContain("Evidence reference");
  await act(async () => button("Inspect Private fixture b").click()); expect(container.textContent).toContain("Private fixture b: relationships");
});
it("opens the selected admitted record's canonical source payload", async () => {
  const record = {
    version: "workspace-entity.v1",
    scope: { tenantId: scope.tenantId, workspaceId: scope.workspaceId, principalId: scope.userId },
    observedAt: "2026-11-10T12:00:00Z",
    requestedRef: "a",
    entity: { ...node("a"), data: { name: "Fixture payload" } },
  };
  vi.stubGlobal("fetch", vi.fn((url: string) => Promise.resolve(
    String(url).includes("/api/v1/context-graph/entity")
      ? Response.json({ scope: boardScopeKey(scope), data: record })
      : Response.json({ scope: boardScopeKey(scope), data })
  )));
  await render();
  await act(async () => button("Private fixture a").click());
  await act(async () => button("Open canonical record").click());
  expect(container.textContent).toContain("Fixture payload");
  expect(container.textContent).toContain("Admitted record a");
  expect(container.querySelector('pre[aria-label="Canonical record payload"]')).toBeTruthy();
});
it.each([401, 403, 409, 503])("hides the previous graph after HTTP %s refresh failure", async status => {
  await render(); await act(async () => button("Private fixture a").click()); respond = async () => Response.json({ error: "unavailable" }, { status });
  await act(async () => button("Refresh graph").click()); expect(container.textContent).toContain("Entity graph unavailable"); expect(container.textContent).not.toContain("Private fixture"); expect(container.querySelector('svg[role="img"]')).toBeNull();
});
it.each(["tenantId", "workspaceId", "userId"] as const)("clears nodes and selection when %s changes", async field => {
  await render(); await act(async () => button("Private fixture a").click()); respond = () => new Promise(() => {}); await render({ ...scope, [field]: "other" });
  expect(container.textContent).not.toContain("Private fixture"); expect(container.querySelector('svg[role="img"]')).toBeNull();
});
it("distinguishes a verified empty admission graph from unavailable owner evidence", async () => {
  data.nodes = []; data.edges = []; await render(); expect(container.textContent).toContain("No current canonical records have workspace admission evidence"); expect(container.textContent).not.toContain("Entity graph unavailable");
});
