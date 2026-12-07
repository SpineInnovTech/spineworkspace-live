import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { boardScopeKey } from "@/lib/board-scope";
import type { Viewer } from "@/lib/server/viewer";
const { getViewer, captured } = vi.hoisted(() => ({
  getViewer: vi.fn(),
  captured: { scope: "", reference: "", showCapabilityNavigation: false },
}));
vi.mock("@/lib/server/viewer", () => ({ getViewer }));
vi.mock("@/lib/host-projections", () => ({ getHostRegistry: () => ({ hosts: {} }) }));
vi.mock("@/components/integration-manager/source-panel", () => ({
  SourcePanel: ({ scope }: { scope: string }) => {
    captured.scope = scope;
    return createElement("div", null, "Host owner read");
  },
}));
vi.mock("@/components/board/connection-detail", () => ({
  ConnectionDetail: ({ scope, connectionId, showCapabilityNavigation }: { scope: string; connectionId: string; showCapabilityNavigation: boolean }) => {
    captured.scope = scope;
    captured.reference = connectionId;
    captured.showCapabilityNavigation = showCapabilityNavigation;
    return createElement("div", null, "Connection owner read");
  },
}));
import HostsPage from "./hosts/page";
import ConnectionPage from "./connections/[id]/page";
const viewer: Viewer = {
  userId: "actor:fixture",
  tenantId: "tenant:fixture",
  workspaceId: "workspace:fixture",
  profile: "admin",
  environment: "development",
  platformOwner: false,
  via: "session",
};
beforeEach(() => {
  getViewer.mockResolvedValue(viewer);
  captured.scope = "";
  captured.reference = "";
  captured.showCapabilityNavigation = false;
});
afterEach(() => vi.unstubAllEnvs());
it.each(["development", "production"] as const)(
  "supplies the exact Board owner scope for hosts in %s",
  async (environment) => {
    getViewer.mockResolvedValue({ ...viewer, environment });
    renderToStaticMarkup(await HostsPage());
    expect(captured.scope).toBe(boardScopeKey(viewer));
    expect(JSON.parse(decodeURIComponent(captured.scope))).toEqual([
      viewer.tenantId,
      viewer.workspaceId,
      viewer.userId,
    ]);
  }
);
it.each([["admin", true], ["member", false]] as const)("uses the verified %s scope and catalog visibility", async (profile, visible) => {
  getViewer.mockResolvedValue({ ...viewer, profile });
  renderToStaticMarkup(
    await ConnectionPage({ params: Promise.resolve({ id: "connection-fixture" }) })
  );
  expect(captured.scope).toBe(boardScopeKey(viewer));
  expect(captured.reference).toBe("connection-fixture");
  expect(captured.showCapabilityNavigation).toBe(visible);
});
it.each([
  HostsPage,
  () => ConnectionPage({ params: Promise.resolve({ id: "connection-fixture" }) }),
])("does not render an owner read after session verification fails", async (page) => {
  vi.stubEnv("ONE_ACCESS_LOGIN_URL", "https://app.fixture.example/login");
  getViewer.mockResolvedValue(null);
  const html = renderToStaticMarkup(await page());
  expect(html).toContain("We couldn’t verify your session");
  expect(captured.scope).toBe("");
});
