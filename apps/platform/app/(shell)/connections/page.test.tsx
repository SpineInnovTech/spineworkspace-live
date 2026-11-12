import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { boardScopeKey } from "@/lib/board-scope";
import type { Viewer } from "@/lib/server/viewer";

const { getViewer, captured } = vi.hoisted(() => ({
  getViewer: vi.fn(),
  captured: { registryScope: "", sourceScope: "" },
}));
vi.mock("@/lib/server/viewer", () => ({ getViewer }));
vi.mock("@/components/integration-manager/connection-registry", () => ({
  ConnectionRegistry: ({ scope }: { scope: string }) => {
    captured.registryScope = scope;
    return createElement("div", null, "Registry read");
  },
}));
vi.mock("@/components/integration-manager/source-panel", () => ({
  SourcePanel: ({ scope, surfaceId }: { scope: string; surfaceId: string }) => {
    captured.sourceScope = `${surfaceId}:${scope}`;
    return createElement("div", null, "Marketplace read");
  },
}));
import ConnectionsPage from "./page";

const viewer: Viewer = {
  userId: "actor:fixture",
  tenantId: "tenant:fixture",
  workspaceId: "workspace:fixture",
  profile: "member",
  environment: "production",
  platformOwner: false,
  via: "session",
};
beforeEach(() => {
  getViewer.mockResolvedValue(viewer);
  captured.registryScope = "";
  captured.sourceScope = "";
});
afterEach(() => vi.unstubAllEnvs());

it("reads the unified registry and the marketplace report with the exact owner scope", async () => {
  const html = renderToStaticMarkup(await ConnectionsPage());
  expect(captured.registryScope).toBe(boardScopeKey(viewer));
  expect(captured.sourceScope).toBe(`connections:${boardScopeKey(viewer)}`);
  expect(html).toContain("Registry read");
  expect(html).toContain("Marketplace read");
});

it("does not read the registry for a guest", async () => {
  getViewer.mockResolvedValue({ ...viewer, profile: "guest" });
  renderToStaticMarkup(await ConnectionsPage());
  expect(captured.registryScope).toBe("");
});

it("does not read anything after session verification fails", async () => {
  vi.stubEnv("ONE_ACCESS_LOGIN_URL", "https://app.fixture.example/login");
  getViewer.mockResolvedValue(null);
  const html = renderToStaticMarkup(await ConnectionsPage());
  expect(html).toContain("We couldn’t verify your session");
  expect(captured.registryScope).toBe("");
  expect(captured.sourceScope).toBe("");
});
