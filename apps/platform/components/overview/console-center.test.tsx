// @vitest-environment jsdom

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it } from "vitest";
import { ConsoleCenter } from "./console-center";

let root: Root;
let host: HTMLDivElement;

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

it("opens the center on workspace status instead of a connect prompt", () => {
  act(() => {
    root.render(<ConsoleCenter readiness={<p>Readiness</p>} />);
  });

  expect(host.textContent).toContain("Workspace scope unavailable");
  expect(host.textContent).toContain("Readiness");
  expect(host.textContent).toContain("Workspace required");
  expect(host.textContent).not.toContain("Connect your tools");
});
