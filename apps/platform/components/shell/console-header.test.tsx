// @vitest-environment jsdom

import { act, type AnchorHTMLAttributes, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { CUSTOMER_NAV_GROUPS, visibleGroupsForRole, type NavGroup } from "@/lib/navigation-catalog";
import { TWIN_HOME_ROUTE } from "@/lib/console-navigation";
import { ConsoleHeader } from "./console-header";
import { ConsoleContextBar, type ViewerFacts } from "./console-shell";
import { OPEN_PAGE_SEARCH_EVENT } from "./console-sidebar";

const { push, pathname } = vi.hoisted(() => ({ push: vi.fn(), pathname: vi.fn(() => "/") }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: pathname,
}));
vi.mock("./runtime-sync-pill", () => ({ RuntimeSyncPill: () => null }));
vi.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light", setTheme: () => undefined }),
}));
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

const viewer: ViewerFacts = {
  userId: "user-a",
  tenantId: "tenant-a",
  workspaceId: "workspace-a",
  profile: "operator",
  platformOwner: false,
  environment: "development",
  via: "session",
  surface: "customer-platform",
};

let root: Root;
let host: HTMLDivElement;

beforeEach(() => {
  pathname.mockReturnValue("/");
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value(this: HTMLDialogElement) { this.open = true; } },
    close: { configurable: true, value(this: HTMLDialogElement) { this.open = false; } },
  });
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

it("renders the enterprise shell bar with the Platform identity and no scope control", () => {
  act(() => {
    root.render(
      <ConsoleHeader
        viewer={viewer}
        groups={[]}
        controlGroup={null}
        surface="customer-platform"
        navigationOpen={false}
        twinOpen={false}
        onMenuClick={() => undefined}
        onTwinClick={() => undefined}
      />
    );
  });

  const header = host.querySelector("header");
  expect(header?.className).toContain("bg-white");
  expect(header?.className).not.toContain("bg-shell");
  expect(header?.className).toContain("h-12");
  const home = host.querySelector("a[aria-label='Spine Intelligence Platform home']");
  expect(home?.getAttribute("href")).toBe("/");
  expect(home?.textContent).toContain("SpineWorkspace");
  expect(home?.textContent).toContain("Intelligence Platform");
  // Organization / Workspace lives in the navigation, as in the Figma Make shell.
  expect(host.querySelector("a[href='/account']")).toBeNull();
  expect(host.querySelector("a[href='/activity']")?.getAttribute("aria-label")).toBe("Activity");
  expect(host.innerHTML).not.toMatch(/text-\[(9|10)px\]/);
});

it("keeps the verified workspace in the signed-in app: the application switcher opens the Workbench Twin Home", () => {
  renderHeader();
  const nav = host.querySelector("nav[aria-label='Applications']");
  expect(nav?.textContent).toContain("Twin Home");
  expect(nav?.querySelector(`a[href="${TWIN_HOME_ROUTE}"]`)?.textContent).toBe("Twin Home");
  expect(nav?.querySelector("a[href^='https://ai.']")).toBeNull();
  expect(TWIN_HOME_ROUTE.endsWith("/workspace/twin")).toBe(true);
});

it("opens page search when the navigation asks for it", () => {
  renderHeader();
  expect(document.body.querySelector('[aria-label="Console search"]')).toBeNull();
  act(() => {
    window.dispatchEvent(new Event(OPEN_PAGE_SEARCH_EVENT));
  });
  expect(document.body.querySelector('[aria-label="Console search"]')).not.toBeNull();
});

const groups: NavGroup[] = [
  {
    surface: "customer-platform",
    module: "governance-operations",
    id: "govern",
    label: "Govern",
    route: "/govern",
    icon: "shield",
    defaultOpen: true,
    destinations: [
      { id: "approvals", label: "Approvals", route: "/govern/approvals", surface: "customer-platform", module: "governance-operations", roles: [], binding: "bound" },
      { id: "audit", label: "Audit Log", route: "/govern/audit", surface: "customer-platform", module: "governance-operations", roles: [], binding: "bound" },
    ],
  },
  {
    id: "integrate",
    surface: "customer-platform",
    module: "integration-manager",
    label: "Integrate",
    route: "/integrate",
    icon: "plug",
    defaultOpen: false,
    destinations: [
      { id: "connections", label: "Connections", route: "/integrate", surface: "customer-platform", module: "integration-manager", roles: [], binding: "bound" },
    ],
  },
];

it("keeps customer account navigation out of the legacy operator header", () => {
  act(() => root.render(<ConsoleHeader viewer={viewer} groups={[]} controlGroup={null} surface="internal-control" navigationOpen={false} twinOpen={false} onMenuClick={() => undefined} onTwinClick={() => undefined} />));
  expect(host.querySelector("a[href='/account']")).toBeNull();
  act(() => host.querySelector<HTMLButtonElement>("button[aria-label='Account menu']")!.click());
  expect(host.querySelector("a[href='/account']")).toBeNull();
  expect(host.textContent).toContain("Sign out");
});

function renderHeader() {
  act(() => {
    root.render(
      <ConsoleHeader
        viewer={viewer}
        groups={groups}
        controlGroup={null}
        surface="customer-platform"
        navigationOpen={false}
        twinOpen={false}
        onMenuClick={() => undefined}
        onTwinClick={() => undefined}
      />
    );
  });
}

function commandOverlay() {
  const dialog = document.body.querySelector('[aria-label="Console search"]');
  if (!dialog) throw new Error("page jump overlay missing");
  return dialog;
}

function typeQuery(value: string) {
  const input = document.body.querySelector<HTMLInputElement>('input[role="combobox"]');
  if (!input) throw new Error("command input missing");
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    setter?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  return input;
}

it("filters the page list and opens the matching page", () => {
  push.mockReset();
  renderHeader();
  act(() => {
    host.querySelector<HTMLButtonElement>('button[aria-label="Go to a page (⌘K)"]')?.click();
  });
  const overlay = commandOverlay();
  expect(overlay.parentElement).toBe(document.body);
  expect(host.querySelector("header")?.contains(overlay)).toBe(false);
  expect(overlay.querySelector("button[aria-label='Close search']")).not.toBeNull();
  expect(document.body.textContent).toContain("Approvals");
  expect(document.body.textContent).toContain("Connections");
  const input = typeQuery("audit");
  expect(document.body.textContent).toContain("Audit Log");
  expect(document.body.textContent).toContain("Govern");
  expect(document.body.textContent).not.toContain("Approvals");
  expect(document.body.textContent).not.toContain("Connections");
  act(() => {
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  });
  expect(push).toHaveBeenCalledWith("/govern/audit");
});

it("focuses the page list and opens the next page with the arrow keys", () => {
  push.mockReset();
  renderHeader();
  act(() => {
    host.querySelector<HTMLButtonElement>('button[aria-label="Go to a page (⌘K)"]')?.click();
  });
  const input = document.body.querySelector<HTMLInputElement>('input[role="combobox"]');
  expect(document.activeElement).toBe(input);
  act(() => {
    input?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
  });
  expect(document.body.querySelector('[aria-selected="true"]')?.textContent).toContain("Audit Log");
  act(() => {
    input?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  });
  expect(push).toHaveBeenCalledWith("/govern/audit");
});

it("says when no page matches", () => {
  renderHeader();
  act(() => {
    host.querySelector<HTMLButtonElement>('button[aria-label="Go to a page (⌘K)"]')?.click();
  });
  typeQuery("not-a-page");
  expect(document.body.textContent).toContain("No matching page.");
});

it("restores focus to the search trigger when the dialog is cancelled", () => {
  renderHeader();
  const trigger = host.querySelector<HTMLButtonElement>('button[aria-label="Go to a page (⌘K)"]')!;
  act(() => trigger.click());
  act(() => commandOverlay().dispatchEvent(new Event("cancel", { cancelable: true })));
  expect(document.activeElement).toBe(trigger);
  expect(document.body.querySelector('[aria-label="Console search"]')).toBeNull();
});

it("links Published Memory back to Context using the member navigation", () => {
  pathname.mockReturnValue("/memory");
  act(() => root.render(<ConsoleContextBar groups={visibleGroupsForRole(CUSTOMER_NAV_GROUPS, "member")}
    controlGroup={null} surface="customer-platform" environment="development" />));
  expect(host.querySelector("[aria-current='page']")?.textContent).toBe("Published Memory");
  expect(host.querySelector("a")?.getAttribute("href")).toBe("/context");
});

it("links to the permitted parent on nested routes without echoing the record ID", () => {
  pathname.mockReturnValue("/integrate/connections/record-id");
  act(() => root.render(<ConsoleContextBar groups={visibleGroupsForRole(CUSTOMER_NAV_GROUPS, "member")}
    controlGroup={null} surface="customer-platform" environment="development" />));
  expect(host.querySelector("[aria-current='page']")?.textContent).toBe("Details");
  expect(host.querySelector("a[href='/integrate']")?.textContent).toBe("Integration Manager");
  expect(host.textContent).not.toContain("record-id");
});
