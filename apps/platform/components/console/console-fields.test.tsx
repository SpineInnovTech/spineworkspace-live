// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ConsoleInput, ConsoleSelect, ConsoleTextarea } from "./console-fields";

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

it("renders console fields with the shared control slots", async () => {
  await act(async () => {
    root.render(
      <>
        <ConsoleInput aria-label="Name" />
        <ConsoleTextarea aria-label="Note" />
        <ConsoleSelect aria-label="Stage" defaultValue="all">
          <option value="all">All</option>
        </ConsoleSelect>
      </>
    );
  });
  expect(container.querySelector("input")?.getAttribute("data-slot")).toBe("input");
  expect(container.querySelector("textarea")?.getAttribute("data-slot")).toBe("textarea");
  expect(container.querySelector("select")?.getAttribute("data-slot")).toBe("select");
  expect(container.querySelector("input")?.className).toContain("border-input");
  expect(container.querySelector("select")?.className).toContain("border-input");
});
