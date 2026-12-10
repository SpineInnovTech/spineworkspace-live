// @vitest-environment jsdom

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const idle = {
  data: undefined,
  error: undefined,
  isLoading: true,
  isValidating: false,
  mutate: vi.fn(),
};

vi.mock("@/lib/board-client", () => ({
  useConnectionDetail: () => idle,
  useConfigVersion: () => idle,
  useConfigImpact: () => idle,
  useVersionAudit: () => idle,
  useBoardActor: () => idle,
  BoardApiError: class BoardApiError extends Error {},
}));

import { ConnectionDetail } from "./connection-detail";
import { VersionDetail } from "./version-detail";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

it("places a connection under the Integration Manager breadcrumb", async () => {
  await act(async () => {
    root.render(
      <ConnectionDetail connectionId="conn-1" scope="scope" canInspectSync={false} />
    );
  });
  expect([...container.querySelectorAll("h1")].map((node) => node.textContent)).toEqual([
    "Connection",
  ]);
  const breadcrumb = container.querySelector('nav[aria-label="Breadcrumb"]')?.textContent ?? "";
  expect(breadcrumb).toContain("Platform");
  expect(breadcrumb).toContain("Integration Manager");
});

it("places a configuration version under Workspace Drafts", async () => {
  await act(async () => {
    root.render(
      <VersionDetail
        versionId="ver-1"
        scope={{
          userId: "fixture-user",
          tenantId: "fixture-tenant",
          workspaceId: "fixture-workspace",
          permissions: [],
        }}
      />
    );
  });
  expect([...container.querySelectorAll("h1")].map((node) => node.textContent)).toEqual([
    "Configuration version",
  ]);
  const breadcrumb = container.querySelector('nav[aria-label="Breadcrumb"]');
  expect(breadcrumb?.textContent).toContain("Workspace Drafts");
  expect(breadcrumb?.querySelector('a[href="/configuration"]')?.textContent).toBe("Workspace Drafts");
});
