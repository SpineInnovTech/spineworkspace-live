import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import type { Viewer } from "@/lib/server/viewer";

const { getViewer, readControlPlane, readOperator } = vi.hoisted(() => ({
  getViewer: vi.fn(),
  readControlPlane: vi.fn(() => ({ estate: "fixture" })),
  readOperator: vi.fn(),
}));
vi.mock("@/lib/server/viewer", () => ({ getViewer }));
vi.mock("@/lib/control-plane/estate", () => ({ readControlPlane }));
vi.mock("@/components/console/module-page", () => ({
  ConsolePage: ({ children }: { children: ReactNode }) => createElement("main", null, children),
}));
vi.mock("@/components/shell/session-recovery", () => ({
  SessionRecovery: () => createElement("p", null, "Verify your session to continue"),
}));
vi.mock("@/components/control-plane/control-plane-overview", () => ({
  ControlPlaneOverview: () => createElement("div", null, "Platform estate: workers, bindings, releases"),
}));
vi.mock("@/components/operations/operator-console", () => ({
  OperatorConsole: () => {
    readOperator();
    return createElement("div", null, "Operator estate: workers, environments, release units");
  },
}));

import ControlPlanePage from "./page";
import OperationsCenterPage from "../operations/center/page";

const viewer = (overrides: Partial<Viewer>): Viewer => ({
  userId: "fixture-user",
  tenantId: "fixture-tenant",
  workspaceId: "fixture-workspace",
  profile: "member",
  platformOwner: false,
  environment: "development",
  via: "session",
  ...overrides,
});

beforeEach(() => vi.clearAllMocks());

const render = async (page: () => Promise<ReactNode>) => renderToStaticMarkup(createElement("div", null, await page()));

it.each([
  ["control plane", ControlPlanePage, "Platform estate"],
  ["operations center", OperationsCenterPage, "Operator estate"],
])("keeps the %s closed to a customer organization's administrator and member", async (_name, page, estate) => {
  for (const profile of ["admin", "operator", "member"] as const) {
    getViewer.mockResolvedValue(viewer({ profile, platformOwner: false }));
    const html = await render(page);
    expect(html).toContain("available to platform operators only");
    expect(html).not.toContain(estate);
  }
  expect(readControlPlane).not.toHaveBeenCalled();
  expect(readOperator).not.toHaveBeenCalled();
});

it.each([
  ["control plane", ControlPlanePage, "Platform estate"],
  ["operations center", OperationsCenterPage, "Operator estate"],
])("shows the %s to a platform owner, and asks a signed-out visitor to sign in", async (_name, page, estate) => {
  getViewer.mockResolvedValue(viewer({ profile: "admin", platformOwner: true }));
  expect(await render(page)).toContain(estate);
  getViewer.mockResolvedValue(null);
  expect(await render(page)).toContain("Verify your session to continue");
});
