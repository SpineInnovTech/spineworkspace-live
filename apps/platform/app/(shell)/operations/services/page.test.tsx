import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import type { Viewer } from "@/lib/server/viewer";
import { SERVICE_INVENTORY, summariseServices } from "@/lib/services/service-inventory";

const { getViewer } = vi.hoisted(() => ({ getViewer: vi.fn() }));
vi.mock("@/lib/server/viewer", () => ({ getViewer }));
vi.mock("@/components/console/module-page", () => ({
  ConsolePage: ({ actions, children }: { actions?: ReactNode; children: ReactNode }) =>
    createElement("main", null, actions, children),
}));
vi.mock("@/components/shell/session-recovery", () => ({
  SessionRecovery: () => createElement("p", null, "Verify your session to continue"),
}));

import ServiceManagerPage from "./page";

const viewer: Viewer = {
  userId: "fixture-user",
  tenantId: "fixture-tenant",
  workspaceId: "fixture-workspace",
  profile: "admin",
  platformOwner: true,
  environment: "development",
  via: "session",
};

beforeEach(() => {
  vi.clearAllMocks();
  getViewer.mockResolvedValue(viewer);
});

it("lists the services the repository deploys, from the generated inventory", async () => {
  const html = renderToStaticMarkup(await ServiceManagerPage({ searchParams: Promise.resolve({}) }));
  const summary = summariseServices();
  expect(html).toContain(String(summary.total));
  expect(html).toContain(String(summary.releaseUnits));
  expect(html).toContain("spineworkspace-gateway");
  expect(html).toContain("services/gateway");
  expect(html).toContain("Release unit");
  expect(html).toContain("Bitbucket Pipelines");
  expect(html).toContain("/api/v1/operations/services");
  expect(html).toContain('href="/operations/services?service=gateway"');
  for (const service of SERVICE_INVENTORY.services.slice(0, 3)) expect(html).toContain(service.worker);
});

it("claims no runtime state and offers no action that cannot act", async () => {
  const html = renderToStaticMarkup(await ServiceManagerPage({ searchParams: Promise.resolve({}) }));
  expect(html).toContain("Unverified");
  expect(html).not.toMatch(/>\s*(Healthy|Running|Deployed|Live)\s*</);
  expect(html).not.toContain("<button");
  expect(html).toContain("will not guess them");
});

it("refuses a member the internal infrastructure view", async () => {
  getViewer.mockResolvedValue({ ...viewer, profile: "member", platformOwner: false });
  const html = renderToStaticMarkup(await ServiceManagerPage({ searchParams: Promise.resolve({}) }));
  expect(html).toContain("available to platform administrators only");
  expect(html).not.toContain("spineworkspace-gateway");
  expect(html).not.toContain("services/gateway");
  const detail = renderToStaticMarkup(await ServiceManagerPage({ searchParams: Promise.resolve({ service: "gateway" }) }));
  expect(detail).not.toContain("services/gateway");
  expect(detail).not.toContain("PLT-SVC-002");
});

it("shows one service's declared evidence without fabricated runtime facts", async () => {
  const html = renderToStaticMarkup(await ServiceManagerPage({ searchParams: Promise.resolve({ service: "gateway" }) }));
  expect(html).toContain('data-uxpilot-frame="PLT-SVC-002"');
  expect(html).toContain("services/gateway/wrangler.toml");
  expect(html).toContain("Not observed");
  expect(html).not.toContain("spineworkspace-agent-registry");
  expect(html).not.toContain(SERVICE_INVENTORY.services.find(({ id }) => id === "gateway")!.accountId!);
  expect(html).not.toMatch(/>\s*(Healthy|Running|Deployed|Live)\s*</);
});

it.each([{ service: "missing-service" }, { service: ["gateway", "admin"] }])("recovers from an invalid selection: $service", async ({ service }) => {
  const html = renderToStaticMarkup(await ServiceManagerPage({ searchParams: Promise.resolve({ service }) }));
  expect(html).toContain("Service not found");
  expect(html).toContain('href="/operations/services"');
  expect(html).not.toContain("services/gateway");
});

it("asks for a verified session before showing anything", async () => {
  getViewer.mockResolvedValue(null);
  expect(renderToStaticMarkup(await ServiceManagerPage({ searchParams: Promise.resolve({}) }))).toContain("Verify your session to continue");
});
