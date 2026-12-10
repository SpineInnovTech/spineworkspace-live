// @vitest-environment jsdom

import { act } from "react";
import { createElement, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Viewer } from "@/lib/server/viewer";

const { getViewer } = vi.hoisted(() => ({ getViewer: vi.fn() }));

vi.mock("@/lib/server/viewer", () => ({ getViewer }));
vi.mock("@/components/board/configuration-board", () => ({
  ConfigurationBoard: () => createElement("p", null, "Workspace drafts"),
}));
vi.mock("@/components/shell/session-recovery", () => ({
  SessionRecovery: () => createElement("p", null, "Verify your session to continue"),
}));

import ConfigurationPage from "./page";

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

async function render() {
  const page = await ConfigurationPage();
  await act(async () => {
    root.render(page as ReactNode);
  });
}

it("uses the Configuration Manager frame heading for workspace drafts", async () => {
  await render();
  expect([...container.querySelectorAll("h1")].map((node) => node.textContent)).toEqual([
    "Configuration Manager",
  ]);
  const frame = container.querySelector('[data-uxpilot-frame="PLT-CFG-001"]');
  expect(frame).not.toBeNull();
  const breadcrumb = container.querySelector('nav[aria-label="Breadcrumb"]')?.textContent ?? "";
  expect(breadcrumb).toContain("Platform");
  expect(breadcrumb).toContain("Configuration");
  expect(breadcrumb).toContain("Workspace Drafts");
  expect(container.textContent).toContain("Workspace drafts");
});

it("keeps the sign-in recovery outside the console frame", async () => {
  getViewer.mockResolvedValue(null);
  await render();
  expect(container.textContent).toContain("Verify your session to continue");
  expect(container.querySelector("h1")).toBeNull();
});
