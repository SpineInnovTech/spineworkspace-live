// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ router: { refresh: vi.fn() }, refresh: vi.fn(), query: "", path: "/workspace/work/sales/dashboard" }));
vi.mock("next/navigation", () => ({
  usePathname: () => mocks.path,
  useRouter: () => mocks.router,
  useSearchParams: () => new URLSearchParams(mocks.query),
}));
vi.mock("@/lib/workbench/governed-capability-flow", () => ({
  refreshWorkProjectionSurface: mocks.refresh,
}));
import { WorkspaceInitialData } from "./workspace-initial-data";
let state: Record<string, unknown>;
let startFailed: boolean;
const fetcher = vi.fn();
const drain = async () => {
  await act(async () => {
    await Promise.resolve();
  });
};
beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  startFailed = false;
  mocks.query = "";
  mocks.path = "/workspace/work/sales/dashboard";
  state = { providers: [{ state: "syncing" }], projection: { status: "ready", records: 0 } };
  fetcher.mockImplementation(async (_url, init) =>
    init.method === "POST"
      ? Response.json({}, { status: startFailed ? 503 : 200 })
      : Response.json(state)
  );
  vi.stubGlobal("fetch", fetcher);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
it("keeps the Workbench usable while waiting and refreshes only when projected records arrive", async () => {
  render(
    <>
      <WorkspaceInitialData scope="a" />
      <p>Workspace content</p>
    </>
  );
  await drain();
  expect(screen.getByText("Workspace content")).toBeTruthy();
  expect(mocks.refresh).not.toHaveBeenCalled();
  state = {
    providers: [{ state: "healthy", lastCreamyAt: "first" }],
    projection: { status: "ready", records: 3 },
  };
  await act(async () => {
    await vi.advanceTimersByTimeAsync(5000);
  });
  expect(mocks.refresh).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("status").textContent).toMatch(/Full sync in 12 hours/);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(5000);
  });
  expect(mocks.refresh).toHaveBeenCalledTimes(1);
  state = {
    providers: [{ state: "healthy", lastCreamyAt: "first", lastFullSyncAt: "full" }],
    projection: { status: "ready", records: 3 },
  };
  await act(async () => {
    await vi.advanceTimersByTimeAsync(5000);
  });
  expect(mocks.refresh).toHaveBeenCalledTimes(2);
  expect(screen.queryByRole("status")).toBeNull();
});
it("counts the full sync only for providers that have not finished one", async () => {
  const pendingAt = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const completedAt = new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString();
  state = {
    providers: [
      { state: "healthy", lastCreamyAt: completedAt, lastFullSyncAt: completedAt },
      { state: "healthy", lastCreamyAt: pendingAt, coverage: "bounded" },
    ],
    projection: { status: "ready", records: 2 },
  };
  render(<WorkspaceInitialData scope="a" />);
  await drain();
  expect(screen.getByRole("status").textContent).toMatch(/Full sync in 11 hours/);
});
it("keeps a later delta sync from reading as a due full sync", async () => {
  const completedAt = new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString();
  state = {
    providers: [{ state: "syncing", lastCreamyAt: completedAt, lastFullSyncAt: completedAt }],
    projection: { status: "ready", records: 2 },
  };
  render(<WorkspaceInitialData scope="a" />);
  await drain();
  expect(screen.getByRole("status").textContent).toMatch(/Sync in progress/);
  expect(screen.getByRole("status").textContent).not.toMatch(/Full sync is due/);
});
it("provides a resumable setup link with the original work view", async () => {
  render(<WorkspaceInitialData scope="a" />);
  await drain();
  const href = new URL(screen.getByRole("link", { name: "Finish setup" }).getAttribute("href")!, "https://app.test");
  expect(href.pathname).toBe("/workspace/setup");
  expect(href.searchParams.get("next")).toBe(mocks.path);
});
it("mounts only the setup page's data monitor and keeps a successful empty sync incomplete", async () => {
  mocks.path = "/workspace/setup";
  state = { providers: [{ state: "healthy", lastFullSyncAt: "done" }], projection: { status: "ready", records: 0 } };
  render(<><WorkspaceInitialData scope="a" /><WorkspaceInitialData scope="a" presentation="setup" nextPath="/workspace/work/sales/pipeline" /></>);
  await drain();
  expect(fetcher.mock.calls.filter(([, init]) => init.method === "POST")).toHaveLength(1);
  expect(screen.getByText("No records in this view yet")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Open workbench while setup continues" }).getAttribute("href")).toBe("/workspace/work/sales/pipeline");
  expect(screen.queryByRole("link", { name: "Open your workbench" })).toBeNull();
  expect(screen.getByRole("link", { name: "Review received records" }).getAttribute("href")).toBe("/workspace/approvals");
  expect(screen.getByText(/Records received from your AI host first appear for review/)).toBeTruthy();
});
it("shows first-data readiness only after actual projected records arrive", async () => {
  render(<WorkspaceInitialData scope="a" presentation="setup" nextPath="/workspace/work/sales/pipeline" />);
  await drain();
  state = { providers: [{ state: "healthy", lastFullSyncAt: "done" }], projection: { status: "ready", records: 2 } };
  await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
  expect(screen.getByRole("link", { name: "Open your workbench" }).getAttribute("href")).toBe("/workspace/work/sales/pipeline");
  expect(mocks.refresh).not.toHaveBeenCalled();
});
it("preserves a failed admission when status reads succeed and allows retry", async () => {
  startFailed = true;
  state = { providers: [{ state: "not_configured" }], projection: { status: "ready", records: 0 } };
  render(<WorkspaceInitialData scope="a" />);
  await drain();
  expect(screen.getByText("Data connection temporarily unavailable")).toBeTruthy();
  startFailed = false;
  fireEvent.click(screen.getByRole("button", { name: "Check again" }));
  await drain();
  expect(fetcher.mock.calls.filter(([, init]) => init.method === "POST")).toHaveLength(2);
});
it("distinguishes completed empty data from a still-running load", async () => {
  state = {
    providers: [{ state: "healthy", lastFullSyncAt: "done" }],
    projection: { status: "ready", records: 0 },
  };
  render(<WorkspaceInitialData scope="a" />);
  await drain();
  expect(screen.getByText("No records in this view yet")).toBeTruthy();
  expect(mocks.refresh).not.toHaveBeenCalled();
});
it("shows projection failure and never labels it empty or ready", async () => {
  state = { providers: [], projection: { status: "forbidden", records: null } };
  render(<WorkspaceInitialData scope="a" />);
  await drain();
  expect(screen.getByText("You don't have access to this workspace data")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Sign in again" })).toBeTruthy();
});
it("exposes retry when monitoring expires and cancels work on unmount", async () => {
  const view = render(<WorkspaceInitialData scope="a" />);
  await drain();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(145000);
  });
  expect(screen.getByText("Your data is taking longer than expected")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Check again" })).toBeTruthy();
  const count = fetcher.mock.calls.length;
  view.unmount();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(10000);
  });
  expect(fetcher).toHaveBeenCalledTimes(count);
});

it.each([401, 403])(
  "stops monitoring denied admission HTTP %s without presenting an outage",
  async (code) => {
    fetcher.mockResolvedValue(Response.json({ error: "denied" }, { status: code }));
    render(<WorkspaceInitialData scope="a" />);
    await drain();
    expect(
      screen.getByText(
        code === 401
          ? "Sign in again to load your workspace data"
          : "You don't have access to this workspace data"
      )
    ).toBeTruthy();
    expect(screen.getByRole("link", { name: "Sign in again" }).getAttribute("href")).toContain(
      "next=%2Fworkspace%2Fwork%2Fsales%2Fdashboard"
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(20000);
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(mocks.refresh).not.toHaveBeenCalled();
  }
);
it("clears previous readiness when membership is revoked during monitoring", async () => {
  state = { providers: [{ state: "syncing" }], projection: { status: "ready", records: 3 } };
  render(<WorkspaceInitialData scope="a" />);
  await drain();
  expect(mocks.refresh).toHaveBeenCalledTimes(1);
  fetcher.mockResolvedValue(Response.json({ error: "denied" }, { status: 403 }));
  await act(async () => {
    await vi.advanceTimersByTimeAsync(5000);
  });
  expect(screen.getByText("You don't have access to this workspace data")).toBeTruthy();
  expect(screen.queryByText(/Your first data is ready/)).toBeNull();
  expect(mocks.refresh).toHaveBeenCalledTimes(1);
});
it.each([
  { providers: {}, projection: { status: "ready", records: 4 } },
  { providers: [null], projection: { status: "ready", records: 4 } },
  { providers: [], projection: { status: "ready", records: -1 } },
  { providers: [], projection: { status: "ready", records: "4" } },
  { providers: [], projection: null },
])("keeps malformed readiness %j retryable without a crash or ready claim", async (payload) => {
  state = payload;
  render(<WorkspaceInitialData scope="a" />);
  await drain();
  expect(screen.getByText("Data connection temporarily unavailable")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Check again" })).toBeTruthy();
  expect(mocks.refresh).not.toHaveBeenCalled();
});

it("preserves the selected mode, entity and work when recovering an expired session", async () => {
  mocks.query = "mode=table&entity=account%3A123&work=w1";
  fetcher.mockResolvedValue(Response.json({}, { status: 401 }));
  render(<WorkspaceInitialData scope="a" />);
  await drain();
  const destination = "/workspace/work/sales/dashboard?mode=table&entity=account%3A123&work=w1";
  const link = screen.getByRole("link", { name: "Sign in again" });
  expect(new URL(link.getAttribute("href")!, "https://app.test").searchParams.get("next")).toBe(
    destination
  );
  expect(new URL(fetcher.mock.calls[0][0], "https://app.test").searchParams.get("next")).toBe(
    destination
  );
});
