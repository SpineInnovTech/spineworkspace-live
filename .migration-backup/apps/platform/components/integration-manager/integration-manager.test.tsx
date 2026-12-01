// @vitest-environment jsdom

import { act, createElement, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";

const { openConnectUI } = vi.hoisted(() => ({ openConnectUI: vi.fn() }));

vi.mock("@nangohq/frontend", () => ({
  default: class {
    openConnectUI = openConnectUI;
  },
}));
vi.mock("@spineworkspace/design-system/primitives", () => ({
  consoleFieldLabelClass:
    "text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground",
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
  KPI: ({ label, value }: { label: string; value: string }) =>
    createElement("div", null, createElement("span", null, label), createElement("strong", null, value)),
  KPIGrid: ({ children, className }: { children: ReactNode; className?: string }) =>
    createElement("div", { className }, children),
  Input: (props: InputHTMLAttributes<HTMLInputElement>) => createElement("input", props),
}));
vi.mock("./personal-hubspot-company-grants", () => ({
  PersonalHubSpotCompanyGrants: ({ authorized }: { authorized: boolean }) =>
    createElement("p", { "data-testid": "grant-authorization" }, String(authorized)),
}));
vi.mock("./personal-provider-accounts", async () => ({
  ...await vi.importActual<typeof import("./personal-provider-accounts")>("./personal-provider-accounts"),
  PersonalProviderAccounts: () => null,
}));
vi.mock("./source-panel", () => ({ SourcePanel: () => null }));
vi.mock("@/lib/board-client", () => ({
  BoardApiError: class extends Error {},
  useBoardSurface: (surface: string) => ({
    data: {
      state: "ready",
      source: "gateway",
      rows:
        surface === "marketplace"
          ? [
              { id: "github", cells: { connector: "GitHub", category: "source_control", method: "nango", status: "available", authorizationReady: "true", connectionScope: "personal" } },
              ...extraRows,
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
          : surface === "connections"
            ? connectionRows
            : [],
    },
    mutate: vi.fn(),
  }),
  useConnectionDetail: () => ({
    data: {
      asOf: "2026-11-25T00:00:00.000Z",
      source: "gateway",
      connection: {
        id: "cnn_hubspot",
        displayName: "HubSpot Workspace",
        provider: "hubspot",
        authorizationStatus: "active",
        health: "healthy",
        ownerId: "workspace-owner",
        facts: {
          connected: { state: "yes" },
          ingestible: { state: "yes" },
          executable: { state: "unknown" },
          persistent: { state: "yes" },
        },
      },
    },
    isLoading: false,
    isValidating: false,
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
let providerAuthorized: boolean;
const existingSource = { reference: "approved-fixture", revision: "r1", portalId: "42", label: "Approved company account" };
let extraRows: Array<{ id: string; cells: Record<string, string> }> = [];
let connectionRows: Array<{ id: string; cells: Record<string, string> }> = [];
let showAdoption: boolean;
let adoptedSource: typeof existingSource | null;
let root: Root;
let container: HTMLDivElement;
let onProviderEvent: ((event: { type: string }) => void | Promise<void>) | undefined;
let requests: Array<{ path: string; method: string; init?: RequestInit }>;

beforeEach(() => {
  state = "reauthorization_required";
  providerAuthorized = false;
  showAdoption = false;
  extraRows = [];
  connectionRows = [];
  adoptedSource = null;
  requests = [];
  onProviderEvent = undefined;
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const path = String(input);
      const method = init?.method ?? "GET";
      requests.push({ path, method, init });
      if (path === "/api/v1/integration-manager/providers")
        return Response.json({ accounts: providerAuthorized ? [{ id: "fixture-github", providerId: "github", enabled: true, state: "authorized" }] : [] });
      if (path === "/api/v1/integration-manager/nango-session")
        return Response.json({ token: "fixture-provider-session", expiresAt: "2099-01-01T00:00:00Z" });
      if (path === authorizationPath)
        return Response.json(
          method === "POST"
            ? { token: "fixture-connect-session", expiresAt: "2099-01-01T00:00:00Z" }
            : { state }
        );
      if (path === "/api/v1/integration-manager/hubspot-adoption") {
        return Response.json({ available: showAdoption ? [existingSource] : [], adopted: adoptedSource ? { ...adoptedSource, state: "authorized" } : null });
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

async function render(
  canConnect = true,
  initialProvider = "hubspot",
  initialView: "browse" | "connections" | "activity" = "browse"
) {
  await act(async () => {
    root.render(
      createElement(
        SWRConfig,
        { value: { provider: () => new Map(), dedupingInterval: 0 } },
        createElement(IntegrationManager, {
          scope,
          canConnect,
          canInspectSync: false,
          initialProvider,
          initialView,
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

it("opens the governed connection list when the overview asks for it", async () => {
  await render(true, "", "connections");
  const selected = button("My connections");
  expect(selected?.getAttribute("aria-pressed")).toBe("true");
  expect(container.textContent).toContain("Connected accounts and tools");
  const heading = [...container.querySelectorAll("h2")].find((node) => node.textContent === "Connected accounts and tools");
  expect(heading?.className).toContain("text-sm");
  expect(heading?.className).toContain("font-semibold");
  expect(heading?.className).toContain("leading-6");
  expect(heading?.className).not.toContain("font-display");
  expect(heading?.className).not.toContain("text-xl");
  expect(container.querySelector("input")).toBeNull();
});

it("shows governed connection metrics and opens the selected detail rail", async () => {
  connectionRows = [
    {
      id: "cnn_hubspot",
      cells: {
        connection: "HubSpot Workspace",
        provider: "hubspot",
        authorization: "active",
        connected: "yes",
        ingestible: "yes",
        executable: "unknown",
        persistent: "yes",
      },
    },
  ];
  await render(true, "", "connections");

  expect(container.textContent).toContain("Reported connections (live)");
  expect(container.textContent).toContain("1 of 1");
  expect(container.textContent).toContain("Select a row to preview its governed reference.");

  const row = container.querySelector("tbody tr") as HTMLTableRowElement | null;
  expect(row).not.toBeNull();
  await act(async () => row!.click());

  expect(container.querySelector("tbody tr")?.getAttribute("aria-selected")).toBe("true");
  expect(container.textContent).toContain("HubSpot Workspace");
  expect(container.textContent).toContain("Full connection review");
});

it("labels the tool catalog with the console eyebrow and the shared field", async () => {
  await render(true, "", "browse");
  const search = container.querySelector("label[for='provider-search'] span");
  expect(search?.textContent).toBe("Search tools");
  expect(search?.className).toContain("text-[11px]");
  expect(search?.className).toContain("tracking-[0.16em]");
  const input = container.querySelector("#provider-search");
  expect(input?.className).not.toContain("h-10");
  expect(input?.className).not.toContain("rounded-lg");
  const category = container.querySelector("label[for='provider-category'] span");
  expect(category?.textContent).toBe("Category");
  expect(category?.className).toContain("uppercase");
  const related = [...container.querySelectorAll("div")].find(
    (node) =>
      node.className.includes("gap-4") &&
      node.textContent?.includes("Looking for a different kind of connection?")
  );
  expect(related?.className).toContain("rounded-lg");
  expect(related?.className).toContain("bg-card");
  expect(related?.className).toContain("p-4");
  expect(related?.className).not.toContain("bg-muted");
});

it("puts provider setup on the console card", async () => {
  extraRows = [
    {
      id: "slack",
      cells: {
        connector: "Slack",
        category: "chat",
        method: "nango",
        status: "available",
        authorizationReady: "false",
      },
    },
  ];
  await render(true, "slack", "browse");
  const setup = [...container.querySelectorAll("h3")].find(
    (node) => node.textContent === "Set up Slack"
  )?.parentElement;
  expect(setup?.className).toContain("rounded-lg");
  expect(setup?.className).toContain("bg-card");
  expect(setup?.className).toContain("p-4");
  expect(setup?.className).not.toContain("bg-muted");
});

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
  expect(container.textContent).toContain("Sign-in has not been confirmed");
});

it("checks current authorization after a cancelled window instead of silently ending the flow", async () => {
  await render();
  await act(async () => button("Reconnect your HubSpot account")!.click());
  expect(container.textContent).toContain("Complete sign-in");
  const before = requests.filter((request) => request.path === authorizationPath && request.method === "GET").length;
  await act(async () => { await onProviderEvent?.({ type: "close" }); });
  expect(requests.filter((request) => request.path === authorizationPath && request.method === "GET")).toHaveLength(before + 1);
  expect(container.textContent).toContain("Sign-in has not been confirmed");
  expect(requests.filter((request) => request.method === "POST")).toHaveLength(1);
});

it("does not run repeated readbacks or trust duplicate terminal callback events", async () => {
  await render();
  await act(async () => button("Reconnect your HubSpot account")!.click());
  const before = requests.filter((request) => request.path === authorizationPath && request.method === "GET").length;
  state = "authorized";
  await act(async () => {
    await onProviderEvent?.({ type: "connect" });
    await onProviderEvent?.({ type: "connect" });
    await onProviderEvent?.({ type: "close" });
  });
  expect(requests.filter((request) => request.path === authorizationPath && request.method === "GET")).toHaveLength(before + 1);
  expect(container.textContent).toContain("Sign-in confirmed");
});

it("checks a successful retry inside the same window after an error without reauthorizing", async () => {
  await render();
  await act(async () => button("Reconnect your HubSpot account")!.click());
  const before = requests.filter(request => request.path === authorizationPath && request.method === "GET").length;
  await act(async () => { await onProviderEvent?.({ type: "error" }); });
  expect(container.textContent).toContain("Sign-in has not been confirmed");
  expect(button("Complete sign-in…")?.disabled).toBe(true);
  state = "authorized";
  await act(async () => { await onProviderEvent?.({ type: "connect" }); });
  expect(container.textContent).toContain("Sign-in confirmed");
  expect(requests.filter(request => request.path === authorizationPath && request.method === "GET")).toHaveLength(before + 2);
  expect(requests.filter(request => request.method === "POST")).toHaveLength(1);
});

it("queues completion arriving during the error read and checks the owner again", async () => {
  await render();
  await act(async () => button("Reconnect your HubSpot account")!.click());
  let finishRead!: (response: Response) => void;
  vi.mocked(fetch).mockImplementationOnce(() => new Promise<Response>(resolve => { finishRead = resolve; }));
  await act(async () => {
    const reading = onProviderEvent?.({ type: "error" });
    await onProviderEvent?.({ type: "connect" });
    state = "authorized";
    finishRead(Response.json({ state: "reauthorization_required" }));
    await reading;
  });
  expect(container.textContent).toContain("Sign-in confirmed");
  expect(requests.filter(request => request.method === "POST")).toHaveLength(1);
});

it("shows an unverified outcome when the callback read fails and never claims completion", async () => {
  await render();
  await act(async () => button("Reconnect your HubSpot account")!.click());
  vi.mocked(fetch).mockResolvedValue(Response.json({ error: "Sign in again." }, { status: 401 }));
  await act(async () => { await onProviderEvent?.({ type: "connect" }); });
  expect(container.textContent).toContain("Sign-in could not be verified");
  expect(container.textContent).not.toContain("Sign-in confirmed");
  expect(container.querySelector('[data-testid="grant-authorization"]')).toBeNull();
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


it("confirms a generic provider only from the independent current account read", async () => {
  await render(true, "github");
  await act(async () => button("Connect GitHub")!.click());
  providerAuthorized = true;
  await act(async () => { await onProviderEvent?.({ type: "connect" }); });
  expect(container.textContent).toContain("Sign-in confirmed");
  expect(button("Reconnect GitHub")).toBeDefined();
  expect(requests.filter((request) => request.method === "POST")).toHaveLength(1);
  expect(openConnectUI).toHaveBeenCalledWith(expect.objectContaining({ detectClosedAuthWindow: true }));
});

it("does not reuse a stale authorized account when the generic provider read fails", async () => {
  providerAuthorized = true;
  await render(true, "github");
  await act(async () => button("Reconnect GitHub")!.click());
  vi.mocked(fetch).mockImplementation(async () => Response.json({ error: "Denied" }, { status: 403 }));
  await act(async () => { await onProviderEvent?.({ type: "connect" }); });
  expect(container.textContent).toContain("Sign-in could not be verified");
  expect(container.textContent).not.toContain("Sign-in confirmed");
  expect(button("Reconnect GitHub")).toBeUndefined();
});

it("ignores a callback after switching away from the provider details", async () => {
  await render(true, "github");
  await act(async () => button("Connect GitHub")!.click());
  const count = requests.length;
  await act(async () => button("Back to all tools")!.click());
  await act(async () => { await onProviderEvent?.({ type: "connect" }); });
  expect(container.textContent).not.toContain("Sign-in confirmed");
  expect(requests).toHaveLength(count);
});


it("adopts only the approved selected connection after a separate exact readback", async () => {
  showAdoption = true;
  await render();
  const connection = button("Use this existing connection")!.parentElement;
  expect(connection?.className).toContain("rounded-lg");
  expect(connection?.className).toContain("bg-card");
  expect(connection?.className).not.toContain("bg-muted");
  adoptedSource = existingSource;
  await act(async () => button("Use this existing connection")!.click());
  expect(container.querySelector('[data-testid="grant-authorization"]')?.textContent).toBe("true");
  const adoptionCalls = requests.filter((request) => request.path.endsWith("/hubspot-adoption"));
  expect(adoptionCalls.slice(-2).map((request) => request.method)).toEqual(["POST", "GET"]);
});

it("keeps an adoption mismatch visible and withholds company access", async () => {
  showAdoption = true;
  await render();
  adoptedSource = { ...existingSource, revision: "unexpected-new-revision" };
  await act(async () => button("Use this existing connection")!.click());
  expect(container.textContent).toContain("selected connection could not be independently confirmed");
  expect(container.querySelector('[data-testid="grant-authorization"]')?.textContent).not.toBe("true");
});
