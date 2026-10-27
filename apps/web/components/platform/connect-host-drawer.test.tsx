/** @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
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
  afterEach(() => {
    cleanup();
    document.body.innerHTML = "";
  });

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

  it("renders the canonical spinenetworkMCP bridge configuration block and copy button", () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    render(
      <ConnectHostDrawer
        open={true}
        onOpenChange={() => {}}
        initialHost="chatgpt"
        workspaceId="ws_test_123"
        tenantId="tenant_test_abc"
        organizationId="org_test_xyz"
        clientId="client_test_app"
        accountId="acc_test_999"
      />
    );

    expect(screen.getByText("Spine Network MCP Bridge (spinenetworkMCP)")).toBeDefined();
    expect(screen.getByText("Canonical Stdio Bridge")).toBeDefined();

    const bodyText = document.body.textContent || "";
    expect(bodyText).toContain('"spinenetworkMCP"');
    expect(bodyText).toContain('"SPINEWORKSPACE_MCP_URL": "https://mcp.spineworkspace.com"');
    expect(bodyText).toContain('"SPINEWORKSPACE_TENANT_ID": "tenant_test_abc"');
    expect(bodyText).toContain('"SPINEWORKSPACE_ORGANIZATION_ID": "org_test_xyz"');
    expect(bodyText).toContain('"SPINEWORKSPACE_CLIENT_ID": "client_test_app"');
    expect(bodyText).toContain('"SPINEWORKSPACE_ACCOUNT_ID": "acc_test_999"');

    const copyBtn = screen.getByText("Copy Bridge Config");
    expect(copyBtn).toBeDefined();
    fireEvent.click(copyBtn);
    expect(writeTextMock).toHaveBeenCalledWith(expect.stringContaining("spinenetworkMCP"));
  });
});
