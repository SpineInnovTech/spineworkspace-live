// @vitest-environment jsdom
import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DescopeSignIn } from "./descope-flow";
const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  me: vi.fn(),
  myTenants: vi.fn(),
  selectTenant: vi.fn(),
  authenticated: true,
  providerProps: {} as { onReady?: () => void; onError?: () => void },
}));
vi.mock("next/navigation", () => ({ useRouter: () => mocks }));
vi.mock("@descope/nextjs-sdk", () => ({ Descope: (props: typeof mocks.providerProps) => { mocks.providerProps=props; return <div>Sign in</div>; } }));
vi.mock("@descope/nextjs-sdk/client", () => ({
  useDescope: () => mocks,
  useSession: () => ({ isAuthenticated: mocks.authenticated, sessionToken: mocks.authenticated ? "test-credential" : undefined }),
  getSessionToken: () => "test-credential",
}));
beforeEach(() => {
  mocks.authenticated = true;
  mocks.me.mockResolvedValue({
    ok: true,
    data: { userTenants: [{ tenantId: "org-a" }, { tenantId: "org-b" }] },
  });
  mocks.myTenants.mockResolvedValue({
    ok: true,
    data: {
      tenants: [
        { id: "org-a", name: "Northstar" },
        { id: "org-b", name: "Acme" },
      ],
    },
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
  vi.useRealTimers();
});

it("shows provider loading, actionable failure, and a retry that retains the entry destination", async () => {
  mocks.authenticated = false;
  vi.useFakeTimers();
  const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
  render(<DescopeSignIn next="/workspace/work/finance/dashboard" />);
  expect(screen.getByRole("status").textContent).toContain("Loading sign-in");
  await act(async () => { vi.advanceTimersByTime(15_000); });
  expect(screen.getByRole("alert").textContent).toContain("Sign-in couldn't load");
  fireEvent.click(screen.getByRole("button", {name:"Reload sign-in"}));
  expect(screen.getByRole("status").textContent).toContain("Loading sign-in");
  act(() => mocks.providerProps.onReady?.());
  expect(screen.queryByRole("status")).toBeNull();
  expect(screen.queryByRole("alert")).toBeNull();
  expect(fetcher).not.toHaveBeenCalled();
  expect(mocks.replace).not.toHaveBeenCalled();
});
it("exchanges only a newly selected organization JWT and preserves the solution destination", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ error: "tenant_selection_required" }, { status: 409 }))
    .mockResolvedValueOnce(Response.json({ returnTo: "/workspace/work/sales/dashboard" }));
  mocks.selectTenant.mockResolvedValue({ ok: true, data: { sessionJwt: "selected-credential" } });
  vi.stubGlobal("fetch", fetcher);
  render(<DescopeSignIn next="/workspace/work/sales/dashboard" />);
  fireEvent.click(await screen.findByRole("button", { name: "Northstar" }));
  await waitFor(() =>
    expect(mocks.replace).toHaveBeenCalledWith("/workspace/work/sales/dashboard")
  );
  expect(mocks.myTenants).toHaveBeenCalledWith(["org-a", "org-b"]);
  expect(mocks.selectTenant).toHaveBeenCalledWith("org-a");
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(JSON.parse(fetcher.mock.calls[1][1].body)).toEqual({
    credential: "selected-credential",
    returnTo: "/workspace/work/sales/dashboard",
  });
});
it.each([{ ok: false }, { ok: true, data: {} }])(
  "keeps failed selection recoverable without exchanging the old JWT (%j)",
  async (result) => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(Response.json({ error: "tenant_selection_required" }, { status: 409 }));
    mocks.selectTenant.mockResolvedValue(result);
    vi.stubGlobal("fetch", fetcher);
    render(<DescopeSignIn />);
    fireEvent.click(await screen.findByRole("button", { name: "Acme" }));
    await screen.findByText(/couldn't open that organization/i);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(mocks.replace).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Northstar" })).toBeTruthy();
  }
);
it("never offers organizations absent from verified memberships", async () => {
  mocks.myTenants.mockResolvedValue({
    ok: true,
    data: {
      tenants: [
        { id: "org-a", name: "Northstar" },
        { id: "foreign", name: "Foreign" },
      ],
    },
  });
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(Response.json({ error: "tenant_selection_required" }, { status: 409 }))
  );
  render(<DescopeSignIn />);
  await screen.findByRole("button", { name: "Northstar" });
  expect(screen.queryByRole("button", { name: "Foreign" })).toBeNull();
});
it("handles organization-directory failure without an exchange loop", async () => {
  mocks.me.mockResolvedValue({ ok: false });
  const fetcher = vi
    .fn()
    .mockResolvedValue(Response.json({ error: "tenant_selection_required" }, { status: 409 }));
  vi.stubGlobal("fetch", fetcher);
  render(<DescopeSignIn />);
  await screen.findByText(/couldn't load your organizations/i);
  expect(fetcher).toHaveBeenCalledTimes(1);
});
it("retries a temporary failure only when requested", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ error: "workspace_unavailable" }, { status: 503 }))
    .mockImplementation(() => new Promise(() => {}));
  vi.stubGlobal("fetch", fetcher);
  render(<DescopeSignIn next="/workspace/my-work" />);
  const retry = await screen.findByRole("button", { name: /retry/i });
  expect(fetcher).toHaveBeenCalledTimes(1);
  fetcher.mockResolvedValueOnce(Response.json({ returnTo: "/workspace/my-work" }));
  fireEvent.click(retry);
  await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/workspace/my-work"));
  expect(fetcher).toHaveBeenCalledTimes(2);
});

it("lets a failed organization directory load retry explicitly", async () => {
  mocks.me.mockResolvedValueOnce({ ok: false });
  const fetcher = vi
    .fn()
    .mockImplementation(async () =>
      Response.json({ error: "tenant_selection_required" }, { status: 409 })
    );
  vi.stubGlobal("fetch", fetcher);
  render(<DescopeSignIn next="/workspace/work/sales/dashboard" />);
  fireEvent.click(await screen.findByRole("button", { name: "Retry workspace entry" }));
  await screen.findByRole("button", { name: "Northstar" });
  expect(fetcher).toHaveBeenCalledTimes(2);
});
