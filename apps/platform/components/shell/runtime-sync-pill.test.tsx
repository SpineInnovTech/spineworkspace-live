// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { BoardScopeProvider } from "@/lib/board-scope-context";

const refreshMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: refreshMock }),
  usePathname: () => "/overview",
}));

import { notifyConsoleRuntimeChanged, RuntimeSyncPill } from "./runtime-sync-pill";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  refreshMock.mockReset();
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("RuntimeSyncPill", () => {
  it("syncs with /api/v1/platform/runtime and calls router.refresh() when backend sync revision changes", async () => {
    let callCount = 0;
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      callCount += 1;
      const headers = init?.headers as Record<string, string> | undefined;
      expect(headers?.[BOARD_SCOPE_HEADER]).toBeTruthy();
      return Response.json({
        status: "connected",
        generatedAt: "2026-11-28T11:10:00Z",
        gateway: {
          connected: true,
          commit: callCount === 1 ? "41ce4cf808dd56bc" : "9999aaaabbbbcccc",
        },
        marketplace: {
          counts: { external: 224, internal: 157, domainSkills: 42 },
        },
        sync: {
          revision: callCount === 1 ? "sync:v1:11111111" : "sync:v1:22222222",
          syncedAt: "2026-11-28T11:10:00Z",
        },
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    await act(async () => {
      root.render(
        <BoardScopeProvider
          scope={{
            userId: "u1",
            tenantId: "t1",
            workspaceId: "w1",
          }}
        >
          <RuntimeSyncPill />
        </BoardScopeProvider>
      );
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(container.textContent).toContain("Synced · 41ce4cf");
    expect(refreshMock).not.toHaveBeenCalled();

    await act(async () => {
      notifyConsoleRuntimeChanged("backend:deploy");
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(container.textContent).toContain("Synced · 9999aaa");
    expect(refreshMock).toHaveBeenCalledTimes(1);
  });
});
