// @vitest-environment jsdom

import { act, createElement, type ButtonHTMLAttributes, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import type { ConsoleConnection, ConsoleConnectionRegistry } from "@/lib/connection-registry";

vi.mock("@spineworkspace/design-system", () => ({
  Button: ({ variant: _variant, size: _size, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: string; size?: string }) =>
    createElement("button", props),
  Panel: ({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) =>
    createElement("section", null, createElement("h3", null, title), actions, children),
  Banner: ({ title, children }: { title: string; children: ReactNode }) => createElement("aside", null, title, " ", children),
  StatusPill: ({ children }: { children: ReactNode }) => createElement("span", null, children),
}));

import { ConnectionRegistry } from "./connection-registry";

const scope = "fixture-owned-workspace";
const available = { organization_installation: "available", managed_intent: "available", tenant_connection: "available", mcp_server: "available" } as const;
const organization: ConsoleConnection = {
  id: "organization_installation:1", source: "organization_installation", ownershipMode: "platform_managed", subject: "organization",
  broker: "vercel_connect", providerKey: "github", grantedScopes: null, status: "active", verification: "readback",
  lastVerifiedAt: "2026-11-12T10:04:00.000Z", updatedAt: "2026-11-12T10:04:00.000Z", yours: false,
};
const host: ConsoleConnection = {
  ...organization, id: "mcp_server:1", source: "mcp_server", ownershipMode: "host_managed", broker: "host",
  providerKey: "mcp:Customer Server", status: "pending", verification: "none", lastVerifiedAt: null,
};
let registry: ConsoleConnectionRegistry;
let requests: Array<{ path: string; init?: RequestInit }>;
let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  registry = { connections: [], sources: { ...available } };
  requests = [];
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    requests.push({ path: String(input), init });
    return Response.json(registry);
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

async function render() {
  await act(async () => {
    root.render(createElement(SWRConfig, { value: { provider: () => new Map(), dedupingInterval: 0 } },
      createElement(ConnectionRegistry, { scope })));
  });
}

it("shows Spine-managed and host-managed connections with how each status is known", async () => {
  registry = { connections: [organization, host], sources: { ...available } };
  await render();
  expect(requests[0]?.path).toBe("/api/v1/integration-manager/connection-registry");
  expect(new Headers(requests[0]?.init?.headers).get(BOARD_SCOPE_HEADER)).toBe(scope);
  const rows = Array.from(container.querySelectorAll("tbody tr")).map((row) => row.textContent);
  expect(rows[0]).toContain("github");
  expect(rows[0]).toContain("Spine-managed");
  expect(rows[0]).toContain("Vercel Connect");
  expect(rows[0]).toContain("Confirmed from a stored readback");
  expect(rows[1]).toContain("Host-managed");
  expect(rows[1]).toContain("Not verified");
});

it("shows a Composio connection as the user's own Spine-managed grant, with its status and how it is known", async () => {
  const composio: ConsoleConnection = {
    id: "managed_intent:int-composio-1", source: "managed_intent", ownershipMode: "platform_managed", subject: "user",
    broker: "composio", providerKey: "composio:slack", grantedScopes: null, status: "pending", verification: "runtime",
    lastVerifiedAt: null, updatedAt: "2026-11-23T08:00:00.000Z", yours: true,
  };
  registry = { connections: [composio, { ...composio, id: "managed_intent:int-composio-2", yours: false, status: "active" }], sources: { ...available } };
  await render();
  const rows = Array.from(container.querySelectorAll("tbody tr")).map((row) => row.textContent ?? "");
  expect(rows[0]).toContain("composio:slack");
  expect(rows[0]).toContain("Spine-managed");
  expect(rows[0]).toContain("Composio");
  expect(rows[0]).not.toContain("Legacy");
  expect(rows[0]).toContain("Yours");
  expect(rows[1]).toContain("A member's");
  // Registry records stay visible as declared state; neither row has runtime evidence yet.
  expect(rows[0]).toContain("Registry record: Pending");
  expect(rows[1]).toContain("Registry record: Active");
  expect(rows[0]).toContain("Checked when used");
  for (const row of rows) {
    expect(row).toContain("Unverified");
    expect(row).toContain("Checked only when it is used");
    expect(row).not.toContain("Connected");
  }
});

/** A readback taken a minute ago: inside the resolver's 24-hour freshness window. */
function freshReadback(): ConsoleConnection {
  const recent = new Date(Date.now() - 60_000).toISOString();
  return { ...organization, lastVerifiedAt: recent, updatedAt: recent };
}

it("shows Connected only on the registry owner's readback, and never on a token or binding alone", async () => {
  registry = { connections: [freshReadback(), host], sources: { ...available } };
  await render();
  const rows = Array.from(container.querySelectorAll("tbody tr")).map((row) => row.textContent ?? "");
  expect(rows[0]).toContain("Connected");
  expect(rows[0]).toContain("Confirmed by the registry's readback");
  expect(rows[1]).toContain("Unverified");
  expect(rows[1]).toContain("No runtime evidence yet");
});

it("shows an old readback as Unverified because its evidence is out of date", async () => {
  registry = { connections: [organization], sources: { ...available } };
  await render();
  const row = container.querySelector("tbody tr")?.textContent ?? "";
  expect(row).toContain("Unverified");
  expect(row).toContain("Latest evidence is out of date");
  expect(row).toContain("Registry record: Active");
});

it("shows all eight readiness checks, and reports missing evidence as not reported instead of inventing it", async () => {
  registry = { connections: [freshReadback()], sources: { ...available } };
  await render();
  const checks = Array.from(container.querySelectorAll("[data-dimension]"));
  expect(checks.map((check) => check.getAttribute("data-dimension"))).toEqual([
    "connection", "discovery", "authorization", "execution", "ingestion", "persistence", "continuity", "verification",
  ]);
  expect(checks[0]?.textContent).toContain("Verified");
  expect(checks[0]?.textContent).toContain("registry:organization_installation");
  for (const check of checks.slice(1)) {
    expect(check.textContent).toContain("Not reported");
    expect(check.textContent).toContain("—");
  }
  expect(container.textContent).toContain("1 of 8 verified");
});

it("shows a revoked or disabled record as Disconnected", async () => {
  registry = {
    connections: [
      { ...organization, id: "organization_installation:2", status: "revoked" },
      { ...organization, id: "organization_installation:3", status: "disabled" },
    ],
    sources: { ...available },
  };
  await render();
  const rows = Array.from(container.querySelectorAll("tbody tr")).map((row) => row.textContent ?? "");
  expect(rows[0]).toContain("Disconnected");
  expect(rows[0]).toContain("Revoked");
  expect(rows[1]).toContain("Disconnected");
  expect(rows[1]).toContain("Disabled in Spine");
});

it("says the list may be incomplete when a source cannot be read, instead of showing it as empty", async () => {
  registry = { connections: [], sources: { ...available, tenant_connection: "unavailable" } };
  await render();
  expect(container.textContent).toContain("Some sources could not be read");
  expect(container.textContent).toContain("Tenant connections");
  expect(container.textContent).not.toContain("No connections in this workspace yet.");
});
