/** @vitest-environment jsdom */
import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ConnectHostDrawer } from "./connect-host-drawer";

// Mock propose and approve capability flow
vi.mock("@/lib/workbench/governed-capability-flow", () => ({
  proposeWorkbenchCapability: vi.fn().mockResolvedValue({
    status: "proposed",
    plan: { id: "plan_test_probe" },
  }),
  approveWorkbenchCapabilityPlan: vi.fn().mockResolvedValue({
    status: "reconciled",
    receiptId: "rcp_probe_verified_123",
  }),
  isGovernedWorkbenchClosureComplete: vi.fn().mockReturnValue(true),
}));

describe("ConnectHostDrawer", () => {
  it("renders dual-funnel header and host profiles when open", () => {
    render(
      <ConnectHostDrawer
        open={true}
        onOpenChange={() => {}}
        initialHost="chatgpt"
      />
    );

    expect(screen.getByText("Spine Network Host Activation")).toBeDefined();
    expect(screen.getByText("Dual-Funnel Activation")).toBeDefined();
    expect(screen.getByText("Outside-In")).toBeDefined();
    expect(screen.getByText("Inside-Out")).toBeDefined();
    expect(screen.getByText("ChatGPT Setup Guide:")).toBeDefined();
  });

  it("switches to Claude profile and displays Claude specific instructions", () => {
    render(
      <ConnectHostDrawer
        open={true}
        onOpenChange={() => {}}
        initialHost="claude"
      />
    );

    expect(screen.getByText("Claude Remote MCP Connector:")).toBeDefined();
    expect(screen.getAllByText("29 Ratified Tools").length).toBeGreaterThan(0);
  });

  it("never outputs raw bearer tokens in config snippets", () => {
    render(
      <ConnectHostDrawer
        open={true}
        onOpenChange={() => {}}
        initialHost="cursor"
      />
    );

    const bodyText = document.body.textContent || "";
    expect(bodyText).not.toContain("Bearer spine_live_");
    expect(bodyText).toContain("https://mcp.spineworkspace.com/mcp");
  });
});
