// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig, type Cache } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { boardScopeKey, type BoardScope } from "@/lib/board-scope";
import { SdkVersionsPanel } from "./sdk-versions-panel";

const scope: BoardScope = { tenantId: "tenant-a", workspaceId: "workspace-a", userId: "actor-a" };
const publication = {
  packageName: "@integratewise/sdk",
  latest: "1.2.1",
  modifiedAt: "2026-12-08T09:00:00.000Z",
  versions: [
    { version: "1.2.1", publishedAt: "2026-12-08T09:00:00.000Z" },
    { version: "1.2.0", publishedAt: "2026-12-01T00:00:00.000Z" },
  ],
};
let root: Root, container: HTMLDivElement, cache: Cache<unknown>, respond: () => Promise<Response>;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div"); document.body.appendChild(container);
  root = createRoot(container); cache = new Map();
  respond = async () => Response.json({ scope: "sdk", data: publication });
  vi.stubGlobal("fetch", vi.fn(() => respond()));
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); });
async function render() {
  await act(async () => root.render(
    <SWRConfig value={{ provider: () => cache, dedupingInterval: 0 }}>
      <SdkVersionsPanel scope={boardScopeKey(scope)} />
    </SWRConfig>
  ));
}
it("shows the published versions from the registry", async () => {
  await render();
  expect(container.textContent).toContain("@integratewise/sdk");
  expect(container.textContent).toContain("1.2.1");
  expect(container.textContent).toContain("1.2.0");
  expect(container.textContent).toContain("latest");
});
it("shows no version when the registry cannot be read", async () => {
  respond = async () => Response.json({ error: "sdk_registry_unavailable" }, { status: 503 });
  await render();
  expect(container.textContent).toContain("SDK registry unavailable");
  expect(container.textContent).not.toContain("1.2.1");
});
