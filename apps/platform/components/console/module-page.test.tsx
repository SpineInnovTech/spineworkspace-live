// @vitest-environment jsdom

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it } from "vitest";
import { ConsolePage } from "./module-page";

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

it("keeps the catalog page as the current crumb", () => {
  act(() => {
    root.render(
      <ConsolePage route="/govern/approvals">
        <p>Queue</p>
      </ConsolePage>
    );
  });
  expect(container.querySelector("h1")?.textContent).toBe("Approvals");
  expect(container.querySelector('a[href="/govern/approvals"]')).toBeNull();
  expect(container.querySelector('nav[aria-label="Breadcrumb"]')?.textContent).toContain("Approvals");
});

it("links the catalog page when a record reuses its route", () => {
  act(() => {
    root.render(
      <ConsolePage route="/govern/approvals" title="Review and decide" linkCurrent>
        <p>Plan review</p>
      </ConsolePage>
    );
  });
  expect(container.querySelector("h1")?.textContent).toBe("Review and decide");
  expect(container.querySelector('a[href="/govern/approvals"]')?.textContent).toBe("Approvals");
});
