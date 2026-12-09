// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig, type Cache } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AGENT_REGISTRY_VERSION } from "@spineworkspace/contracts";
import { boardScopeKey, type BoardScope } from "@/lib/board-scope";
import { AgentRegistryPanel } from "./agent-registry-panel";

const scope: BoardScope = { tenantId: "tenant-a", workspaceId: "workspace-a", userId: "actor-a" };
const evidence = {
  version: AGENT_REGISTRY_VERSION,
  observedAt: "2026-12-08T12:00:00.000Z",
  agents: [
    { id: "orchestrator", name: "Agent Orchestrator", type: "system", description: "Analyzes tasks and routes them to specialized agents.", inputs: ["objective", "context"] },
    { id: "research", name: "Research Agent", type: "general", description: "Gathers information.", inputs: ["objective"] },
  ],
};
let root: Root, container: HTMLDivElement, cache: Cache<unknown>, respond: () => Promise<Response>;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div"); document.body.appendChild(container);
  root = createRoot(container); cache = new Map();
  respond = async () => Response.json({ scope: boardScopeKey(scope), data: evidence });
  vi.stubGlobal("fetch", vi.fn(() => respond()));
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); });
async function render() {
  await act(async () => root.render(
    <SWRConfig value={{ provider: () => cache, dedupingInterval: 0 }}>
      <AgentRegistryPanel scope={boardScopeKey(scope)} />
    </SWRConfig>
  ));
}
it("shows the registered agent definitions with their inputs", async () => {
  await render();
  expect(container.textContent).toContain("Agent Orchestrator");
  expect(container.textContent).toContain("Research Agent");
  expect(container.textContent).toContain("objective, context");
  expect(container.textContent).toContain("Definitions, not live instances");
});
it("shows no definitions when the registry cannot be verified", async () => {
  respond = async () => Response.json({ error: "agent_registry_unavailable" }, { status: 503 });
  await render();
  expect(container.textContent).toContain("Agent registry unavailable");
  expect(container.textContent).not.toContain("Agent Orchestrator");
});
