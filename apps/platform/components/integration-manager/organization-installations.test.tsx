// @vitest-environment jsdom

import { act, createElement, type ButtonHTMLAttributes, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import type { ConsoleOrganizationInstallation } from "@/lib/organization-installations";

vi.mock("@spineworkspace/design-system", () => ({
  Button: ({ variant: _variant, size: _size, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: string; size?: string }) =>
    createElement("button", props),
  Panel: ({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) =>
    createElement("section", null, createElement("h3", null, title), actions, children),
  Banner: ({ title, children }: { title: string; children: ReactNode }) => createElement("aside", null, title, " ", children),
  StatusPill: ({ children }: { children: ReactNode }) => createElement("span", { "data-testid": "state" }, children),
}));

import { OrganizationInstallations, installationState } from "./organization-installations";

const ROUTE = "/api/v1/integration-manager/organization-installations";
const scope = "fixture-owned-workspace";
const ID = "0f1e2d3c-4b5a-4968-8776-655443322110";
const base: ConsoleOrganizationInstallation = {
  id: ID, providerKey: "github", source: "operator_installation", installationId: "177736886", accountLogin: "Example-Org",
  enabled: true, version: 1, syncRequestedAt: null,
  lastRun: { status: "completed", at: "2026-11-12T10:00:00.000Z", completedAt: "2026-11-12T10:04:00.000Z", error: null },
  boundByViewer: true, createdAt: "2026-11-12T09:00:00.000Z", updatedAt: "2026-11-12T10:04:00.000Z",
};
let installations: ConsoleOrganizationInstallation[];
let refusal: { status: number; body: unknown } | null;
let requests: Array<{ path: string; method: string; init?: RequestInit }>;
let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  installations = [];
  refusal = null;
  requests = [];
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = String(input);
    const method = init?.method ?? "GET";
    requests.push({ path, method, init });
    if (method === "POST" && refusal) return Response.json(refusal.body, { status: refusal.status });
    if (path === ROUTE && method === "GET") return Response.json({ installations });
    if (path === ROUTE && method === "POST") {
      installations = [{ ...base, lastRun: { status: "never_run", at: null, completedAt: null, error: null }, syncRequestedAt: "2026-11-12T11:00:00.000Z" }];
      return Response.json({ installation: installations[0] }, { status: 201 });
    }
    if (path === `${ROUTE}/${ID}/disable`) {
      installations = [{ ...installations[0], enabled: false, version: installations[0].version + 1 }];
      return Response.json({ installation: installations[0] });
    }
    if (path === `${ROUTE}/${ID}/sync`) {
      installations = [{ ...installations[0], syncRequestedAt: "2026-11-12T11:00:00.000Z" }];
      return Response.json({ installation: installations[0] }, { status: 202 });
    }
    throw new Error(`Unexpected fixture request: ${method} ${path}`);
  }));
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

async function render(canAdminister: boolean) {
  await act(async () => {
    root.render(createElement(SWRConfig, { value: { provider: () => new Map(), dedupingInterval: 0 } },
      createElement(OrganizationInstallations, { scope, canAdminister })));
  });
}
const button = (label: string) => Array.from(container.querySelectorAll("button")).find((item) => item.textContent === label);
const state = () => container.querySelector('[data-testid="state"]')?.textContent;

it("lets an admin bind GitHub with only the provider key and the verified scope, then shows the first sync pending", async () => {
  await render(true);
  expect(state()).toBe("Not bound");
  await act(async () => button("Bind GitHub")!.click());
  const bind = requests.find((request) => request.method === "POST");
  expect(bind?.path).toBe(ROUTE);
  expect(bind?.init?.body).toBe(JSON.stringify({ providerKey: "github" }));
  expect(new Headers(bind?.init?.headers).get(BOARD_SCOPE_HEADER)).toBe(scope);
  expect(state()).toBe("Waiting for first sync");
  expect(button("Sync requested")?.disabled).toBe(true);
});

it("requests a sync and pauses an installation through their exact item paths", async () => {
  installations = [base];
  await render(true);
  expect(state()).toBe("Synced");
  expect(container.textContent).toContain("Example-Org");
  expect(container.textContent).toContain("by you");
  await act(async () => button("Sync now")!.click());
  expect(requests.some((request) => request.path === `${ROUTE}/${ID}/sync` && request.method === "POST")).toBe(true);
  expect(state()).toBe("Sync requested");
  await act(async () => button("Pause")!.click());
  expect(state()).toBe("Paused");
  expect(button("Resume")).toBeDefined();
});

it("shows members the state without any controls", async () => {
  installations = [{ ...base, lastRun: { ...base.lastRun, status: "failed", error: "provider_unauthorized" } }];
  await render(false);
  expect(state()).toBe("Last sync failed");
  expect(container.textContent).toContain("GitHub refused the installation's access");
  expect(button("Sync now")).toBeUndefined();
  expect(button("Pause")).toBeUndefined();
  expect(container.textContent).toContain("Workspace owners and admins can bind");
});

it("explains a refused bind and keeps the readback state", async () => {
  refusal = { status: 403, body: { error: "Installing the GitHub App on your own organization is not available yet.", code: "installation_flow_required" } };
  await render(true);
  await act(async () => button("Bind GitHub")!.click());
  expect(container.textContent).toContain("Not changed");
  expect(container.textContent).toContain("Installing the GitHub App on your own organization is not available yet.");
  expect(state()).toBe("Not bound");
});

it("never reports a paused installation as synced", () => {
  expect(installationState({ ...base, enabled: false })).toEqual({ tone: "neutral", label: "Paused" });
  expect(installationState({ ...base, lastRun: { ...base.lastRun, status: "yielded" } }).label).toBe("Sync continuing");
});
