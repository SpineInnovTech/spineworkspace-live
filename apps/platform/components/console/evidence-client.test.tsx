// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { EvidenceStatus } from "./evidence-client";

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

it("puts the evidence loading note on the console card", async () => {
  await act(async () => {
    root.render(<EvidenceStatus error={undefined} loading />);
  });
  const status = container.querySelector("[role='status']");
  expect(status?.className).toContain("rounded-lg");
  expect(status?.className).toContain("bg-card");
  expect(status?.className).toContain("p-4");
  expect(status?.className).not.toContain("bg-muted");
  expect(status?.textContent).toBe("Reading workspace evidence…");
});
