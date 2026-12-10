// @vitest-environment jsdom

import { act, type AnchorHTMLAttributes, type ReactNode } from "react";
import { createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/platform/configuration-fabric/layers",
  useSearchParams: () => new URLSearchParams("lane=test"),
}));
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: ReactNode;
  } & AnchorHTMLAttributes<HTMLAnchorElement>) => createElement("a", { href, ...props }, children),
}));

const access = vi.hoisted(() => ({ value: { profile: "admin", tenantId: "tenant-a" } as unknown }));
vi.mock("@/lib/server/viewer", () => ({
  requireConsoleAdmin: async () => access.value,
  isConsoleViewer: (value: unknown) =>
    typeof value === "object" && value !== null && "profile" in value && "tenantId" in value,
}));

import ConfigurationFabricLayout from "./layout";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

it("uses one console heading and keeps the fabric screens under it", async () => {
  await act(async () => {
    root.render(await ConfigurationFabricLayout({ children: createElement("p", null, "Layer stack") }));
  });

  expect([...container.querySelectorAll("h1")].map((node) => node.textContent)).toEqual([
    "Configuration Fabric",
  ]);
  const breadcrumb = container.querySelector('nav[aria-label="Breadcrumb"]')?.textContent ?? "";
  expect(breadcrumb).toContain("Platform");
  expect(breadcrumb).toContain("Configuration");
  expect(breadcrumb).toContain("Configuration Fabric");
  expect(container.querySelector('nav[aria-label="Configuration Fabric screens"]')?.textContent).toContain(
    "Layers"
  );
  expect(container.textContent).toContain("Layer stack");
  expect(container.textContent).toContain("They do not edit the configuration.");
});

it("shows a member the locked state instead of compiled configuration", async () => {
  access.value = createElement("p", null, "Organization owners and admins only");
  await act(async () => {
    root.render(await ConfigurationFabricLayout({ children: createElement("p", null, "Layer stack") }));
  });
  expect(container.textContent).toContain("Organization owners and admins only");
  expect(container.textContent).not.toContain("Layer stack");
  access.value = { profile: "admin", tenantId: "tenant-a" };
});
