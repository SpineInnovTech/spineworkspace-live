// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig, type Cache } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AGENT_RUNTIME_STATUS_VERSION } from "@spineworkspace/contracts";
import { boardScopeKey, type BoardScope } from "@/lib/board-scope";
import { AgentRuntimePanel } from "./agent-runtime-panel";

const scope: BoardScope = { tenantId: "tenant-a", workspaceId: "workspace-a", userId: "actor-a" };
const evidence = {
  version: AGENT_RUNTIME_STATUS_VERSION,
  service: "iw-agent-runtime",
  environment: "production",
  state: "degraded" as const,
  observedAt: "2026-12-08T10:00:00.000Z",
  note: "Legacy Cloudflare Twin fallback.",
  checks: [
    { name: "INTELLIGENCE", state: "connected" },
    { name: "PIPELINE", state: "unreachable" },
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
      <AgentRuntimePanel scope={boardScopeKey(scope)} />
    </SWRConfig>
  ));
}
it("renders the runtime's own health map with raw check states and never upgrades them", async () => {
  await render();
  expect(container.textContent).toContain("iw-agent-runtime");
  expect(container.textContent).toContain("production");
  expect(container.textContent).toContain("degraded");
  expect(container.textContent).toContain("Legacy Cloudflare Twin fallback.");
  expect(container.textContent).toContain("INTELLIGENCE");
  expect(container.textContent).toContain("unreachable");
  expect(container.textContent).toContain("connected");
});
it("shows no health when the read cannot be verified", async () => {
  respond = async () => Response.json({ error: "agent_runtime_unavailable" }, { status: 503 });
  await render();
  expect(container.textContent).toContain("Agent Runtime unavailable");
  expect(container.textContent).not.toContain("iw-agent-runtime");
});
