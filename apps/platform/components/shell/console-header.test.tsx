// @vitest-environment jsdom

import { act, type AnchorHTMLAttributes, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PLATFORM_SCOPE_TOOLTIP } from "@/lib/platform-ux";
import { ConsoleHeader } from "./console-header";
import type { ViewerFacts } from "./console-shell";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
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
};

let root: Root;
let host: HTMLDivElement;

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

it("keeps tenant, workspace, and environment in one scope control", () => {
  act(() => {
    root.render(
      <ConsoleHeader
        viewer={viewer}
        groups={[]}
        controlGroup={null}
        surface="console"
        navigationOpen={false}
        twinOpen={false}
        onMenuClick={() => undefined}
        onTwinClick={() => undefined}
      />
    );
  });

  const scope = host.querySelector("a[href='/account']");
  expect(scope?.textContent).toContain("tenant-a / workspace-a");
  expect(scope?.textContent).toContain("development");
  expect(scope?.getAttribute("title")).toBe(PLATFORM_SCOPE_TOOLTIP);
  expect(scope?.getAttribute("aria-label")).toContain("tenant-a / workspace-a");
  expect(host.textContent).not.toContain("Current workspace");
});
