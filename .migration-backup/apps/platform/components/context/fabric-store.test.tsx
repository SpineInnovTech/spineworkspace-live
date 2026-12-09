// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { BoardScopeProvider } from "@/lib/board-scope-context";
import { FabricStore } from "./fabric-store";

const { readGraph } = vi.hoisted(() => ({ readGraph: vi.fn() }));
vi.mock("./entity-graph", () => ({ useWorkspaceGraph: readGraph }));
afterEach(() => vi.unstubAllGlobals());

it("refreshes workspace evidence, shows bounded counts, and hides stale figures on denial", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  const mutate = vi.fn().mockResolvedValue(undefined);
  const scope = { tenantId: "tenant-a", workspaceId: "workspace-a", userId: "user-a" };
  const data = {
    observedAt: "2026-12-02T10:15:00.000Z", scope, truncated: true,
    nodes: [{ type: "account" }], edges: [],
  };
  const render = () => act(() => root.render(<BoardScopeProvider scope={scope}><FabricStore /></BoardScopeProvider>));
  try {
    readGraph.mockReturnValue({ data, mutate });
    render();
    expect(host.textContent).toContain("1 entity types · lower bound");
    expect(host.textContent).toContain("Structured data total not connected");
    expect(host.querySelector('a[href="/fabric/relationship-store"]')).not.toBeNull();
    act(() => host.querySelector("button")!.click());
    expect(mutate).toHaveBeenCalledOnce();

    readGraph.mockReturnValue({ data, mutate, error: new Error("denied") });
    render();
    expect(host.textContent).not.toContain("Observed from the Gateway");
    expect(host.textContent).not.toContain("1 entity types · lower bound");
    expect(host.textContent).toContain("One Access does not grant");
  } finally {
    act(() => root.unmount());
    host.remove();
  }
});
