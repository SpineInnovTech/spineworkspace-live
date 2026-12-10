// @vitest-environment jsdom

import { act, type AnchorHTMLAttributes, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { NavGroup } from "@/lib/navigation-catalog";
import { ConsoleSidebar, profileLabel } from "./console-sidebar";
import { TWIN_HOME_ROUTE } from "@/lib/console-navigation";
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

it("follows the Platform Console navigation: product, scope, environment, modules, principle, person", async () => {
  await renderSidebar();
  const aside = container.querySelector("aside#console-navigation");
  expect(aside?.className).toContain("bg-card");
  expect(aside?.className).toContain("md:motion-reduce:transition-none");
  expect(container.textContent).toContain("Spine Platform");
  expect(container.textContent).toContain("Platform Console");
  expect(container.textContent).toContain("Spine principle");
  expect(container.textContent).toContain("Context you own. AI you rent. Approval in between.");
  expect(container.textContent).not.toContain("INTELLIGENCE PLATFORM");
  const current = container.querySelector("a[aria-current='page']");
  expect(current?.getAttribute("href")).toBe("/integrate");
  expect(current?.className).toContain("text-link");
  expect(container.innerHTML).not.toMatch(/text-\[(9|10)px\]/);
  expect(container.querySelector("button[aria-controls='nav-group-integrate']")?.className).toContain("focus-visible:outline-ring");
  expect(container.textContent).toContain("Binding not verified");
  expect(container.querySelector("a[href='/integrate/hosts'] span.sr-only")?.textContent).toBe("Binding not verified");
  expect(container.querySelector("button[aria-label='Account menu']")?.textContent).toContain(profileLabel("admin"));
});

it("shows the organization, workspace and environment the session resolved, without switching them", async () => {
  await renderSidebar();
  const organization = container.querySelector("a[aria-label='Organization fixture-tenant']");
  const workspace = container.querySelector("a[aria-label='Workspace fixture-workspace']");
  expect(organization?.getAttribute("href")).toBe("/account");
  expect(workspace?.getAttribute("href")).toBe("/account");
  expect(organization?.getAttribute("title")).toBe(PLATFORM_SCOPE_TOOLTIP);
  expect(container.querySelectorAll("select")).toHaveLength(0);
  const environment = [...container.querySelectorAll("span")].find((node) => node.textContent?.trim() === "development");
  expect(environment?.className).toContain("text-[11px]");
});

it("opens Twin Home in the Workbench from the product switcher", async () => {
  await renderSidebar();
  expect(container.querySelector("nav[aria-label='Applications']")).toBeNull();
  await act(async () => container.querySelector<HTMLButtonElement>("button[aria-label='Switch product']")!.click());
  const nav = container.querySelector("nav[aria-label='Applications']");
  expect(nav?.querySelector(`a[href="${TWIN_HOME_ROUTE}"]`)?.textContent).toBe("Twin Home");
  expect(nav?.querySelector("a[href^='https://ai.']")).toBeNull();
  expect(TWIN_HOME_ROUTE.endsWith("/workspace/twin")).toBe(true);
});

it("keeps One Access out of the legacy operator navigation but still offers sign-out", async () => {
  await renderSidebar({ surface: "internal-control" });
  expect(container.querySelector("a[href='/account']")).toBeNull();
  await act(async () => container.querySelector<HTMLButtonElement>("button[aria-label='Account menu']")!.click());
  expect(container.querySelector("a[href='/account']")).toBeNull();
  expect(container.textContent).toContain("Sign out");
});

it("renders Overview as one row rather than a collapsible group", async () => {
  const overview: NavGroup = {
    id: "home", label: "Overview", route: "/", icon: "home", surface: "customer-platform", module: "shared", defaultOpen: false,
    destinations: [{ id: "overview", label: "Overview", route: "/", surface: "customer-platform", module: "shared", roles: [], binding: "bound" }],
  };
  await renderSidebar({ groups: [overview, ...groups] });
  expect(container.querySelector("button[aria-controls='nav-group-home']")).toBeNull();
  expect(container.querySelector("a[href='/']")?.textContent).toContain("Overview");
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
