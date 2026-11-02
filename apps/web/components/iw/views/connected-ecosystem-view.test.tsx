/** @vitest-environment jsdom */
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ConnectedEcosystemView } from "./connected-ecosystem-view";

vi.mock("@/lib/platform/connected-ecosystem-client", () => ({
  useConnectedEcosystem: () => ({
    loading: false, error: null, refetch: vi.fn(),
    data: {
      version: "connected-ecosystem-evidence.v1", generatedAt: "2026-11-02T00:00:00Z",
      activation: { source: "bootstrap", configVersion: "1", routeCount: 0 },
      routes: [], integrations: [], activeWorkContext: { state: "none" },
      estate: {
        generatedAt: "2026-11-02T00:00:00Z", authoritySet: [], principals: [],
        bindingsByStatus: { verified: 1 }, routesByStatus: { verified: 1 },
        bindings: [{ id: "fixture-binding", provider: "slack", principalId: "usr:unresolved", authType: "oauth", credentialOwner: "chatgpt", status: "verified", hosts: ["chatgpt"], routeCount: 1 }],
        providers: [{ id: "slack", name: "Slack", declared: true, accounts: [{ fingerprint: null, routes: [{ routeId: "fixture-route", host: "chatgpt", accessSurface: "messages", serverId: "fixture-server", routeStatus: "verified", classification: "UNKNOWN_ACCOUNT", evidenceCount: 2 }] }] }],
      },
    },
  }),
}));
vi.mock("@/components/platform/connect-host-drawer", () => ({ ConnectHostDrawer: () => null }));
vi.mock("@/components/platform/ecosystem-activation-bench", () => ({ EcosystemActivationBench: () => null }));
afterEach(cleanup);
it("shows reported connection health without claiming eligibility, received records, or a fabricated reference", () => {
  render(<ConnectedEcosystemView />);
  expect(screen.getByText("Connected")).toBeTruthy();
  expect(screen.getByText("Access checked for each request")).toBeTruthy();
  expect(screen.getByText("Not verified by connection status")).toBeTruthy();
  expect(screen.queryByText("Eligible binding")).toBeNull();
  expect(screen.queryByText("Verified records arrived")).toBeNull();
  expect(document.body.textContent).not.toContain("managed:chatgpt:slack");
});
