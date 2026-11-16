import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import type { Viewer } from "@/lib/server/viewer";
import { boardScopeKey } from "@/lib/board-scope";

const { getViewer, readScope } = vi.hoisted(() => ({
  getViewer: vi.fn(),
  readScope: vi.fn(),
}));
vi.mock("@/lib/server/viewer", () => ({ getViewer }));
vi.mock("@/components/console/module-page", () => ({
  ConsolePage: ({ children }: { children: ReactNode }) => createElement("main", null, children),
}));
vi.mock("@/components/shell/session-recovery", () => ({
  SessionRecovery: () => createElement("p", null, "Verify your session to continue"),
}));
vi.mock("@/components/console/configure-panels", () => ({
  RoutesPanel: ({ scope }: { scope: string }) => {
    readScope(scope);
    return createElement("div", null, "Gateway route catalogue");
  },
}));
vi.mock("@spineworkspace/design-system/primitives", () => {
  const panel = ({ title, children }: { title: string; children: ReactNode }) =>
    createElement("section", null, createElement("h2", null, title), children);
  return { Banner: panel, Panel: panel };
});

import ApiReferencePage from "./page";

const viewer: Viewer = {
  userId: "fixture-user",
  tenantId: "fixture-tenant",
  workspaceId: "fixture-workspace",
  profile: "integrator",
  platformOwner: false,
  environment: "development",
  via: "session",
};
beforeEach(() => {
  vi.clearAllMocks();
  getViewer.mockResolvedValue(viewer);
});

it("uses the verified viewer's Gateway catalogue and supported session contract", async () => {
  const html = renderToStaticMarkup(await ApiReferencePage());
  expect(readScope).toHaveBeenCalledWith(boardScopeKey(viewer));
  expect(html).toContain("Gateway route catalogue");
  expect(html).toContain("/api/v1/platform/openapi.json");
  expect(html).toContain("verified session");
  expect(html).not.toMatch(/x-api-key|INTELLIGENCE_URL|Everything the platform exposes/);
});

it("does not mount the catalogue if the session can no longer be verified", async () => {
  getViewer.mockResolvedValue(null);
  expect(renderToStaticMarkup(await ApiReferencePage())).toContain("Verify your session");
  expect(readScope).not.toHaveBeenCalled();
});

it("does not offer a guest a workspace catalogue read", async () => {
  getViewer.mockResolvedValue({ ...viewer, profile: "guest" });
  expect(renderToStaticMarkup(await ApiReferencePage())).toContain("Workspace access needed");
  expect(readScope).not.toHaveBeenCalled();
});

it("changes the catalogue partition when the verified workspace changes", async () => {
  renderToStaticMarkup(await ApiReferencePage());
  const next = { ...viewer, workspaceId: "second-workspace" };
  getViewer.mockResolvedValue(next);
  renderToStaticMarkup(await ApiReferencePage());
  expect(readScope).toHaveBeenNthCalledWith(1, boardScopeKey(viewer));
  expect(readScope).toHaveBeenNthCalledWith(2, boardScopeKey(next));
});
