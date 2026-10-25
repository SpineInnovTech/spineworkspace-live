/**
 * @vitest-environment jsdom
 *
 * Empirical Challenge: ConnectHostDrawer Pre-populated Values, Copy Actions & Host Switching
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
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

describe("Empirical Challenge: ConnectHostDrawer Deep Verification", () => {
  let writeTextMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.useFakeTimers();
    writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    cleanup();
    document.body.innerHTML = "";
  });

  it("renders with default props and correctly omits SPINEWORKSPACE_ACCOUNT_ID when accountId is undefined", () => {
    render(
      <ConnectHostDrawer
        open={true}
        onOpenChange={() => {}}
      />
    );

    const bodyText = document.body.textContent || "";
    expect(bodyText).toContain('"SPINEWORKSPACE_MCP_URL": "https://mcp.spineworkspace.com"');
    expect(bodyText).toContain('"SPINEWORKSPACE_TENANT_ID": "tenant_spineworkspace"');
    expect(bodyText).toContain('"SPINEWORKSPACE_ORGANIZATION_ID": "spineworkspace"');
    expect(bodyText).toContain('"SPINEWORKSPACE_CLIENT_ID": "spinenetworkMCP"');
    // Crucial check: accountId is undefined, so SPINEWORKSPACE_ACCOUNT_ID must NOT be present
    expect(bodyText).not.toContain("SPINEWORKSPACE_ACCOUNT_ID");
  });

  it("includes SPINEWORKSPACE_ACCOUNT_ID when explicit accountId is provided", () => {
    render(
      <ConnectHostDrawer
        open={true}
        onOpenChange={() => {}}
        tenantId="tenant_acme_prod"
        organizationId="org_acme_hq"
        clientId="client_cursor_ide"
        accountId="acc_salesforce_123"
      />
    );

    const bodyText = document.body.textContent || "";
    expect(bodyText).toContain('"SPINEWORKSPACE_TENANT_ID": "tenant_acme_prod"');
    expect(bodyText).toContain('"SPINEWORKSPACE_ORGANIZATION_ID": "org_acme_hq"');
    expect(bodyText).toContain('"SPINEWORKSPACE_CLIENT_ID": "client_cursor_ide"');
    expect(bodyText).toContain('"SPINEWORKSPACE_ACCOUNT_ID": "acc_salesforce_123"');
  });

  it("verifies clipboard copy and temporary feedback state for Copy Bridge Config", async () => {
    render(
      <ConnectHostDrawer
        open={true}
        onOpenChange={() => {}}
        tenantId="tenant_xyz"
        organizationId="org_xyz"
        clientId="client_xyz"
        accountId="acc_xyz"
      />
    );

    const copyBtn = screen.getByText("Copy Bridge Config");
    expect(copyBtn).toBeDefined();

    // Click Copy Bridge Config
    fireEvent.click(copyBtn);

    expect(writeTextMock).toHaveBeenCalledTimes(1);
    const copiedText = writeTextMock.mock.calls[0][0];
    const parsed = JSON.parse(copiedText);

    expect(parsed.spinenetworkMCP).toBeDefined();
    expect(parsed.spinenetworkMCP.command).toBe("node");
    expect(parsed.spinenetworkMCP.args[0]).toContain("scripts/spineworkspace-mcp-bridge.mjs");
    expect(parsed.spinenetworkMCP.env.SPINEWORKSPACE_MCP_URL).toBe("https://mcp.spineworkspace.com");
    expect(parsed.spinenetworkMCP.env.SPINEWORKSPACE_TENANT_ID).toBe("tenant_xyz");
    expect(parsed.spinenetworkMCP.env.SPINEWORKSPACE_ORGANIZATION_ID).toBe("org_xyz");
    expect(parsed.spinenetworkMCP.env.SPINEWORKSPACE_CLIENT_ID).toBe("client_xyz");
    expect(parsed.spinenetworkMCP.env.SPINEWORKSPACE_ACCOUNT_ID).toBe("acc_xyz");

    // UI shows "Copied" feedback
    expect(screen.getByText("Copied")).toBeDefined();

    // Advance timer past 2000ms
    act(() => {
      vi.advanceTimersByTime(2100);
    });

    // Reverts back to "Copy Bridge Config"
    expect(screen.getByText("Copy Bridge Config")).toBeDefined();
  });

  it("verifies clipboard copy and temporary feedback state for Copy URL", async () => {
    render(
      <ConnectHostDrawer
        open={true}
        onOpenChange={() => {}}
      />
    );

    const copyUrlBtn = screen.getByText("Copy URL");
    expect(copyUrlBtn).toBeDefined();

    fireEvent.click(copyUrlBtn);

    expect(writeTextMock).toHaveBeenCalledWith("https://mcp.spineworkspace.com/mcp");
    expect(screen.getByText("Copied")).toBeDefined();

    act(() => {
      vi.advanceTimersByTime(2100);
    });

    expect(screen.getByText("Copy URL")).toBeDefined();
  });

  it("allows switching through all host selector rail items and updates active host description", () => {
    render(
      <ConnectHostDrawer
        open={true}
        onOpenChange={() => {}}
        initialHost="chatgpt"
      />
    );

    // Initial ChatGPT
    expect(screen.getByText("ChatGPT Setup Guide:")).toBeDefined();

    // Click Claude
    fireEvent.click(screen.getByText("Claude"));
    expect(screen.getByText("Claude Remote MCP Connector:")).toBeDefined();

    // Click Cursor
    fireEvent.click(screen.getByText("Cursor"));
    expect(screen.getByText("Cursor MCP Config (Features → MCP):")).toBeDefined();

    // Click Devin
    fireEvent.click(screen.getByText("Devin"));
    expect(screen.getByText("Autonomous software development agent operating within cloud sandbox environments.")).toBeDefined();

    // Click Other MCP Hosts
    fireEvent.click(screen.getByText("Other MCP Hosts"));
    expect(screen.getByText("Windsurf, Zed, MCP Inspector, or any standard Model Context Protocol client.")).toBeDefined();
  });

  it("navigates across all operation tabs (One Auth, Verify Proof, Continuity)", () => {
    render(
      <ConnectHostDrawer
        open={true}
        onOpenChange={() => {}}
      />
    );

    // Switch to One Auth tab
    const oneAuthTab = screen.getByRole("tab", { name: "One Auth" });
    fireEvent.keyDown(oneAuthTab, { key: "Enter", code: "Enter" });
    fireEvent.click(oneAuthTab);
    expect(screen.getByText("One Auth Host Binding Ceremony")).toBeDefined();
    expect(screen.getByText("Authorize Host with One Auth")).toBeDefined();

    // Switch to Verify Proof tab
    const verifyTab = screen.getByRole("tab", { name: "Verify Proof" });
    fireEvent.keyDown(verifyTab, { key: "Enter", code: "Enter" });
    fireEvent.click(verifyTab);
    expect(screen.getByText("Governed Canary Verification Probe")).toBeDefined();
    expect(screen.getByText(/Run Canary Probe for ChatGPT/)).toBeDefined();

    // Switch to Continuity tab
    const continuityTab = screen.getByRole("tab", { name: "Continuity" });
    fireEvent.keyDown(continuityTab, { key: "Enter", code: "Enter" });
    fireEvent.click(continuityTab);
    expect(screen.getByText("Available Work Continuity Tokens")).toBeDefined();
    expect(screen.getByText("work_acme_q4_renewal")).toBeDefined();
    expect(screen.getByText("work_security_compliance_audit")).toBeDefined();
  });
});
