/** @vitest-environment jsdom */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ section: "connector-marketplace" }));
vi.mock("next/navigation", () => ({ useParams: () => ({ section: state.section }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/lib/platform/hooks", () => ({
  usePlatformConnectors: () => ({ connectors: [], error: null, isLoading: false, mutate: vi.fn() }),
  usePlatformHealth: () => ({ isOnline: true, isLoading: false }),
  useTriggerSync: () => ({ triggerSync: vi.fn() }),
}));
vi.mock("@/components/connections/provider-authorization-panel", () => ({
  ProviderAuthorizationPanel: ({ browseCatalog }: { browseCatalog?: boolean }) =>
    <div>{browseCatalog ? "Searchable app discovery" : "Registry-only authorization"}</div>,
}));
vi.mock("@/components/iw/views/connected-ecosystem-view", () => ({
  ConnectedEcosystemView: () => <div>Live connection evidence</div>,
}));

import PlatformDynamicPage from "./page";

afterEach(() => { cleanup(); });

describe("marketplace discovery routing", () => {
  it.each(["connector-marketplace", "marketplace", "connected-ecosystem"])("enables discovery at %s without removing live evidence", (section) => {
    state.section = section;
    render(<PlatformDynamicPage />);
    expect(screen.getByRole("heading", { name: "Connector Marketplace" })).toBeTruthy();
    expect(screen.getByText("Searchable app discovery")).toBeTruthy();
    expect(screen.getByText("Live connection evidence")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Integration Manager" }).getAttribute("href")).toBe("/platform/integration-manager");
  });
});
