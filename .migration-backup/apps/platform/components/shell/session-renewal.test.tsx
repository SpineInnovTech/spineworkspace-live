// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let root: Root | undefined;
let container: HTMLDivElement;
async function render(element: React.ReactNode) {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => root!.render(element));
}
function cleanup() {
  act(() => root?.unmount());
  container?.remove();
}

const state = vi.hoisted(() => ({ router: { refresh: vi.fn() }, mutate: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => state.router }));
vi.mock("swr", () => ({ mutate: state.mutate }));

import { PlatformSessionRenewal, renewConsoleSession } from "./session-renewal";

const AUTH = "https://auth.example.test/neondb/auth";
const initial = Date.parse("2026-11-20T10:00:00Z");
const seconds = () => Math.floor(Date.now() / 1000);
const tick = () => act(async () => { await vi.advanceTimersByTimeAsync(0); });

type Route = (url: string, init?: RequestInit) => Response | Promise<Response>;
function fetchWith(route: Route) {
  const fetcher = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => route(String(input), init));
  vi.stubGlobal("fetch", fetcher);
  return fetcher;
}
const json = (body: unknown, status = 200) => Response.json(body, { status });

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers();
  vi.setSystemTime(initial);
  state.router.refresh.mockClear();
  state.mutate.mockClear();
  window.history.replaceState({}, "", "/govern/approvals/xpl_1?work=w1#review");
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Console session renewal", () => {
  it("renews against the mounted Console, never the Workspace session endpoint", async () => {
    vi.stubEnv("NEXT_PUBLIC_CONSOLE_BASE_PATH", "/platform-console");
    const fetcher = fetchWith((url) =>
      url === `${AUTH}/token` ? json({ token: "a.b.c" }) : json({ credentialExpiresAt: seconds() + 900 }),
    );
    await renewConsoleSession(AUTH, new AbortController().signal);
    expect(fetcher.mock.calls[1][0]).toBe("/platform-console/api/v1/auth/session");
  });
  it("exchanges a fresh One Auth credential with the Console and returns its new expiry", async () => {
    const fetcher = fetchWith((url) =>
      url === `${AUTH}/token` ? json({ token: "a.b.c" }) : json({ credentialExpiresAt: seconds() + 900 })
    );
    expect(await renewConsoleSession(AUTH, new AbortController().signal)).toBe(seconds() + 900);
    const [, init] = fetcher.mock.calls[1];
    expect(fetcher.mock.calls[1][0]).toBe("/api/v1/auth/session");
    expect(JSON.parse(String(init?.body))).toEqual({ credential: "a.b.c", intent: "renewal" });
  });

  it("asks for a new sign-in when One Auth or the Console ends the session", async () => {
    fetchWith((url) => (url === `${AUTH}/token` ? json({}, 401) : json({})));
    await expect(renewConsoleSession(AUTH, new AbortController().signal)).rejects.toMatchObject({ status: "sign-in-required" });
    fetchWith((url) => (url === `${AUTH}/token` ? json({ token: "a.b.c" }) : json({ error: "console_session_ended" }, 401)));
    await expect(renewConsoleSession(AUTH, new AbortController().signal)).rejects.toMatchObject({ status: "sign-in-required" });
  });

  it("renews in place, keeps the open Work and refreshes data after an expired session", async () => {
    let renewals = 0;
    fetchWith((url, init) => {
      if (url === `${AUTH}/token`) return json({ token: "a.b.c" });
      if (init?.method === "POST") { renewals += 1; return json({ credentialExpiresAt: seconds() + 900 }); }
      return json({ credentialExpiresAt: seconds() - 1 });
    });
    await render(<><PlatformSessionRenewal authUrl={AUTH} /><input aria-label="Work draft" defaultValue="Keep my draft" /></>);
    await tick();
    await tick();
    expect(renewals).toBe(1);
    expect((container.querySelector("input") as HTMLInputElement).value).toBe("Keep my draft");
    expect(window.location.pathname + window.location.search + window.location.hash).toBe("/govern/approvals/xpl_1?work=w1#review");
    expect(state.router.refresh).toHaveBeenCalledOnce();
    expect(container.querySelector('[role="alert"]')).toBeNull();
  });

  it("offers the Console sign-in, returning to this page, when the session has ended", async () => {
    fetchWith((url, init) => {
      if (url === `${AUTH}/token`) return json({ token: "a.b.c" });
      if (init?.method === "POST") return json({ error: "console_session_ended" }, 401);
      return json({ authenticated: false }, 401);
    });
    await render(<PlatformSessionRenewal authUrl={AUTH} />);
    await tick();
    await tick();
    const alert = container.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain("Console session has ended");
    const link = container.querySelector("a")!;
    await act(async () => { link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })); });
    expect(link.getAttribute("href")).toBe(`/login?${new URLSearchParams({ next: "/govern/approvals/xpl_1?work=w1#review" })}`);
  });

  it("reports an unconfigured sign-in endpoint without crashing", async () => {
    fetchWith(() => json({}));
    await render(<PlatformSessionRenewal authUrl={null} />);
    await tick();
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("couldn't renew");
  });
});
