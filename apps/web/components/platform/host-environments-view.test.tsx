/** @vitest-environment jsdom */
import { cleanup, render, screen, waitFor, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HostEnvironmentsView } from "./host-environments-view";

vi.mock("@/lib/platform/connected-ecosystem-client", () => ({
  useConnectedEcosystem: vi.fn(() => ({
    loading: false,
    error: null,
    refetch: vi.fn(),
    data: {
      estate: {
        generatedAt: "2026-10-14T00:00:00.000Z",
        authoritySet: [{ display_name: "One Access Auth0" }],
        principals: ["usr_test_123"],
        bindingsByStatus: { verified: 3 },
        routesByStatus: { verified: 5 },
        providers: [
          {
            id: "salesforce",
            name: "Salesforce CRM",
            declared: true,
            accounts: [
              {
                fingerprint: "acc_sf_123",
                routes: [
                  {
                    routeId: "rt_sf_1",
                    host: "ChatGPT",
                    accessSurface: "mcp",
                    serverId: "mcp-salesforce",
                    routeStatus: "verified",
                    classification: "HOST_EXPOSED",
                    evidenceCount: 1,
                  },
                ],
              },
            ],
          },
        ],
        bindings: [
          {
            id: "bnd_1",
            provider: "salesforce",
            principalId: "usr_test_123",
            authType: "oauth2",
            credentialOwner: "tenant_admin",
            status: "verified",
            hosts: ["ChatGPT"],
            routeCount: 1,
          },
        ],
      },
    },
  })),
}));

vi.mock("@/lib/workbench/governed-capability-flow", () => ({
  proposeWorkbenchCapability: vi.fn(async (capId: string) => {
    return {
      status: "proposed",
      plan: { planId: `plan_${capId}_hce`, capabilityId: capId },
    };
  }),
  approveWorkbenchCapabilityPlan: vi.fn(async (planId: string) => {
    return {
      status: "executed",
      receiptId: `rcp_hce_${planId}`,
      verification: { state: "reconciled", verified_at: new Date().toISOString() },
    };
  }),
  isGovernedWorkbenchClosureComplete: vi.fn(() => true),
}));

describe("HostEnvironmentsView", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("renders header, One Access badge, and summary stat cards", () => {
    render(<HostEnvironmentsView />);

    expect(screen.getByRole("heading", { name: /Host-Connected Environments \(HCE\)/i })).toBeTruthy();
    expect(screen.getByText(/One Access Governed/i)).toBeTruthy();
    expect(screen.getByText(/Connected Hosts/i)).toBeTruthy();
    expect(screen.getByText(/Discovered Assets/i)).toBeTruthy();
    expect(screen.getByText(/Authority Bindings/i)).toBeTruthy();
  });

  it("classifies discovered resources into host-exposed, separately_bound, and unavailable", () => {
    render(<HostEnvironmentsView />);

    expect(screen.getByRole("button", { name: /Host-Exposed/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Separately Bound/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Unavailable/i })).toBeTruthy();
  });

  it("filters items when classification filter button is clicked", () => {
    render(<HostEnvironmentsView />);

    const hostExposedBtn = screen.getByRole("button", { name: /Host-Exposed/i });
    fireEvent.click(hostExposedBtn);

    expect(screen.getByText(/Salesforce CRM \(mcp\)/i)).toBeTruthy();
    expect(screen.queryByText(/Web Browser & Search/i)).toBeNull();
    expect(screen.queryByText(/HubSpot Marketing Automation/i)).toBeNull();
  });

  it("executes canary probe and produces execution evidence ledger with cross-host continuity token", async () => {
    render(<HostEnvironmentsView />);

    const runProbeBtn = screen.getByRole("button", { name: /Run Canary Probe/i });
    fireEvent.click(runProbeBtn);

    await waitFor(() => {
      expect(screen.getByText(/Governed Execution Evidence Ledger/i)).toBeTruthy();
      expect(screen.getByText(/rcp_hce_plan_spine\.proof\.echo_hce/i)).toBeTruthy();
      expect(screen.getByText(/Cross-Host Continuity Token/i)).toBeTruthy();
      expect(screen.getByText(/ctx_business_fabric_master/i)).toBeTruthy();
    });
  });
});
