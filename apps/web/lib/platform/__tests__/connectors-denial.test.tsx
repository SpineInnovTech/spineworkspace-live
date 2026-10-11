// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SWRConfig } from "swr";

import { usePlatformConnectors } from "../hooks";

const assembledRouteUrl =
  "/_workbench/assembled-route?route=platform&section=integration-manager&hydration=operational";

function fabricResponse(status: "ready" | "empty" | "unavailable", data: unknown[] = []) {
  return {
    contractVersion: "workbench-route.v1",
    authorization: "ok",
    degraded: status === "unavailable",
    fabric: { status, data },
  };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function Probe() {
  const { connectors, error, isLoading } = usePlatformConnectors();
  return (
    <div>
      <span data-testid="count">{connectors.length}</span>
      <span data-testid="error-name">{error?.name ?? "none"}</span>
      <span data-testid="error-message">{error?.message ?? "none"}</span>
      <span data-testid="names">{connectors.map((connector) => connector.displayName).join(",")}</span>
      <span data-testid="loading">{String(isLoading)}</span>
    </div>
  );
}

function renderProbe() {
  return render(
    <SWRConfig value={{ provider: () => new Map(), shouldRetryOnError: false }}>
      <Probe />
    </SWRConfig>
  );
}

describe("usePlatformConnectors denial handling", () => {
  beforeEach(() => {
    window.fetch = vi.fn();
  });

  it.each([401, 403])("surfaces a %s denial instead of a healthy empty catalog", async (status) => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: "identity_unavailable", authorization: "denied" }), { status }))
    );

    renderProbe();

    await waitFor(() => expect(screen.getByTestId("error-name").textContent).toBe("PlatformClientError"));
    expect(screen.getByTestId("error-message").textContent).toContain("identity_unavailable");
    // A denial must never render as a healthy empty list.
    expect(screen.getByTestId("count").textContent).toBe("0");
  });

  it("surfaces a network outage instead of a healthy empty list", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down");
      })
    );

    renderProbe();

    await waitFor(() => expect(screen.getByTestId("error-message").textContent).toBe("network down"));
    expect(screen.getByTestId("count").textContent).toBe("0");
  });

  it("surfaces a server failure instead of a healthy empty list", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ error: "gateway_unavailable" }, { status: 503 })));
    renderProbe();

    await waitFor(() => expect(screen.getByTestId("error-message").textContent).toBe("gateway_unavailable"));
    expect(screen.getByTestId("error-name").textContent).toBe("PlatformClientError");
  });

  it("surfaces an unavailable Fabric slice even when the assembler returns 200", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json(fabricResponse("unavailable"))));
    renderProbe();

    await waitFor(() => expect(screen.getByTestId("error-message").textContent).toBe("Spine Fabric unavailable"));
    expect(screen.getByTestId("error-name").textContent).toBe("PlatformClientError");
  });

  it("rejects a malformed assembled response instead of inventing an empty catalog", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ authorization: "ok" })));
    renderProbe();

    await waitFor(() => expect(screen.getByTestId("error-message").textContent).toBe("Invalid Spine Fabric response"));
  });

  it("returns connector projections only from the assembled Fabric endpoint", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify(
              fabricResponse("ready", [
                {
                  id: "conn-1",
                  title: "Gmail",
                  status: "connected",
                  kind: "connector",
                  description: "Connection recorded in Spine Fabric",
                },
              ])
            ),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
      )
    );

    renderProbe();

    await waitFor(() => expect(screen.getByTestId("count").textContent).toBe("1"));
    expect(screen.getByTestId("names").textContent).toBe("Gmail");
    expect(screen.getByTestId("error-name").textContent).toBe("none");
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(assembledRouteUrl, { method: "GET", credentials: "include" });
  });

  it("accepts an explicitly empty authorized Fabric slice", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json(fabricResponse("empty"))));
    renderProbe();

    await waitFor(() => expect(screen.getByTestId("loading").textContent).toBe("false"));
    expect(fetch).toHaveBeenCalledOnce();
    expect(screen.getByTestId("error-name").textContent).toBe("none");
    expect(screen.getByTestId("count").textContent).toBe("0");
  });
});
