/** @vitest-environment jsdom */
import { cleanup, render, screen, waitFor, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HostConnectionIndicator } from "./host-connection-indicator";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

vi.mock("@/lib/workbench/governed-capability-flow", () => ({
  proposeWorkbenchCapability: vi.fn(async (capId: string) => {
    return {
      status: "proposed",
      plan: { planId: `plan_${capId}_123`, capabilityId: capId },
    };
  }),
  approveWorkbenchCapabilityPlan: vi.fn(async (planId: string) => {
    return {
      status: "executed",
      receiptId: `rcp_echo_${planId}`,
      verification: { state: "reconciled", verified_at: new Date().toISOString() },
    };
  }),
  isGovernedWorkbenchClosureComplete: vi.fn(() => true),
}));

describe("HostConnectionIndicator", () => {
  beforeEach(() => {
    mockPush.mockReset();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).includes("/api/onboarding/host-discovery")) {
          return new Response(
            JSON.stringify({
              hosts: [
                {
                  id: "chatgpt",
                  kind: "host",
                  status: "discovered",
                  mcpServers: 3,
                  skills: 4,
                  plugins: 1,
                  agents: 1,
                },
              ],
            }),
            { status: 200 }
          );
        }
        return new Response("{}", { status: 200 });
      })
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("renders the host connection trigger with verified badge", async () => {
    render(<HostConnectionIndicator />);
    const trigger = await screen.findByRole("button", { name: /Host Connection Status/i });
    expect(trigger).toBeTruthy();
    expect(await screen.findByText("ChatGPT")).toBeTruthy();
    expect(screen.getByText(/Host reported/i)).toBeTruthy();
  });

  it("opens popover displaying the 3 core pillars of Host Connected Environment", async () => {
    render(<HostConnectionIndicator />);
    const trigger = await screen.findByRole("button", { name: /Host Connection Status/i });
    fireEvent.click(trigger);

    // Pillar 1: Host Identity
    expect(await screen.findByText(/1\. Host Identity/i)).toBeTruthy();
    expect(screen.getByText(/Verified \(One Access\)/i)).toBeTruthy();

    // Pillar 2: Capabilities Discovered
    expect(screen.getByText(/2\. Host Capabilities/i)).toBeTruthy();
    expect(screen.getByText(/MCP Servers/i)).toBeTruthy();

    // Pillar 3: Execution Proof
    expect(screen.getByText(/3\. Execution Proof/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Run Canary Probe/i })).toBeTruthy();
  });

  it("executes canary probe and renders reconciled receipt and cross-host continuity token", async () => {
    render(<HostConnectionIndicator />);
    const trigger = await screen.findByRole("button", { name: /Host Connection Status/i });
    fireEvent.click(trigger);

    const probeBtn = await screen.findByRole("button", { name: /Run Canary Probe/i });
    fireEvent.click(probeBtn);

    await waitFor(() => {
      expect(screen.getByText(/Governed Reconciled/i)).toBeTruthy();
      expect(screen.getByText(/rcp_echo_plan_spine\.proof\.echo_123/i)).toBeTruthy();
    });
    expect(screen.queryByText(/rcp_echo_live_/)).toBeNull();
  });

  it("navigates to Host Environments view when footer link is clicked", async () => {
    render(<HostConnectionIndicator />);
    const trigger = await screen.findByRole("button", { name: /Host Connection Status/i });
    fireEvent.click(trigger);

    const detailBtn = await screen.findByRole("button", { name: /Host Environments/i });
    fireEvent.click(detailBtn);

    expect(mockPush).toHaveBeenCalledWith("/workspace/host-environments");
  });

  it("does not invent a host, and offers one connection only when none is reported", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ hosts: [], externalAccounts: [] }), { status: 200 }))
    );
    render(<HostConnectionIndicator />);
    expect(await screen.findByText("No host")).toBeTruthy();
    expect(screen.getByText(/Not connected/i)).toBeTruthy();
    expect(screen.queryByText("ChatGPT")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Host Connection Status/i }));
    expect(await screen.findByRole("button", { name: /Connect a host/i })).toBeTruthy();
    expect(screen.queryByText(/Host connection reused/i)).toBeNull();
  });
});
