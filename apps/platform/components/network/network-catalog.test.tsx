// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it } from "vitest";
import { NetworkCatalog } from "./network-catalog";

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

it("shows the 100 managed connectors on the Connect surface", async () => {
  await act(async () => {
    root.render(<NetworkCatalog />);
  });
  expect(container.textContent).toContain("100 connectors");
  expect(container.textContent).toContain("100 managed");
  expect(container.textContent).toContain("Salesforce");
  expect(container.textContent).toContain("Microsoft 365");
});
