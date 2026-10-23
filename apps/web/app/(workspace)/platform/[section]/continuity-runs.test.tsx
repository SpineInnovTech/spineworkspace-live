// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useParams: () => ({ section: "memory-continuity" }),
}));

vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: () => undefined }),
}));

vi.mock("@/lib/platform/hooks", () => ({
  usePlatformConnectors: () => ({ connectors: [], mutate: async () => undefined }),
  usePlatformHealth: () => ({ isOnline: true, isLoading: false }),
  useTriggerSync: () => ({ triggerSync: async () => undefined }),
}));

import PlatformDynamicPage from "../_components/platform-section";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Memory & Continuity", () => {
  it("lists the signed-in tenant's continuity runs", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          tenant_id: "tenant-a",
          runs: [
            {
              run_id: "run-1",
              work_id: "spine-acme",
              capability_id: "crm.account.update",
              reconciliation_state: "reconciled",
            },
          ],
        })
      )
    );

    render(<PlatformDynamicPage section="memory-continuity" />);

    await waitFor(() => {
      expect(screen.getByText("crm.account.update")).toBeTruthy();
    });
    expect(screen.getByText("Work spine-acme")).toBeTruthy();
    expect(screen.getByText("1 continuity runs for this tenant.")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/tenant-b/);
  });

  it("says the read is unavailable when the gateway refuses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: "no" }), { status: 503 }))
    );
    render(<PlatformDynamicPage section="memory-continuity" />);
    await waitFor(() => {
      expect(screen.getAllByText("Continuity runs are unavailable.").length).toBeGreaterThan(0);
    });
  });
});
