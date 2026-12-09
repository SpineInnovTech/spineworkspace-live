// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig, type Cache } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { boardScopeKey, type BoardScope } from "@/lib/board-scope";
import { DistributionPanel } from "./distribution-panel";

const scope: BoardScope = { tenantId: "tenant-a", workspaceId: "workspace-a", userId: "actor-a" };
const catalog = {
  endpoint: "https://mcp.spineworkspace.com/mcp",
  transport: "streamable-http",
  authorization: "oauth",
  packages: [
    { id: "spine-network-chatgpt", name: "Spine Network for ChatGPT", hostId: "chatgpt", surface: "ChatGPT", setup: "manual", manifest: "distribution/chatgpt/package.json", artifacts: [] },
    { id: "spine-network-cursor", name: "Spine Network for Cursor", hostId: "cursor", surface: "Cursor", setup: "config", manifest: "distribution/cursor/package.json", artifacts: ["distribution/cursor/mcp.json"] },
  ],
};
let root: Root, container: HTMLDivElement, cache: Cache<unknown>, respond: () => Promise<Response>;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div"); document.body.appendChild(container);
  root = createRoot(container); cache = new Map();
  respond = async () => Response.json({ scope: "distribution", data: catalog });
  vi.stubGlobal("fetch", vi.fn(() => respond()));
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); });
async function render() {
  await act(async () => root.render(
    <SWRConfig value={{ provider: () => cache, dedupingInterval: 0 }}>
      <DistributionPanel scope={boardScopeKey(scope)} />
    </SWRConfig>
  ));
}
it("lists the host distribution packages with honest discovery wording", async () => {
  await render();
  expect(container.textContent).toContain("Spine Network for ChatGPT");
  expect(container.textContent).toContain("Spine Network for Cursor");
  expect(container.textContent).toContain("distribution/chatgpt/package.json");
  expect(container.textContent).toContain("Discovery, not verification");
});
it("shows no package state when the catalog cannot be read", async () => {
  respond = async () => Response.json({ error: "distribution_catalog_unavailable" }, { status: 503 });
  await render();
  expect(container.textContent).toContain("Distribution catalog unavailable");
  expect(container.textContent).not.toContain("Spine Network for ChatGPT");
});
