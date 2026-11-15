// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ConfigVersion } from "@/lib/server/board/types";

const scope = {
  userId: "fixture-user",
  tenantId: "fixture-tenant",
  workspaceId: "fixture-workspace",
  permissions: [] as string[],
};

const version: ConfigVersion = {
  id: "ver-1",
  tenantId: scope.tenantId,
  workspaceId: scope.workspaceId,
  version: 3,
  status: "validated",
  payload: {},
  payloadHash: "hash-fixture",
  validation: {
    valid: false,
    issues: [{ path: "routes.home", message: "The route is missing.", severity: "error" }],
    validatedAt: "2026-11-13T00:00:00Z",
    validatedBy: scope.userId,
  },
  observation: null,
  createdBy: scope.userId,
  createdAt: "2026-11-13T00:00:00Z",
  validatedAt: "2026-11-13T00:00:00Z",
  activatedAt: null,
  supersededAt: null,
  rollbackOf: null,
};

const ready = {
  data: undefined as unknown,
  error: undefined,
  isLoading: false,
  isValidating: false,
  mutate: vi.fn(),
};

vi.mock("@/lib/board-client", () => ({
  useConfigVersion: () => ({ ...ready, data: { version } }),
  useConfigImpact: () => ({ ...ready, error: new Error("not loaded") }),
  useVersionAudit: () => ({ ...ready, error: new Error("not loaded") }),
  useBoardActor: () => ({
    ...ready,
    data: {
      userId: scope.userId,
      tenantId: scope.tenantId,
      workspaceId: scope.workspaceId,
      role: "owner",
      profile: "platform-owner",
      via: "fixture",
      permissions: [],
      policyVersion: "fixture",
    },
  }),
  BoardApiError: class BoardApiError extends Error {},
  activateConfigVersion: vi.fn(),
  observeActiveConfig: vi.fn(),
  rollbackConfigVersion: vi.fn(),
  validateConfigVersion: vi.fn(),
}));

import { VersionDetail } from "./version-detail";

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

it("puts a validation issue on the console card", async () => {
  await act(async () => {
    root.render(<VersionDetail versionId="ver-1" scope={scope} />);
  });
  const issue = [...container.querySelectorAll("li")].find((node) =>
    node.textContent?.includes("routes.home")
  );
  expect(issue?.className).toContain("rounded-lg");
  expect(issue?.className).toContain("bg-card");
  expect(issue?.className).toContain("p-4");
  expect(issue?.className).not.toContain("bg-muted");
  const path = issue?.querySelector("span.font-mono");
  expect(path?.className).toContain("text-sm");
  expect(path?.className).toContain("leading-6");
  expect(path?.className).not.toContain("text-xs");
});
