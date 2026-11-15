import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) =>
    createElement("a", { href }, children),
}));

vi.mock("@/components/console/module-page", () => ({
  ConsolePage: ({ children }: { children: ReactNode }) => createElement("main", null, children),
}));

vi.mock("@spineworkspace/design-system/primitives", () => ({
  AssetTypeBadge: () => createElement("span", null, "mcp-server"),
  Banner: ({ title, children }: { title: string; children: ReactNode }) =>
    createElement("div", null, title, children),
  Button: ({ children }: { children: ReactNode }) => createElement("span", null, children),
  PlatformBadge: ({ children }: { children: ReactNode }) => createElement("span", null, children),
  SourceStamp: () => null,
}));

import McpMarketplacePage from "./page";

it("uses the 14px console line for catalog facts", () => {
  const html = renderToStaticMarkup(createElement(McpMarketplacePage));
  expect(html).toContain("text-sm leading-6 text-muted-foreground");
  expect(html).toContain("tools");
  expect(html).toContain("resources");
  expect(html).not.toContain("text-[11px]");
});
