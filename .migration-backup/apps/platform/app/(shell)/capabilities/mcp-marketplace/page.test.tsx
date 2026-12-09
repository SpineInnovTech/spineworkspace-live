import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import { CATALOG_COUNTS, mcpItems } from "@/lib/catalog/catalog-items";
import { MCP_GATEWAY_URL } from "@/lib/runtime-url-bindings";
import { SPINE_NETWORK_RATIFIED_TOOLS } from "@spineworkspace/contracts";

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) =>
    createElement("a", { href }, children),
}));

vi.mock("@/components/console/module-page", () => ({
  ConsolePage: ({ title, description, children }: { title?: string; description?: string; children: ReactNode }) =>
    createElement("main", null, title ? createElement("h1", null, title) : null, description ?? null, children),
}));

vi.mock("@spineworkspace/design-system/primitives", () => ({
  Button: ({ children }: { children: ReactNode }) => createElement("span", null, children),
  Panel: ({ title, description, children }: { title: string; description?: string; children: ReactNode }) =>
    createElement("section", null, createElement("h2", null, title), description ?? null, children),
  SourceStamp: () => null,
}));

import McpMarketplacePage from "./page";

beforeEach(() => {
  vi.clearAllMocks();
});

it("follows the PLT-MCP-001 frame: counts, canonical endpoint and one row per discoverable server", () => {
  const html = renderToStaticMarkup(createElement(McpMarketplacePage));
  expect(html).toContain('data-uxpilot-frame="PLT-MCP-001"');
  expect(html).toContain(`${CATALOG_COUNTS.mcpServers} servers available`);
  expect(html).toContain(`${SPINE_NETWORK_RATIFIED_TOOLS.length} governed tools`);
  expect(html).toContain("Canonical workspace endpoint");
  expect(html).toContain(`${MCP_GATEWAY_URL}/mcp`);
  const servers = mcpItems();
  expect(servers.length).toBe(CATALOG_COUNTS.mcpServers);
  for (const server of servers.slice(0, 3)) {
    expect(html).toContain(server.title);
  }
});

it("keeps the host-consent boundary and links to the tenant registry and host setup evidence", () => {
  const html = renderToStaticMarkup(createElement(McpMarketplacePage));
  expect(html).toContain("listing a server grants nothing");
  expect(html).toContain('href="/capabilities/mcp-pool"');
  expect(html).toContain('href="/integrate/hosts"');
  expect(html).not.toContain("text-[11px]");
});
