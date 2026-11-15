// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AccessTable } from "./access-data";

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

it("renders a directory on the console card", async () => {
  await act(async () => {
    root.render(
      <AccessTable
        headers={["Organization ID", "Role"]}
        empty="No memberships."
        rows={[{ id: "org_fixture", cells: ["org_fixture", "Owner"] }]}
      />
    );
  });
  const frame = container.querySelector("div");
  expect(frame?.className).toContain("rounded-lg");
  expect(frame?.className).toContain("bg-card");
  expect(frame?.className).not.toContain("bg-muted");
  expect(container.querySelector("table")).toBeTruthy();
  expect(container.textContent).toContain("org_fixture");
});

it("states an empty directory in the console body", async () => {
  await act(async () => {
    root.render(<AccessTable headers={["Organization ID"]} empty="No memberships." rows={[]} />);
  });
  const note = container.querySelector("p");
  expect(note?.textContent).toBe("No memberships.");
  expect(note?.className).toContain("text-sm");
  expect(note?.className).toContain("leading-6");
  expect(container.querySelector("table")).toBeNull();
});
