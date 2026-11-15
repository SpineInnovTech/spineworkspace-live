// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ApprovalWorkReadback } from "./approval-work-readback";

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", vi.fn(() => new Promise(() => undefined)));
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

it("puts saved Work verification on the console card", async () => {
  await act(async () => {
    root.render(
      <ApprovalWorkReadback
        scope={{ tenantId: "tenant-a", workspaceId: "workspace-a", userId: "actor-a" }}
        reference={{ planId: "plan-a", workId: "work-a" }}
      />
    );
  });
  const status = container.querySelector("[role='status']");
  expect(status?.className).toContain("rounded-lg");
  expect(status?.className).toContain("bg-card");
  expect(status?.className).toContain("p-4");
  expect(status?.className).not.toContain("bg-muted");
  expect(status?.textContent).toBe("Verifying saved Work context…");
});
