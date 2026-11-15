import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import { CATALOG_COUNTS } from "@/lib/catalog/catalog-items";

const { captured } = vi.hoisted(() => ({ captured: { items: 0, noun: "", facetLabel: "" } }));

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) =>
    createElement("a", { href }, children),
}));

vi.mock("@/components/console/module-page", () => ({
  ConsolePage: ({ children }: { children: ReactNode }) => createElement("main", null, children),
}));

vi.mock("@spineworkspace/design-system/primitives", () => ({
  Banner: ({ title, children }: { title: string; children: ReactNode }) =>
    createElement("div", null, title, children),
  Button: ({ children }: { children: ReactNode }) => createElement("span", null, children),
  SourceStamp: () => null,
}));

vi.mock("@/components/catalog/catalog-browser", () => ({
  CatalogBrowser: ({ items, noun, facetLabel }: { items: unknown[]; noun: string; facetLabel: string }) => {
    captured.items = items.length;
    captured.noun = noun;
    captured.facetLabel = facetLabel;
    return createElement("div", null, "Catalog read");
  },
}));

import McpMarketplacePage from "./page";

beforeEach(() => {
  captured.items = 0;
  captured.noun = "";
  captured.facetLabel = "";
});

it("browses every discoverable server in the provisioned MCP registry", () => {
  const html = renderToStaticMarkup(createElement(McpMarketplacePage));
  expect(html).toContain("Catalog read");
  expect(captured.items).toBe(CATALOG_COUNTS.mcpServers);
  expect(captured.items).toBeGreaterThan(0);
  expect(captured.noun).toBe("MCP servers");
  expect(captured.facetLabel).toBe("Plane");
});

it("says the host holds the connection and links to the tenant registry", () => {
  const html = renderToStaticMarkup(createElement(McpMarketplacePage));
  expect(html).toContain("The host holds the connection");
  expect(html).toContain('href="/capabilities/mcp-pool"');
  expect(html).not.toContain("text-[11px]");
});
