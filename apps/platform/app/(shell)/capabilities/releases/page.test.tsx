import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";

const { getViewer, notFound } = vi.hoisted(() => ({
  getViewer: vi.fn(),
  notFound: vi.fn(() => { throw new Error("not found"); }),
}));

vi.mock("@/lib/server/viewer", () => ({ getViewer }));
vi.mock("next/navigation", () => ({ notFound }));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) =>
    createElement("a", { href }, children),
}));
vi.mock("@spineworkspace/design-system/primitives", () => ({
  Button: ({ children }: { children: ReactNode }) => children,
}));
vi.mock("@/components/shell/session-recovery", () => ({
  SessionRecovery: () => "Session required",
}));
vi.mock("@/components/console/module-page", () => ({
  ConsolePage: ({ description, actions, children }: {
    description: string;
    actions: ReactNode;
    children: ReactNode;
  }) => createElement("main", null, description, actions, children),
  ModuleUnbound: () => "No release read is bound",
}));

import ReleaseManagerPage from "./page";

beforeEach(() => vi.clearAllMocks());

it("requires a verified viewer and keeps the customer role restriction", async () => {
  getViewer.mockResolvedValueOnce(null).mockResolvedValueOnce({ profile: "member" });
  expect(renderToStaticMarkup(await ReleaseManagerPage())).toContain("Session required");
  await expect(ReleaseManagerPage()).rejects.toThrow("not found");
});

it("links to the published Marketplace without treating it as release evidence", async () => {
  getViewer.mockResolvedValueOnce({ profile: "admin" });
  const html = renderToStaticMarkup(await ReleaseManagerPage());
  expect(html).toContain("No release read is bound");
  expect(html).toContain("not release or deployment evidence");
  expect(html).toContain('href="/integrate/marketplace?tab=published"');
  expect(html).not.toContain("/control-console/");
});
