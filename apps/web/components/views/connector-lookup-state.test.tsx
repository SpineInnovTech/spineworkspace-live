// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PlatformClientError } from "@/lib/platform/client";
import PlatformDynamicPage from "@/app/platform/[section]/page";
import { ConnectorMarketplace } from "./connector-marketplace";

const state = vi.hoisted(() => ({
  error: null as Error | null,
  isLoading: false,
  mutate: vi.fn(async () => undefined),
  connectors: [] as Array<{ id: string; provider: string; displayName: string; status: string }>,
}));
vi.mock("next/navigation", () => ({ useParams: () => ({ section: "integration-manager" }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/lib/platform/hooks", () => ({
  usePlatformConnectors: () => ({ ...state, connectorsByProvider: {} }),
  usePlatformHealth: () => ({ isOnline: true, isLoading: false }),
  useConnectProvider: () => ({ connect: vi.fn(), isConnecting: false, error: null }),
  useDisconnectConnector: () => ({ disconnect: vi.fn(), disconnecting: null }),
  useTriggerSync: () => ({ triggerSync: vi.fn(), syncing: null }),
}));

beforeEach(() => { state.error = null; state.isLoading = false; state.connectors = []; });
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe.each([
  ["Integration Manager", PlatformDynamicPage],
  ["Connector Marketplace", ConnectorMarketplace],
] as const)("%s connection lookup", (_label, Surface) => {
  it("shows a retryable unavailable read despite a healthy gateway", () => {
    state.error = new Error("network down");
    render(<Surface />);
    expect(screen.getByRole("alert").textContent).toContain("Connections are unavailable");
    expect(document.body.textContent).not.toContain("No connections reported");
    expect(document.body.textContent).not.toContain("has no rows yet");
    expect(document.body.textContent).not.toContain("0Connected");
    fireEvent.click(screen.getByRole("button", { name: "Retry connections" }));
    expect(state.mutate).toHaveBeenCalledOnce();
  });

  it("does not present retained data as a successful current lookup", () => {
    state.error = new PlatformClientError("Spine Fabric unavailable", 503);
    state.connectors = [{ id: "cached", provider: "gmail", displayName: "Cached Gmail", status: "healthy" }];
    render(<Surface />);
    expect(screen.getByRole("alert").textContent).toContain("Connections are unavailable");
    expect(document.body.textContent).not.toContain("Cached Gmail");
    expect(document.body.textContent).not.toContain("1 connections reported");
  });

  it("distinguishes permission denial from a retriable outage", () => {
    state.error = new PlatformClientError("identity_unavailable", 403);
    render(<Surface />);
    expect(screen.getByRole("alert").textContent).toContain("Access denied");
    expect(screen.queryByRole("button", { name: "Retry connections" })).toBeNull();
    expect(document.body.textContent).not.toContain("0Connected");
  });

  it("shows loading without declaring an empty connection list", () => {
    state.isLoading = true;
    render(<Surface />);
    expect(screen.getByRole("status").textContent).toContain("Loading connections");
    expect(document.body.textContent).not.toContain("No connections reported");
    expect(document.body.textContent).not.toContain("0Connected");
  });

  it("shows an empty connection result only after a successful lookup", () => {
    render(<Surface />);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("button", { name: "Retry connections" })).toBeNull();
    expect(document.body.textContent).toContain(
      _label === "Integration Manager" ? "No connections reported by the gateway." : "0Connected",
    );
  });
});


describe("Integration Manager discovery entry points", () => {
  it.each(["empty", "loading", "unavailable"])("keeps Connect apps accessible when connections are %s", (status) => {
    state.isLoading = status === "loading";
    state.error = status === "unavailable" ? new Error("network down") : null;
    render(<PlatformDynamicPage />);
    expect(screen.getByRole("link", { name: "Connect apps" }).getAttribute("href")).toBe("/platform/connector-marketplace");
    // Without a control-plane origin, fall back to Workbench Integration Manager — not marketplace?view=mine.
    const myConnectionsHref = screen.getByRole("link", { name: "My connections" }).getAttribute("href");
    expect(myConnectionsHref).toBe("/platform/integration-manager");
    expect(myConnectionsHref).not.toContain("view=mine");
    expect(myConnectionsHref).not.toContain("connector-marketplace");
    expect(screen.getByRole("navigation", { name: "Connection Fabric" })).toBeDefined();
    expect(screen.getByRole("heading", { name: "Host Connections" })).toBeDefined();
    expect(screen.getByRole("heading", { name: "ConnectionBindings" })).toBeDefined();
    expect(screen.queryByRole("button", { name: "Connect GitHub" })).toBeNull();
  });
});
