// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { TwinContextPicker } from "./twin-context-picker";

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

it("puts business context selection on the console card", async () => {
  await act(async () => {
    root.render(<TwinContextPicker value={null} onChange={() => undefined} disabled={false} />);
  });
  const picker = container.querySelector("details");
  expect(picker?.className).toContain("rounded-lg");
  expect(picker?.className).toContain("bg-card");
  expect(picker?.className).toContain("p-4");
  expect(picker?.className).not.toContain("bg-muted");
  expect(picker?.textContent).toContain("Choose business context");
});
