// @vitest-environment jsdom

import { act, type AnchorHTMLAttributes, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { NavGroup } from "@/lib/navigation-catalog";
import { ConsoleSidebar } from "./console-sidebar";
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
    defaultOpen: true,
    destinations: [
      {
        id: "integration-manager",
        label: "Integration Manager",
        route: "/integrate",
        roles: [],
        binding: "bound",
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

it("identifies customer Platform separately from the internal Platform Console", async () => {
  await act(async () => {
    root.render(
      <ConsoleSidebar
        viewer={{
          userId: "fixture-user",
          tenantId: "fixture-tenant",
          workspaceId: "fixture-workspace",
          profile: "admin",
          platformOwner: false,
          environment: "development",
          via: "session",
        }}
        groups={groups}
        controlGroup={null}
        surface="console"
        isOpen
        collapsed={false}
        onToggleCollapsed={() => undefined}
        onClose={() => undefined}
      />
    );
  });
  expect(container.textContent).toContain("SpineWorkspace");
  expect(container.textContent).toContain("Platform");
  expect(container.textContent).not.toContain("INTELLIGENCE PLATFORM");
  expect(container.querySelector("a[aria-label='Spine Intelligence Platform home']")?.getAttribute("href")).toBe("/");
});

it("links to the independently authorized operator Console without forwarding customer scope", async () => {
  await act(async () => {
    root.render(<ConsoleSidebar viewer={{ userId: "fixture-user", tenantId: "fixture-tenant", workspaceId: "fixture-workspace", profile: "admin", platformOwner: true, environment: "development", via: "session" }} groups={groups} controlGroup={operatorConsoleNavigation("https://operations.example.com")} surface="console" isOpen collapsed={false} onToggleCollapsed={() => undefined} onClose={() => undefined} />);
  });
  const entry = container.querySelector('a[href="https://operations.example.com/overview"]');
  expect(entry?.textContent).toContain("Platform Console");
  expect(entry?.getAttribute("href")).not.toMatch(/fixture|token|tenant|workspace/);
  expect(entry?.getAttribute("referrerpolicy")).toBe("no-referrer");
  expect(entry?.getAttribute("rel")).toBe("noreferrer");
  expect(container.querySelector('a[href="/control"]')).toBeNull();
});
