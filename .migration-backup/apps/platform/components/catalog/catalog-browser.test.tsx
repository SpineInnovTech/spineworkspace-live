// @vitest-environment jsdom

import { act, type AnchorHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { CatalogItem } from "@/lib/catalog/catalog-items";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) => <a href={href} {...props}>{children}</a>,
}));
vi.mock("@spineworkspace/design-system", () => ({
  Input: (props: InputHTMLAttributes<HTMLInputElement>) => <input {...props} />,
  PlatformBadge: ({ children }: { children: ReactNode }) => <span data-badge="">{children}</span>,
}));

import { CatalogBrowser } from "./catalog-browser";

const item = (id: string, facet: string, key: CatalogItem["routes"][number]["key"]): CatalogItem => ({
  id, title: id, subtitle: facet, facet, badges: [], search: `${id} ${facet}`.toLowerCase(),
  routes: [{ key, label: key === "host" ? "Through your AI host" : "Personal · your API key", tone: "success" }],
  action: { label: "Connect", href: `/integrate?view=apps&app=${id}` },
});
const items = [item("GitHub", "Engineering", "host"), item("Gmail", "Email", "personal-key"), item("Jira", "Engineering", "personal-key")];

let root: Root;
let container: HTMLDivElement;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function type(value: string) {
  const input = container.querySelector("input")!;
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

it("renders the full provisioned list without any runtime call", () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  act(() => root.render(<CatalogBrowser items={items} noun="apps" placeholder="Search apps" />));
  expect(container.querySelectorAll("ul > li[class*='rounded-lg']")).toHaveLength(3);
  expect(container.textContent).toContain("3 apps");
  expect(fetch).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});

it("filters by search, category and how it connects", () => {
  act(() => root.render(<CatalogBrowser items={items} noun="apps" placeholder="Search apps" />));
  type("gm");
  expect(container.textContent).toContain("1 of 3 apps");
  type("");
  act(() => {
    const select = container.querySelector("select")!;
    select.value = "Engineering";
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  expect(container.textContent).toContain("2 of 3 apps");
  act(() => [...container.querySelectorAll("button")].find((button) => button.textContent === "Through your AI host")!.click());
  expect(container.textContent).toContain("1 of 3 apps");
  expect(container.querySelector("a[href='/integrate?view=apps&app=GitHub']")).not.toBeNull();
  type("zzz");
  expect(container.textContent).toContain("No apps match these filters.");
});

it("opens the selected host in place, shows the right config, and never connects automatically", () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  const before = window.location.href;
  act(() => root.render(<CatalogBrowser items={[item("codex", "Coding agent", "host"), item("gh-cli", "Command line", "host")]} noun="hosts" placeholder="Search hosts" hostEndpoint="https://mcp.spineworkspace.com/mcp" />));
  expect(container.textContent).toContain("No direct Spine setup documented");
  expect(container.querySelector('[aria-label="Set up gh-cli"]')).toBeNull();
  const trigger = container.querySelector<HTMLButtonElement>('[aria-label="Set up codex"]');
  expect(trigger).not.toBeNull();
  act(() => trigger?.click());
  const dialog = document.querySelector('[role="dialog"]');
  expect(dialog?.textContent).toContain("Set up codex");
  expect(dialog?.textContent).toContain("[mcp_servers.spine-network]");
  expect(dialog?.querySelector('a[href*="install-mcp"]')).toBeNull();
  expect(container.querySelector('a[href="#connect-a-host"]')).toBeNull();
  expect(window.location.href).toBe(before);
  expect(fetch).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});
