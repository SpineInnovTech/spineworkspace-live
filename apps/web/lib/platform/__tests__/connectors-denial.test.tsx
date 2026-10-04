// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SWRConfig } from "swr";

import { usePlatformConnectors } from "../hooks";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function Probe() {
  const { connectors, error } = usePlatformConnectors();
  return (
    <div>
      <span data-testid="count">{connectors.length}</span>
      <span data-testid="error-name">{error?.name ?? "none"}</span>
      <span data-testid="error-message">{error?.message ?? "none"}</span>
    </div>
  );
}

function renderProbe() {
  return render(
    <SWRConfig value={{ provider: () => new Map() }}>
      <Probe />
    </SWRConfig>
  );
}

describe("usePlatformConnectors denial handling", () => {
  beforeEach(() => {
    window.fetch = vi.fn();
  });

  it("surfaces a 403 denial instead of an empty catalog", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: "forbidden" }), { status: 403 }))
    );

    renderProbe();

    await waitFor(() => expect(screen.getByTestId("error-name").textContent).toBe("PlatformClientError"));
    expect(screen.getByTestId("error-message").textContent).toContain("forbidden");
    // A denial must never render as a healthy empty list.
    expect(screen.getByTestId("count").textContent).toBe("0");
  });

  it("falls back to an empty list for genuine outages (dev/preview mode)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down");
      })
    );

    renderProbe();

    await waitFor(() => expect(screen.getByTestId("error-name").textContent).toBe("none"));
    expect(screen.getByTestId("count").textContent).toBe("0");
  });

  it("returns live connector rows from the gateway", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              data: {
                connectors: [
                  {
                    id: "conn-1",
                    provider: "gmail",
                    displayName: "Gmail",
                    status: "connected",
                    authType: "oauth",
                    recordCount: 12,
                    lastSyncAt: null,
                  },
                ],
              },
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
      )
    );

    renderProbe();

    await waitFor(() => expect(screen.getByTestId("count").textContent).toBe("1"));
    expect(screen.getByTestId("error-name").textContent).toBe("none");
  });
});