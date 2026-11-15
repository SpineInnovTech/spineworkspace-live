/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, cleanup, waitFor, fireEvent } from "@testing-library/react";
import { McpPoolPanel } from "./mcp-pool-panel";
import type { WorkbenchMcpPoolEvidence } from "@spineworkspace/contracts";
import { SPINE_NETWORK_RATIFIED_TOOLS } from "@spineworkspace/contracts";

const MOCK_EVIDENCE: WorkbenchMcpPoolEvidence = {
  version: "workbench-mcp-pool-evidence.v1",
  generatedAt: "2026-10-25T11:00:00.000Z",
  poolHealthy: true,
  services: [
    { id: "svc-crm", name: "CRM Gateway", healthy: true },
    { id: "svc-billing", name: "Billing System", healthy: false },
  ],
  capabilities: [
    { capability: "crm.account.read", serviceId: "svc-crm" },
    { capability: "billing.invoice.query", serviceId: "svc-billing" },
  ],
  spineNetworkMcp: {
    key: "spinenetworkMCP",
    endpoint: "https://mcp.spineworkspace.com",
    requiredEnv: [
      "SPINEWORKSPACE_MCP_URL",
      "SPINEWORKSPACE_TENANT_ID",
      "SPINEWORKSPACE_ORGANIZATION_ID",
      "SPINEWORKSPACE_CLIENT_ID",
    ],
    optionalEnv: ["SPINEWORKSPACE_ACCOUNT_ID"],
    tenantId: "tenant-mock-1",
    organizationId: "org-mock-1",
    clientId: "client-mock-1",
    accountId: "acc-mock-1",
    ratifiedToolCount: 29,
  },
  ratifiedTools: SPINE_NETWORK_RATIFIED_TOOLS,
  discoveredEnvironments: [
    { id: "hce-chatgpt", provider: "ChatGPT (Host 1)", status: "connected", category: "AI Host Runtime" },
    { id: "hce-claude", provider: "Claude Code", status: "discovered", category: "AI Host Runtime" },
    { id: "hce-cursor", provider: "Cursor IDE", status: "discovered", category: "Developer Environment" },
    { id: "con-github", provider: "GitHub", status: "connected", category: "SaaS & VCS" },
  ],
};

describe("McpPoolPanel", () => {
  beforeEach(() => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders loading state initially", () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    render(<McpPoolPanel />);
    expect(screen.getByText("Loading MCP pool evidence…")).toBeDefined();
  });

  it("renders denied state on 401 response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        status: 401,
        ok: false,
      })
    );

    render(<McpPoolPanel />);
    await waitFor(() => {
      expect(screen.getByText("Sign in to read MCP pool bindings.")).toBeDefined();
    });
  });

  it("renders error state when fetch fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        status: 502,
        ok: false,
      })
    );

    render(<McpPoolPanel />);
    await waitFor(() => {
      expect(
        screen.getByText(
          /The MCP pool service did not respond. Invocation still requires a governed capability plan/
        )
      ).toBeDefined();
    });
  });

  it("renders ready state projecting Spine Network MCP, 29 tools, and discovered environments", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        status: 200,
        ok: true,
        json: async () => MOCK_EVIDENCE,
      })
    );

    render(<McpPoolPanel />);

    // 1. Bridge Configuration Card
    await waitFor(() => {
      expect(screen.getByText("Spine Network MCP Bridge (spinenetworkMCP)")).toBeDefined();
    });
    expect(screen.getByText("https://mcp.spineworkspace.com")).toBeDefined();
    expect(screen.getByText("Copy Configuration")).toBeDefined();

    // 2. 29 Ratified Tools
    expect(screen.getByText("29 Ratified Semantic Tools")).toBeDefined();
    expect(screen.getByText("29 ratified tools")).toBeDefined();
    expect(screen.getByText(/Continuity & Context/)).toBeDefined();
    expect(screen.getByText(/Business Context & Work/)).toBeDefined();
    expect(screen.getByText(/Twin & Actions/)).toBeDefined();
    expect(screen.getByText("get_my_continuity")).toBeDefined();

    // Switch to Twin & Actions tab and verify approval badge
    const twinTab = screen.getByRole("tab", { name: /Twin & Actions/ });
    fireEvent.click(twinTab);
    await waitFor(() => {
      expect(screen.getByText("prepare_action")).toBeDefined();
      expect(screen.getAllByText("Interactive Approval Required").length).toBeGreaterThan(0);
    });

    // 3. Connected Environments Discovered via Spine Network
    expect(
      screen.getByText("Connected Environments Discovered via Spine Network")
    ).toBeDefined();
    expect(screen.getByText("Discovery ≠ Eligibility:")).toBeDefined();
    expect(
      screen.getByText(
        /Discovered host environments require authorized tenant bindings before execution/
      )
    ).toBeDefined();
    expect(screen.getByText("ChatGPT (Host 1)")).toBeDefined();
    expect(screen.getByText("Claude Code")).toBeDefined();
    expect(screen.getByText("GitHub")).toBeDefined();
    expect(screen.getByRole("navigation", { name: "MCP Pool" })).toBeDefined();
    expect(screen.getByText("Binding eligibility")).toBeDefined();
    expect(screen.queryByRole("button", { name: "Connect GitHub" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Connect AI Host" })).toBeNull();

    // 4. Legacy Sibling Pool Services & Capabilities (Audit Trail)
    expect(
      screen.getByText("Legacy Sibling Pool Services & Capabilities (Audit Trail)")
    ).toBeDefined();
    expect(screen.getByText("Registered Services")).toBeDefined();
    expect(screen.getByText(/CRM Gateway/)).toBeDefined();
    expect(screen.getByText(/crm\.account\.read/)).toBeDefined();
  });

  it("copies configuration snippet when copy button is clicked", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        status: 200,
        ok: true,
        json: async () => MOCK_EVIDENCE,
      })
    );

    render(<McpPoolPanel />);
    await waitFor(() => {
      expect(screen.getByText("Copy Configuration")).toBeDefined();
    });

    const copyBtn = screen.getByRole("button", { name: /Copy Configuration/ });
    fireEvent.click(copyBtn);

    await waitFor(() => {
      expect(screen.getByText("Copied!")).toBeDefined();
    });
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      expect.stringContaining("scripts/spineworkspace-mcp-bridge.mjs")
    );
  });
});
