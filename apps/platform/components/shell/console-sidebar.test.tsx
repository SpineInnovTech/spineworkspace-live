// @vitest-environment jsdom

import { act, type AnchorHTMLAttributes, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { NavGroup } from "@/lib/navigation-catalog";
import { ConsoleSidebar, OPEN_PAGE_SEARCH_EVENT } from "./console-sidebar";
import { PLATFORM_SCOPE_TOOLTIP } from "@/lib/platform-ux";
import { operatorConsoleNavigation } from "@/lib/operator-console-link";

vi.mock("next/navigation", () => ({ usePathname: () => "/integrate" }));
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: ReactNode;
  } & AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const groups: NavGroup[] = [
  {
    id: "integrate",
    label: "Integrate",
    route: "/integrate",
    icon: "plug",
    surface: "customer-platform",
    module: "integration-manager",
    defaultOpen: true,
    destinations: [
      {
        id: "integration-manager",
        label: "Integration Manager",
        route: "/integrate",
        surface: "customer-platform",
        module: "integration-manager",
        roles: [],
        binding: "bound",
      },
      {
        id: "hosts",
        label: "Hosts",
        route: "/integrate/hosts",
        surface: "customer-platform",
        module: "integration-manager",
        roles: [],
        binding: "contract",
      },
    ],
  },
];

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const viewer = {
  userId: "fixture-user",
  tenantId: "fixture-tenant",
  workspaceId: "fixture-workspace",
  profile: "admin",
  platformOwner: false,
  environment: "development" as const,
  via: "session" as const,
  surface: "customer-platform" as const,
};

function renderSidebar(overrides: Partial<Parameters<typeof ConsoleSidebar>[0]> = {}) {
  return act(async () => {
    root.render(<ConsoleSidebar viewer={viewer} groups={groups} controlGroup={null} surface="customer-platform" isOpen collapsed={false} onToggleCollapsed={() => undefined} onClose={() => undefined} {...overrides} />);
  });
}

it("follows the Figma Make navigation: header, product, scope, search, groups", async () => {
  await renderSidebar();
  const aside = container.querySelector("aside#console-navigation");
  expect(aside?.className).toContain("bg-card");
  expect(aside?.className).toContain("md:motion-reduce:transition-none");
  expect(container.textContent).toContain("Navigation");
  expect(container.textContent).toContain("Platform");
  expect(container.textContent).toContain("Product switcher");
  expect(container.textContent).not.toContain("INTELLIGENCE PLATFORM");
  expect(container.querySelector("button[aria-label='Search platform']")).not.toBeNull();
  const current = container.querySelector("a[aria-current='page']");
  expect(current?.getAttribute("href")).toBe("/integrate");
  expect(current?.className).toContain("text-link");
  expect(container.innerHTML).not.toMatch(/text-\[(9|10)px\]/);
  expect(container.querySelector("button[aria-controls='nav-group-integrate']")?.className).toContain("focus-visible:outline-ring");
  expect(container.textContent).toContain("Binding not verified");
  expect(container.querySelector("a[href='/integrate/hosts'] span.sr-only")?.textContent).toBe("Binding not verified");
});

it("keeps tenant, workspace, and environment in one scope control", async () => {
  await renderSidebar();
  const scope = container.querySelector("a[href='/account']");
  expect(scope?.textContent).toContain("Organization / Workspace");
  expect(scope?.textContent).toContain("fixture-tenant / fixture-workspace");
  expect(scope?.textContent).toContain("development");
  expect(scope?.getAttribute("title")).toBe(PLATFORM_SCOPE_TOOLTIP);
  expect(scope?.getAttribute("aria-label")).toContain("fixture-tenant / fixture-workspace");
  const environment = [...container.querySelectorAll("span")].find((node) => node.textContent?.trim() === "development");
  expect(environment?.className).toContain("text-[11px]");
});

it("asks the header to open page search instead of keeping a second command list", async () => {
  await renderSidebar();
  const opened = vi.fn();
  window.addEventListener(OPEN_PAGE_SEARCH_EVENT, opened);
  await act(async () => container.querySelector<HTMLButtonElement>("button[aria-label='Search platform']")!.click());
  window.removeEventListener(OPEN_PAGE_SEARCH_EVENT, opened);
  expect(opened).toHaveBeenCalledTimes(1);
});

it("shows icon-only groups when collapsed", async () => {
  await renderSidebar({ isOpen: false, collapsed: true });
  expect(container.textContent).not.toContain("Organization / Workspace");
  expect(container.querySelector("a[aria-label='Integrate']")?.getAttribute("href")).toBe("/integrate");
  expect(container.querySelector("button[aria-label='Expand navigation']")?.getAttribute("aria-pressed")).toBe("true");
});

it("shows a lock on admin-only destinations for a member and keeps them clickable", async () => {
  const adminGroups: NavGroup[] = [{
    ...groups[0],
    destinations: [{ ...groups[0].destinations[0], adminOnly: true }],
  }];
  await renderSidebar({ viewer: { ...viewer, profile: "member" }, groups: adminGroups });
  const link = container.querySelector("a[href='/integrate']");
  expect(link).not.toBeNull();
  expect(link?.textContent).toContain("Organization owners and admins only");
  expect(link?.querySelector("svg.lucide-lock")).not.toBeNull();
});

it("keeps the lock visible on a fully admin-only group when the navigation is collapsed", async () => {
  const adminGroups: NavGroup[] = [{
    ...groups[0],
    destinations: groups[0].destinations.map((destination) => ({ ...destination, adminOnly: true })),
  }];
  await renderSidebar({ viewer: { ...viewer, profile: "member" }, groups: adminGroups, isOpen: false, collapsed: true });
  const link = container.querySelector(`a[href='${adminGroups[0].route}']`);
  expect(link?.getAttribute("aria-label")).toContain("organization owners and admins only");
  expect(link?.querySelector("svg.lucide-lock")).not.toBeNull();
});

it("links to the independently authorized operator Console without forwarding customer scope", async () => {
  await act(async () => {
    root.render(<ConsoleSidebar viewer={{ userId: "fixture-user", tenantId: "fixture-tenant", workspaceId: "fixture-workspace", profile: "admin", platformOwner: true, environment: "development" as const, via: "session" as const, surface: "customer-platform" as const }} groups={groups} controlGroup={operatorConsoleNavigation("https://operations.example.com")} surface="customer-platform" isOpen collapsed={false} onToggleCollapsed={() => undefined} onClose={() => undefined} />);
  });
  const entry = container.querySelector('a[href="https://operations.example.com/overview"]');
  expect(entry?.textContent).toContain("Platform Console");
  expect(entry?.getAttribute("href")).not.toMatch(/fixture|token|tenant|workspace/);
  expect(entry?.getAttribute("referrerpolicy")).toBe("no-referrer");
  expect(entry?.getAttribute("rel")).toBe("noreferrer");
  expect(container.querySelector('a[href="/control"]')).toBeNull();
  for (const link of container.querySelectorAll('a[href^="https://operations.example.com"]')) {
    expect(link.getAttribute("referrerpolicy")).toBe("no-referrer");
    expect(link.getAttribute("rel")).toBe("noreferrer");
  }
});
