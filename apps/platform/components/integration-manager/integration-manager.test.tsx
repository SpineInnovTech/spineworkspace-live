// @vitest-environment jsdom

import { act, createElement, type ButtonHTMLAttributes, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";

const { openConnectUI, refreshAccounts } = vi.hoisted(() => ({
  openConnectUI: vi.fn(),
  refreshAccounts: vi.fn(),
}));

vi.mock("@nangohq/frontend", () => ({
  default: class {
    openConnectUI = openConnectUI;
  },
}));
vi.mock("@spineworkspace/design-system", () => ({
  Button: ({
    variant: _variant,
    size: _size,
    ...props
  }: ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: string;
    size?: string;
  }) => createElement("button", props),
  Panel: ({
    title,
    description,
    actions,
    children,
  }: {
    title: string;
    description?: string;
    actions?: ReactNode;
    children: ReactNode;
  }) =>
    createElement(
      "section",
      null,
      createElement("h3", null, title),
      description,
      actions,
      children
    ),
  Banner: ({ title, children }: { title: string; children: ReactNode }) =>
    createElement("aside", null, title, children),
  StatusPill: ({ children }: { children: ReactNode }) => createElement("span", null, children),
}));
vi.mock("./personal-hubspot-company-grants", () => ({
  PersonalHubSpotCompanyGrants: ({ authorized }: { authorized: boolean }) =>
    createElement("p", { "data-testid": "grant-authorization" }, String(authorized)),
}));
vi.mock("./personal-provider-accounts", () => ({
  PersonalProviderAccounts: () => null,
  usePersonalProviderAccounts: () => ({ data: { accounts: [] }, mutate: refreshAccounts }),
}));
vi.mock("./source-panel", () => ({ SourcePanel: () => null }));
vi.mock("@/lib/board-client", () => ({
  BoardApiError: class extends Error {},
  useBoardSurface: (surface: string) => ({
    data: {
      state: "ready",
      rows:
        surface === "marketplace"
          ? [
              {
                id: "hubspot",
                cells: {
                  connector: "HubSpot",
                  category: "CRM",
                  method: "nango",
                  status: "available",
                },
              },
            ]
          : [],
    },
    mutate: vi.fn(),
  }),
}));

import { IntegrationManager } from "./integration-manager";

type AuthorizationState =
  | "reauthorization_required"
  | "not_connected"
  | "authorized"
  | "disabled"
  | "unavailable";
const authorizationPath = "/api/v1/integration-manager/hubspot-authorization";
const scope = "fixture-owned-workspace";
let state: AuthorizationState;
let root: Root;
let container: HTMLDivElement;
let onProviderEvent: ((event: { type: string }) => void | Promise<void>) | undefined;
let requests: Array<{ path: string; method: string; init?: RequestInit }>;

beforeEach(() => {
  state = "reauthorization_required";
  requests = [];
  onProviderEvent = undefined;
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const path = String(input);
      const method = init?.method ?? "GET";
      requests.push({ path, method, init });
      if (path === authorizationPath)
        return Response.json(
          method === "POST"
            ? { token: "fixture-connect-session", expiresAt: "2099-01-01T00:00:00Z" }
            : { state }
        );
      if (path === "/api/v1/integration-manager/hubspot-adoption") {
        return Response.json({ available: [], adopted: null });
      }
      throw new Error(`Unexpected fixture request: ${method} ${path}`);
    })
  );
  openConnectUI.mockReset();
  openConnectUI.mockImplementation((options: { onEvent: typeof onProviderEvent }) => {
    onProviderEvent = options.onEvent;
    return { close: vi.fn() };
  });
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

async function render(canConnect = true) {
  await act(async () => {
    root.render(
      createElement(
        SWRConfig,
        { value: { provider: () => new Map(), dedupingInterval: 0 } },
        createElement(IntegrationManager, {
          scope,
          canConnect,
          canInspectSync: false,
          initialProvider: "hubspot",
        })
      )
    );
  });
}

function button(label: string) {
  return Array.from(container.querySelectorAll("button")).find(
    (item) => item.textContent === label
  );
}

it("reauthorizes expired HubSpot consent and confirms it only after fresh status readback", async () => {
  await render();
  expect(container.textContent).toContain("Reauthorization required");
  const reconnect = button("Reconnect your HubSpot account");
  expect(reconnect).toBeDefined();
  await act(async () => reconnect!.click());

  const post = requests.find((request) => request.method === "POST");
  expect(post?.path).toBe(authorizationPath);
  expect(post?.init?.body).toBe("{}");
  expect(new Headers(post?.init?.headers).get(BOARD_SCOPE_HEADER)).toBe(scope);
  expect(openConnectUI).toHaveBeenCalledOnce();
  expect(container.querySelector('[data-testid="grant-authorization"]')?.textContent).toBe("false");

  const reads = requests.filter(
    (request) => request.path === authorizationPath && request.method === "GET"
  ).length;
  state = "authorized";
  await act(async () => {
    await onProviderEvent?.({ type: "connect" });
  });
  expect(
    requests.filter((request) => request.path === authorizationPath && request.method === "GET")
  ).toHaveLength(reads + 1);
  expect(container.textContent).toContain("Provider authorization confirmed");
  expect(container.querySelector('[data-testid="grant-authorization"]')?.textContent).toBe("true");
  expect(button("Reconnect your HubSpot account")).toBeUndefined();
});

it("does not promote a provider callback to authorized while readback still requires consent", async () => {
  await render();
  const reconnect = button("Reconnect your HubSpot account");
  expect(reconnect).toBeDefined();
  await act(async () => reconnect!.click());
  await act(async () => {
    await onProviderEvent?.({ type: "connect" });
  });
  expect(container.textContent).toContain("Reauthorization required");
  expect(container.querySelector('[data-testid="grant-authorization"]')?.textContent).toBe("false");
});

it.each(["disabled", "unavailable", "authorized"] as const)(
  "does not offer reconnect for %s",
  async (current) => {
    state = current;
    await render();
    expect(button("Reconnect your HubSpot account")).toBeUndefined();
    expect(button("Authorize your HubSpot account")).toBeUndefined();
    expect(requests.some((request) => request.method === "POST")).toBe(false);
  }
);

it("retains first-time authorization and denies guests a consent action", async () => {
  state = "not_connected";
  await render();
  expect(button("Authorize your HubSpot account")).toBeDefined();
  await render(false);
  expect(button("Authorize your HubSpot account")).toBeUndefined();
  expect(button("Reconnect your HubSpot account")).toBeUndefined();
});
