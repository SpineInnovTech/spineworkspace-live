// @vitest-environment jsdom

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it } from "vitest";
import AgenticHomePage from "./page";
import { workbenchHref } from "@/lib/app-origins";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

it("states that Agentic Home is not open yet and sends Twin to the Workbench", async () => {
  await act(async () => {
    root.render(<AgenticHomePage />);
  });
  const text = container.textContent ?? "";
  expect(container.querySelectorAll("h1")).toHaveLength(1);
  expect(text).toContain("Not open yet");
  expect(text).not.toMatch(/connected|live|ready|online/i);
  const twin = container.querySelector(`a[href="${workbenchHref("/workspace/twin")}"]`);
  expect(twin?.textContent).toBe("Open Twin in the Workbench");
  expect(workbenchHref("/workspace/twin")).toMatch(/^https:\/\/app\.[^/]+\/workspace\/twin$/);
  expect(container.querySelector("form, input, button[type='submit']")).toBeNull();
});
