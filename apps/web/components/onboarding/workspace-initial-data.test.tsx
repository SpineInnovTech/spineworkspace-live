// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ router: { refresh: vi.fn() }, refresh: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/workspace/work/sales/dashboard",
  useRouter: () => mocks.router,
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
  expect(screen.getByText("Workspace data temporarily unavailable")).toBeTruthy();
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
