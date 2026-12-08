// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig, type Cache } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DATA_QUALITY_VERSION } from "@spineworkspace/contracts";
import { boardScopeKey, type BoardScope } from "@/lib/board-scope";
import { DataQualityPanel } from "./data-quality-panel";

const scope: BoardScope = { tenantId: "tenant-a", workspaceId: "workspace-a", userId: "actor-a" };
const evidence = {
  version: DATA_QUALITY_VERSION,
  scope: { tenantId: scope.tenantId, workspaceId: scope.workspaceId, principalId: scope.userId },
  observedAt: "2026-12-08T12:00:00.000Z",
  totals: { currentEntities: 12, retiredEntities: 3, intakeEvents: 40, evolvedEntities: 2, entitiesWithoutRelationships: 5 },
  latestIntakeAt: "2026-12-08T11:00:00.000Z",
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
      <DataQualityPanel scope={boardScopeKey(scope)} />
    </SWRConfig>
  ));
}
it("renders the canonical counts and the latest intake receipt", async () => {
  await render();
  expect(container.textContent).toContain("Current entities");
  expect(container.textContent).toContain("12");
  expect(container.textContent).toContain("Intake receipts");
  expect(container.textContent).toContain("40");
  expect(container.textContent).toContain("Latest intake receipt");
});
it("shows no counts when the owner cannot answer", async () => {
  respond = async () => Response.json({ error: "data_quality_unavailable" }, { status: 503 });
  await render();
  expect(container.textContent).toContain("Data quality unavailable");
  expect(container.textContent).not.toContain("Current entities");
});
