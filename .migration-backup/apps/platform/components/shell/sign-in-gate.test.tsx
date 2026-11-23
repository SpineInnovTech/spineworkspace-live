// @vitest-environment jsdom

import { createRoot, type Root } from "react-dom/client";
import { act } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const navigation = vi.hoisted(() => ({ path: "/members?tab=pending#invites", replace: vi.fn() }));
vi.mock("@/lib/browser-navigation", () => ({
  currentBrowserPath: () => navigation.path,
  replaceBrowserLocation: navigation.replace,
}));

import { SignInGate } from "./sign-in-gate";

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  navigation.replace.mockReset();
  navigation.path = "/members?tab=pending#invites";
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

it("sends a visitor without a Console session to the Console's own sign-in, keeping the page", () => {
  act(() => {
    root.render(<SignInGate />);
  });
  const destination = `/login?${new URLSearchParams({ next: "/members?tab=pending#invites" })}`;
  expect(navigation.replace).toHaveBeenCalledWith(destination);
  expect(container.querySelector("a")?.getAttribute("href")).toBe(destination);
  expect(container.textContent).toContain("Platform Console");
  expect(container.textContent).not.toContain("One Access login");
});

it("never carries a credential-bearing path into the sign-in return", () => {
  navigation.path = "/connections?token=secret";
  act(() => {
    root.render(<SignInGate />);
  });
  expect(navigation.replace).toHaveBeenCalledWith("/login");
});
