// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DataTable } from "@spineworkspace/design-system/primitives";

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

it("paints an unsorted column mark in full muted text", async () => {
  await act(async () => {
    root.render(
      <DataTable
        columns={[{ key: "name", header: "Name" }]}
        rows={[{ name: "Gateway" }]}
        rowKey={(row) => row.name}
        caption="Published routes"
      />,
    );
  });
  const icon = container.querySelector("th button svg");
  const tokens = icon?.getAttribute("class")?.split(/\s+/) ?? [];
  expect(tokens).toContain("text-muted-foreground");
  expect(tokens).not.toContain("text-muted-foreground/60");
});

it("prints an empty table sentence at the console body size", async () => {
  await act(async () => {
    root.render(
      <DataTable
        columns={[{ key: "name", header: "Name" }]}
        rows={[] as Array<{ name: string }>}
        rowKey={(row) => row.name}
        caption="Published routes"
      />,
    );
  });
  const cell = container.querySelector("tbody td");
  expect(cell?.textContent).toBe("No rows.");
  expect(cell?.className).toContain("text-sm");
  expect(cell?.className).toContain("leading-6");
  expect(cell?.className).not.toContain("text-xs");
});
