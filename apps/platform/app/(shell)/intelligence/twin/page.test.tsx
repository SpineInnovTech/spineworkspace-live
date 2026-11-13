// @vitest-environment jsdom

import { act } from "react";
import { createElement, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Viewer } from "@/lib/server/viewer";

const { getViewer } = vi.hoisted(() => ({ getViewer: vi.fn() }));

vi.mock("@/lib/server/viewer", () => ({
  getViewer,
  canReadConsoleData: (viewer: { profile: string }) => viewer.profile !== "guest",
}));
vi.mock("@/components/twin/hubspot-work-readback", () => ({ HubSpotWorkReadback: () => null }));
vi.mock("@/components/twin/approval-work-readback", () => ({ ApprovalWorkReadback: () => null }));
vi.mock("@/components/twin/personal-intake-readback", () => ({ PersonalIntakeReadback: () => null }));
vi.mock("@/components/access/domain-roles", () => ({ DomainRoles: () => null }));
vi.mock("@/components/twin/workspace-twin-home", () => ({
  WorkspaceTwinHome: ({ links }: { links: Array<{ label: string; href: string }> }) =>
    createElement("ul", null, links.map((link) => createElement("li", { key: link.href }, link.label))),
}));
vi.mock("@/components/shell/session-recovery", () => ({
  SessionRecovery: () => createElement("p", null, "Verify your session to continue"),
}));

import TwinPage from "./page";

const viewer: Viewer = {
  userId: "fixture-user",
  tenantId: "fixture-tenant",
  workspaceId: "fixture-workspace",
  profile: "admin",
  platformOwner: false,
  environment: "development",
  via: "session",
};

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  getViewer.mockReset();
  getViewer.mockResolvedValue(viewer);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

async function render(search: Record<string, string | undefined> = {}) {
  const page = await TwinPage({ searchParams: Promise.resolve(search) });
  await act(async () => {
    root.render(page as ReactNode);
  });
}

it("uses one console heading for Twin Home", async () => {
  await render();
  const headings = [...container.querySelectorAll("h1")].map((node) => node.textContent);
  expect(headings).toEqual(["Twin Home"]);
  expect(container.querySelector('nav[aria-label="Breadcrumb"]')?.textContent).toContain("Intelligence");
  expect(container.textContent).toContain("Integration Manager");
  expect(container.textContent).not.toContain("Platform /");
});

it("keeps the sign-in recovery outside the console frame", async () => {
  getViewer.mockResolvedValue(null);
  await render();
  expect(container.textContent).toContain("Verify your session to continue");
  expect(container.querySelector("h1")).toBeNull();
});
