// @vitest-environment jsdom

import { act, createElement, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";

vi.mock("@spineworkspace/design-system", () => ({
  Button: ({ variant: _v, size: _s, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: string; size?: string }) =>
    createElement("button", props),
  Input: (props: InputHTMLAttributes<HTMLInputElement>) => createElement("input", props),
  Panel: ({ title, children }: { title: string; children: ReactNode }) => createElement("section", null, createElement("h3", null, title), children),
  StatusPill: ({ children }: { children: ReactNode }) => createElement("span", { "data-pill": "" }, children),
  Banner: ({ title, children }: { title: string; children: ReactNode }) => createElement("div", { role: "alert" }, title, " ", children),
}));
vi.mock("@spineworkspace/connectors/composio-toolkits", () => ({
  COMPOSIO_TOOLKITS: [
    { slug: "github", name: "GitHub", tier: "managed", scheme: "OAUTH2", categories: ["developer-tools"], tools: 900 },
    { slug: "perplexityai", name: "Perplexity AI", tier: "user-credential", scheme: "API_KEY", categories: ["ai"], tools: 3 },
  ],
}));

import { ComposioApps } from "./composio-apps";

let root: Root;
let container: HTMLDivElement;
const assign = vi.fn();
const calls: Array<{ url: string; method: string; scope: string | null; body?: string }> = [];
let authorizeReply: Record<string, unknown> = { redirectUrl: "https://connect.composio.dev/link/lt_1", expiresAt: "2099-01-01T00:00:00Z" };

beforeEach(() => {
  calls.length = 0;
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  Object.defineProperty(window, "location", { configurable: true, value: { ...window.location, assign } });
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    calls.push({ url, method: init?.method ?? "GET", scope: headers.get(BOARD_SCOPE_HEADER), body: init?.body as string | undefined });
    if (url.endsWith("/authorize")) return Response.json(authorizeReply);
    if (url.endsWith("/revoke"))
      return Response.json({
        state: "revoked",
        provider: "not_confirmed",
        account: { id: "11111111-1111-4111-8111-111111111111", providerId: "github", version: 2, enabled: false, updatedAt: "2026-11-23T00:00:00Z", state: "disabled" },
      });
    return Response.json({
      accounts: [
        { id: "11111111-1111-4111-8111-111111111111", providerId: "github", version: 1, enabled: true, updatedAt: "2026-11-15T00:00:00Z", state: "authorized" },
      ],
    });
  }));
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
  assign.mockReset();
});

async function render(initialQuery?: string) {
  await act(async () => {
    root.render(createElement(SWRConfig, { value: { provider: () => new Map() } }, createElement(ComposioApps, { scope: "scope-a", canConnect: true, initialQuery })));
  });
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
}
const button = (label: string) =>
  [...container.querySelectorAll("button")].find((element) => element.textContent === label)!;

it("shows only the requested app and waits for an explicit connect click", async () => {
  await render("perplexityai");
  const apps = container.querySelector('[aria-label="Apps"]');
  expect(apps?.querySelectorAll("li")).toHaveLength(1);
  expect(apps?.textContent).toContain("Perplexity AI");
  expect(calls.every((call) => call.method === "GET")).toBe(true);
  expect(assign).not.toHaveBeenCalled();
});

it("does not replace a missing exact app with a substring match", async () => {
  await render("perplexity");
  expect(container.textContent).toContain("No app matches the requested catalog entry: perplexity.");
  expect(container.querySelector('[aria-label="Apps"]')).toBeNull();
  expect(calls.every((call) => call.method === "GET")).toBe(true);
});

it("lists provisioned apps, reads back connections and sends Connect to the Connect Link", async () => {
  await render();
  expect(container.textContent).toContain("2 apps");
  expect(container.textContent).toContain("Perplexity AI");
  expect(container.textContent).toContain("Uses your own API key");
  expect(container.textContent).toContain("Connected");
  expect(calls[0]).toMatchObject({ url: "/api/v1/integration-manager/composio", method: "GET", scope: "scope-a" });
  await act(async () => button("Connect").click());
  expect(calls.at(-1)).toMatchObject({ url: "/api/v1/integration-manager/composio/perplexityai/authorize", method: "POST", body: "{}" });
  expect(assign).toHaveBeenCalledWith("https://connect.composio.dev/link/lt_1");
});

it("refuses a non-HTTPS link and filters by search", async () => {
  authorizeReply = { redirectUrl: "http://phish.example", expiresAt: "2099-01-01T00:00:00Z" };
  await render();
  await act(async () => button("Connect").click());
  expect(assign).not.toHaveBeenCalled();
  expect(container.querySelector('[role="alert"]')?.textContent).toContain("not valid");
  const input = container.querySelector("input")!;
  await act(async () => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    setter.call(input, "zzz");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  expect(container.textContent).toContain("No app matches");
  authorizeReply = { redirectUrl: "https://connect.composio.dev/link/lt_1", expiresAt: "2099-01-01T00:00:00Z" };
});

it("offers to retry an unfinished removal, and reads the list again after a failed one", async () => {
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    calls.push({ url, method: init?.method ?? "GET", scope: headers.get(BOARD_SCOPE_HEADER), body: init?.body as string | undefined });
    if (url.endsWith("/revoke"))
      return Response.json({ error: "Spine can no longer use this app, but its removal at Composio was not confirmed. Try again to finish removing it." }, { status: 502 });
    return Response.json({
      accounts: [
        { id: "11111111-1111-4111-8111-111111111111", providerId: "github", version: 3, enabled: false, updatedAt: "2026-11-23T00:00:00Z", state: "disabled", revocation: "incomplete" },
      ],
    });
  }));
  await render();
  const listsBefore = calls.filter((call) => call.method === "GET" && call.url.endsWith("/composio")).length;
  await act(async () => button("Retry removal").click());
  const revoke = calls.find((call) => call.url.endsWith("/revoke"));
  expect(JSON.parse(revoke!.body!)).toEqual({ version: 3 });
  expect(container.textContent).toContain("was not confirmed");
  expect(calls.filter((call) => call.method === "GET" && call.url.endsWith("/composio")).length).toBeGreaterThan(listsBefore);
});

it("removes a connection by revoking its grant, not only hiding it in Spine", async () => {
  await render();
  await act(async () => button("Remove").click());
  const revoke = calls.find((call) => call.url.endsWith("/revoke"));
  expect(revoke).toMatchObject({ url: "/api/v1/integration-manager/composio/github/revoke", method: "POST", scope: "scope-a" });
  expect(JSON.parse(revoke!.body!)).toEqual({ version: 1 });
  expect(calls.some((call) => call.url.endsWith("/disable"))).toBe(false);
  // Provider revocation is not confirmed here, so the person is told to finish it at the provider.
  expect(container.textContent).toContain("Revocation at the provider is not confirmed");
});
