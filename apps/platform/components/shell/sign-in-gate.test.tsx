// @vitest-environment jsdom

import { createRoot, type Root } from "react-dom/client";
import { act } from "react";
import { afterEach, beforeEach, expect, it } from "vitest";
import { SignInGate } from "./sign-in-gate";

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

it("uses the SpineWorkspace Platform wordmark and does not invent a local sign-in", () => {
  act(() => {
    root.render(<SignInGate loginUrl={null} />);
  });
  expect(container.textContent).toContain("SpineWorkspace");
  expect(container.textContent).toContain("Platform");
  expect(container.textContent).not.toContain("INTELLIGENCE PLATFORM");
  expect(container.textContent).toContain("ONE_ACCESS_LOGIN_URL");
  expect(container.querySelector("form")).toBeNull();
});
