// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useParams: () => ({ section: "observability" }),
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

describe("Platform Observability", () => {
  it("loads assembly traces instead of a fabricated health table", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          tenantId: "tenant-a",
          traces: [
            {
              fetchRunId: "run-1",
              tenantId: "tenant-a",
              principalId: "principal-a",
              status: "denied",
              latencyMs: 3,
              exclusions: [],
              configSha: null,
              configAuthority: "unknown",
              missReason: "TENANT_MISMATCH",
              startedAt: "2026-10-09T00:00:00.000Z",
              completedAt: "2026-10-09T00:00:00.003Z",
            },
          ],
          invalidations: [],
        })
      )
    );

    render(<PlatformDynamicPage section="observability" />);

    await waitFor(() => {
      expect(screen.getByText(/denied · 3 ms/)).toBeTruthy();
    });
    expect(screen.getByText("Miss: TENANT_MISMATCH")).toBeTruthy();
    expect(screen.getByText(/Context assembly traces for this tenant/)).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/Open in control plane/);
    expect(document.body.textContent).not.toMatch(/99\.98%/);
    expect(document.body.textContent).not.toMatch(/Gateway Uptime/);
  });
});
