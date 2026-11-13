// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ConsoleFact, ConsoleInput, ConsoleSelect, ConsoleTextarea } from "./console-fields";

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

it("stacks a fact value under the eyebrow", async () => {
  await act(async () => {
    root.render(
      <>
        <ConsoleFact label="Plan" value="xpl_fixture" mono />
        <ConsoleFact label="State" value="Not recorded" />
      </>
    );
  });
  const values = [...container.querySelectorAll("div")].filter((item) => item.textContent === "xpl_fixture" || item.textContent === "Not recorded");
  expect(values[0]?.className).toContain("mt-1");
  expect(values[0]?.className).toContain("font-mono");
  expect(values[1]?.className).toContain("mt-1");
  expect(values[1]?.className).not.toContain("font-mono");
});
