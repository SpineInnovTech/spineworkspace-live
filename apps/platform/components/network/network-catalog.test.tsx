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

async function renderCatalog() {
  await act(async () => {
    root.render(<NetworkCatalog />);
  });
}

function card(name: string): HTMLElement {
  const heading = [...container.querySelectorAll(".group h3")].find((h) => h.textContent === name);
  const element = heading?.closest<HTMLElement>(".group");
  if (!element) throw new Error(`No catalog card for ${name}`);
  return element;
}

function cardNames(): string[] {
  return [...container.querySelectorAll(".group h3")].map((h) => h.textContent ?? "");
}

it("shows the 100 managed connectors on the Connect surface", async () => {
  await renderCatalog();
  expect(container.textContent).toContain("100 connectors");
  expect(container.textContent).toContain("100 managed");
  expect(container.textContent).toContain("Salesforce");
  expect(container.textContent).toContain("Microsoft 365");
});

it("groups connectors by business domain instead of a catch-all category", async () => {
  await renderCatalog();
  const domains = container.querySelector('[aria-label="Filter by domain"]')?.textContent ?? "";
  expect(domains).toContain("CRM & Sales (11)");
  expect(domains).toContain("HR & People (8)");
  expect(domains).not.toContain("Other");
});

it("says how each connector connects and links Connect to the Integration Manager", async () => {
  await renderCatalog();

  const salesforce = card("Salesforce");
  expect(salesforce.textContent).toContain("One-click sign-in");
  expect(salesforce.querySelector("a")?.getAttribute("href")).toBe(
    "/integrate?view=apps&app=salesforce"
  );
  expect(salesforce.querySelector("button")).toBeNull();

  const pipedrive = card("Pipedrive");
  expect(pipedrive.textContent).toContain("Uses your own API key");
  expect(pipedrive.querySelector("a")?.getAttribute("href")).toBe(
    "/integrate?view=apps&app=pipedrive"
  );

  const shopify = card("Shopify");
  expect(shopify.textContent).toContain("Not available yet");
  expect(shopify.querySelector("a")).toBeNull();
  expect(shopify.querySelector("button")?.disabled).toBe(true);

  expect(container.textContent).not.toContain("Connected");
});

it("filters by how a connector connects", async () => {
  await renderCatalog();
  const option = [
    ...container.querySelectorAll<HTMLButtonElement>(
      '[aria-label="Filter by how it connects"] button'
    ),
  ].find((button) => button.textContent?.startsWith("Not available yet"));
  if (!option) throw new Error("Missing the Not available yet filter");
  const expected = Number(/\((\d+)\)/.exec(option.textContent ?? "")?.[1]);

  await act(async () => {
    option.click();
  });

  expect(cardNames()).toHaveLength(expected);
  expect(cardNames()).toContain("Shopify");
  expect(cardNames()).not.toContain("Salesforce");
});
