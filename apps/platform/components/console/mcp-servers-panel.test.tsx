// @vitest-environment jsdom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

import { McpServersPanel } from "./mcp-servers-panel";

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) => {
      const path = String(input);
      if (path.includes("/api/v1/console/")) {
        return Response.json({ scope: "scope-fixture", data: [] });
      }
      return Response.json({ scope: "scope-fixture", data: { tools: [] } });
    })
  );
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

it("puts the empty MCP registry on the console card", async () => {
  await act(async () => {
    root.render(<McpServersPanel scope="scope-fixture" canManage={false} />);
  });
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
  const title = [...container.querySelectorAll("h3")].find(
    (node) => node.textContent === "No registered MCP servers"
  );
  const note = title?.parentElement;
  expect(note?.className).toContain("rounded-lg");
  expect(note?.className).toContain("bg-card");
  expect(note?.className).toContain("p-4");
  expect(note?.className).not.toContain("bg-muted");
});
