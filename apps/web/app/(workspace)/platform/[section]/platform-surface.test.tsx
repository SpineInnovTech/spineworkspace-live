// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useParams: () => ({ section: "knowledge" }),
}));

vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: () => undefined }),
}));

vi.mock("@/lib/platform/hooks", () => ({
  usePlatformConnectors: () => ({ connectors: [], error: null, mutate: async () => undefined }),
  usePlatformHealth: () => ({ isOnline: true, isLoading: false }),
  useTriggerSync: () => ({ triggerSync: async () => undefined }),
}));

import PlatformDynamicPage from "../_components/platform-section";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("platform surface projection", () => {
  it("shows the tenant knowledge row and not another tenant", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          authorization: "ok",
          fabric: {
            status: "ready",
            data: [
              {
                id: "know-1",
                title: "Northwind renewal brief (DEMO)",
                description: "Usage down 41%.",
                status: "active",
                kind: "knowledge",
              },
            ],
          },
        })
      )
    );
    render(<PlatformDynamicPage section="knowledge" />);
    await waitFor(() => {
      expect(screen.getByText("Northwind renewal brief (DEMO)")).toBeTruthy();
    });
    expect(screen.getByText("Usage down 41%.")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/Other tenant/);
  });

  it("does not invent knowledge when the read is refused", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: "tenant_required" }), { status: 401 }))
    );
    render(<PlatformDynamicPage section="knowledge" />);
    await waitFor(() => {
      expect(screen.getByText("Sign in to read this tenant's records.")).toBeTruthy();
    });
  });
});
