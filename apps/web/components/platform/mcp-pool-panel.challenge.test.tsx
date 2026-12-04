/**
 * @vitest-environment jsdom
 *
 * Empirical Challenge: McpPoolPanel State Rendering, 29 Tools by Plane,
 * Discovered Environments, and Copy Clipboard Timing Feedback.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, cleanup, waitFor, fireEvent, act } from "@testing-library/react";
import { McpPoolPanel } from "./mcp-pool-panel";
import type { WorkbenchMcpPoolEvidence } from "@spineworkspace/contracts";
import { SPINE_NETWORK_RATIFIED_TOOLS } from "@spineworkspace/contracts";

const FULL_MOCK_EVIDENCE: WorkbenchMcpPoolEvidence = {
  version: "workbench-mcp-pool-evidence.v1",
  generatedAt: "2026-10-25T11:30:00.000Z",
  poolHealthy: true,
  services: [
    { id: "svc-alpha", name: "Alpha Service", healthy: true },
    { id: "svc-beta", name: "Beta Service", healthy: false },
  ],
  capabilities: [
    { capability: "alpha.read", serviceId: "svc-alpha" },
    { capability: "beta.mutate", serviceId: "svc-beta" },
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
    tenantId: "tenant_emp_test_101",
    organizationId: "org_emp_test_202",
    clientId: "client_emp_test_303",
    accountId: "acc_emp_test_404",
    ratifiedToolCount: 29,
  },
  ratifiedTools: SPINE_NETWORK_RATIFIED_TOOLS,
  discoveredEnvironments: [
    { id: "hce-chatgpt", provider: "ChatGPT (Host 1)", status: "connected", category: "AI Host Runtime" },
    { id: "hce-claude", provider: "Claude Code", status: "discovered", category: "AI Host Runtime" },
    { id: "hce-cursor", provider: "Cursor IDE", status: "discovered", category: "Developer Environment" },
    { id: "hce-devin", provider: "Devin", status: "activation_required", category: "Autonomous Agent" },
    { id: "con-github", provider: "GitHub", status: "connected", category: "SaaS & VCS" },
    { id: "con-salesforce", provider: "Salesforce", status: "connected", category: "CRM & Operational Truth" },
    { id: "con-slack", provider: "Slack", status: "discovered", category: "Communications" },
  ],
};

describe("Empirical Challenge: McpPoolPanel Deep Verification", () => {
  let writeTextMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  describe("1. State Rendering & Error Fallbacks", () => {
    it("renders loading state initially while fetch is pending", () => {
      vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
      render(<McpPoolPanel />);
      expect(screen.getByText("Loading MCP registry evidence…")).toBeDefined();
    });

    it("renders denied state on 401 unauthenticated response", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          status: 401,
          ok: false,
        })
      );

      render(<McpPoolPanel />);
      await waitFor(() => {
        expect(screen.getByText("Sign in to read MCP registry bindings.")).toBeDefined();
      });
      expect(screen.queryByText("Loading MCP registry evidence…")).toBeNull();
      expect(screen.queryByText("Spine Network MCP Bridge (spinenetworkMCP)")).toBeNull();
    });

    it("renders fallback error state on 502 Bad Gateway response", async () => {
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
            /The MCP registry service did not respond. Invocation still requires a governed capability plan/
          )
        ).toBeDefined();
      });
      // When backend is 502, PlatformSurfacePanel also receives 502 and shows unavailable state
      await waitFor(() => {
        expect(
          screen.getByText("This surface could not be read. No catalog was substituted.")
        ).toBeDefined();
      });
    });

    it("renders fallback error state with empty message when assembled-route returns empty data", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn((url: string) => {
          if (typeof url === "string" && url.includes("/api/workbench/mcp-pool")) {
            return Promise.resolve({
              status: 502,
              ok: false,
            });
          }
          // PlatformSurfacePanel assembled-route succeeds with empty list
          return Promise.resolve({
            status: 200,
            ok: true,
            json: async () => ({
              fabric: { status: "ready", data: [] },
            }),
          });
        })
      );

      render(<McpPoolPanel />);
      await waitFor(() => {
        expect(
          screen.getByText(
            /The MCP registry service did not respond. Invocation still requires a governed capability plan/
          )
        ).toBeDefined();
      });
      // PlatformSurfacePanel renders the customized empty prop
      await waitFor(() => {
        expect(screen.getByText("No MCP bindings are recorded for this tenant.")).toBeDefined();
      });
    });

    it("renders fallback error state on 500 Internal Server Error", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          status: 500,
          ok: false,
        })
      );

      render(<McpPoolPanel />);
      await waitFor(() => {
        expect(
          screen.getByText(
            /The MCP registry service did not respond. Invocation still requires a governed capability plan/
          )
        ).toBeDefined();
      });
    });

    it("renders fallback error state when fetch promise rejects with a network error", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockRejectedValue(new Error("Network connection refused"))
      );

      render(<McpPoolPanel />);
      await waitFor(() => {
        expect(
          screen.getByText(
            /The MCP registry service did not respond. Invocation still requires a governed capability plan/
          )
        ).toBeDefined();
      });
    });

    it("handles response with malformed JSON gracefully by rendering error state", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          status: 200,
          ok: true,
          json: async () => {
            throw new SyntaxError("Unexpected token < in JSON at position 0");
          },
        })
      );

      render(<McpPoolPanel />);
      await waitFor(() => {
        expect(
          screen.getByText(
            /The MCP registry service did not respond. Invocation still requires a governed capability plan/
          )
        ).toBeDefined();
      });
    });

    it("cancels state update cleanly if unmounted before fetch resolves", async () => {
      let resolvePromise: (value: unknown) => void;
      const fetchPromise = new Promise((resolve) => {
        resolvePromise = resolve;
      });
      vi.stubGlobal("fetch", vi.fn(() => fetchPromise));

      const { unmount } = render(<McpPoolPanel />);
      unmount();

      // Resolve after unmount
      resolvePromise!({
        status: 200,
        ok: true,
        json: async () => FULL_MOCK_EVIDENCE,
      });

      // No uncaught errors or warnings
    });
  });

  describe("2. Bridge Snippet Scoping & Variations", () => {
    it("renders bridge configuration with full scoped tenant, org, client, and account IDs", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          status: 200,
          ok: true,
          json: async () => FULL_MOCK_EVIDENCE,
        })
      );

      render(<McpPoolPanel />);

      await waitFor(() => {
        expect(screen.getByText("Spine Network MCP Bridge (spinenetworkMCP)")).toBeDefined();
      });

      const pre = document.querySelector("pre code");
      expect(pre).not.toBeNull();
      const config = JSON.parse(pre!.textContent!);

      expect(config.mcpServers.spinenetworkMCP.command).toBe("node");
      expect(config.mcpServers.spinenetworkMCP.args).toEqual(["scripts/spineworkspace-mcp-bridge.mjs"]);
      expect(config.mcpServers.spinenetworkMCP.env).toEqual({
        SPINEWORKSPACE_MCP_URL: "https://mcp.spineworkspace.com",
        SPINEWORKSPACE_TENANT_ID: "tenant_emp_test_101",
        SPINEWORKSPACE_ORGANIZATION_ID: "org_emp_test_202",
        SPINEWORKSPACE_CLIENT_ID: "client_emp_test_303",
        SPINEWORKSPACE_ACCOUNT_ID: "acc_emp_test_404",
      });
    });

    it("omits SPINEWORKSPACE_ACCOUNT_ID when accountId is null or undefined", async () => {
      const evidenceWithoutAccount: WorkbenchMcpPoolEvidence = {
        ...FULL_MOCK_EVIDENCE,
        spineNetworkMcp: {
          ...FULL_MOCK_EVIDENCE.spineNetworkMcp!,
          accountId: null,
        },
      };

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          status: 200,
          ok: true,
          json: async () => evidenceWithoutAccount,
        })
      );

      render(<McpPoolPanel />);

      await waitFor(() => {
        expect(screen.getByText("Spine Network MCP Bridge (spinenetworkMCP)")).toBeDefined();
      });

      const pre = document.querySelector("pre code");
      const config = JSON.parse(pre!.textContent!);
      expect(config.mcpServers.spinenetworkMCP.env.SPINEWORKSPACE_ACCOUNT_ID).toBeUndefined();
      expect(config.mcpServers.spinenetworkMCP.env.SPINEWORKSPACE_TENANT_ID).toBe("tenant_emp_test_101");
    });

    it("renders fallback placeholder snippet when spineNetworkMcp is undefined in payload", async () => {
      const evidenceWithoutSpineNetwork: WorkbenchMcpPoolEvidence = {
        ...FULL_MOCK_EVIDENCE,
        spineNetworkMcp: undefined,
      };

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          status: 200,
          ok: true,
          json: async () => evidenceWithoutSpineNetwork,
        })
      );

      render(<McpPoolPanel />);

      await waitFor(() => {
        expect(screen.getByText("Spine Network MCP Bridge (spinenetworkMCP)")).toBeDefined();
      });

      const pre = document.querySelector("pre code");
      const config = JSON.parse(pre!.textContent!);
      expect(config.mcpServers.spinenetworkMCP.env).toEqual({
        SPINEWORKSPACE_MCP_URL: "https://mcp.spineworkspace.com",
        SPINEWORKSPACE_TENANT_ID: "{tenant_id}",
        SPINEWORKSPACE_ORGANIZATION_ID: "{organization_id}",
        SPINEWORKSPACE_CLIENT_ID: "{client_id}",
      });
    });
  });

  describe("3. 29 Ratified Semantic Tools by Plane", () => {
    it("renders all 13 Continuity & Context tools with Read-Only badges", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          status: 200,
          ok: true,
          json: async () => FULL_MOCK_EVIDENCE,
        })
      );

      render(<McpPoolPanel />);

      await waitFor(() => {
        expect(screen.getByText("29 Ratified Semantic Tools")).toBeDefined();
      });

      // Continuity & Context tab is active by default
      const continuityTabTrigger = screen.getByRole("tab", { name: /Continuity & Context \(13\)/ });
      expect(continuityTabTrigger).toBeDefined();

      const expectedContinuityTools = [
        "get_my_continuity",
        "get_active_context",
        "get_my_focus",
        "get_context",
        "get_changes",
        "get_related",
        "get_history",
        "get_commitments",
        "get_decisions",
        "get_permitted_memory",
        "get_relevant_knowledge",
        "get_context_continuity",
        "get_entity_detail",
      ];

      for (const tool of expectedContinuityTools) {
        expect(screen.getByText(tool)).toBeDefined();
      }

      // In this active tab, all visible tools should be Read-Only
      const readOnlyBadges = screen.getAllByText("Read-Only");
      expect(readOnlyBadges.length).toBe(13);
    });

    it("renders all 8 Business Context & Work tools with Read-Only badges upon tab switch", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          status: 200,
          ok: true,
          json: async () => FULL_MOCK_EVIDENCE,
        })
      );

      render(<McpPoolPanel />);

      await waitFor(() => {
        expect(screen.getByText("29 Ratified Semantic Tools")).toBeDefined();
      });

      const bizContextTab = screen.getByRole("tab", { name: /Business Context & Work \(8\)/ });
      fireEvent.click(bizContextTab);

      const expectedBizTools = [
        "get_goals",
        "get_kpis",
        "get_signals",
        "get_work",
        "get_evidence",
        "get_business_context",
        "get_change_impact",
        "get_impact_summary",
      ];

      await waitFor(() => {
        for (const tool of expectedBizTools) {
          expect(screen.getByText(tool)).toBeDefined();
        }
      });

      const readOnlyBadges = screen.getAllByText("Read-Only");
      expect(readOnlyBadges.length).toBe(8);
    });

    it("renders all 8 Twin & Actions tools with governance distinction on mutating actions", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          status: 200,
          ok: true,
          json: async () => FULL_MOCK_EVIDENCE,
        })
      );

      render(<McpPoolPanel />);

      await waitFor(() => {
        expect(screen.getByText("29 Ratified Semantic Tools")).toBeDefined();
      });

      const twinTab = screen.getByRole("tab", { name: /Twin & Actions \(8\)/ });
      fireEvent.click(twinTab);

      const expectedTwinTools = [
        "ask_twin",
        "assign_twin",
        "get_prepared_work",
        "get_available_actions",
        "prepare_action",
        "get_action_plan",
        "approve_action",
        "store_in_spine",
      ];

      await waitFor(() => {
        for (const tool of expectedTwinTools) {
          expect(screen.getByText(tool)).toBeDefined();
        }
      });

      // The 3 mutating/consequential tools must require interactive approval
      const approvalBadges = screen.getAllByText("Interactive Approval Required");
      expect(approvalBadges.length).toBe(3);

      // 5 non-mutating twin tools are Read-Only
      const readOnlyBadges = screen.getAllByText("Read-Only");
      expect(readOnlyBadges.length).toBe(5);
    });

    it("falls back to SPINE_NETWORK_RATIFIED_TOOLS if ratifiedTools is omitted or empty array", async () => {
      const evidenceWithoutTools: WorkbenchMcpPoolEvidence = {
        ...FULL_MOCK_EVIDENCE,
        ratifiedTools: [],
      };

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          status: 200,
          ok: true,
          json: async () => evidenceWithoutTools,
        })
      );

      render(<McpPoolPanel />);

      await waitFor(() => {
        expect(screen.getByText("29 Ratified Semantic Tools")).toBeDefined();
        expect(screen.getByText("29 ratified tools")).toBeDefined();
      });
    });
  });

  describe("4. Discovered Environments & Invariants", () => {
    it("renders Discovered Connected Environments with Discovery ≠ Eligibility callout", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          status: 200,
          ok: true,
          json: async () => FULL_MOCK_EVIDENCE,
        })
      );

      render(<McpPoolPanel />);

      await waitFor(() => {
        expect(
          screen.getByText("Connected Environments Discovered via Spine Network")
        ).toBeDefined();
      });

      // Invariant check: Discovery is not eligibility
      expect(screen.getByText("Discovery ≠ Eligibility:")).toBeDefined();
      expect(
        screen.getByText(
          /Discovered host environments require authorized tenant bindings before execution/
        )
      ).toBeDefined();

      // Check all 7 providers are rendered
      expect(screen.getByText("ChatGPT (Host 1)")).toBeDefined();
      expect(screen.getByText("Claude Code")).toBeDefined();
      expect(screen.getByText("Cursor IDE")).toBeDefined();
      expect(screen.getByText("Devin")).toBeDefined();
      expect(screen.getByText("GitHub")).toBeDefined();
      expect(screen.getByText("Salesforce")).toBeDefined();
      expect(screen.getByText("Slack")).toBeDefined();

      // Check status label mapping (e.g. activation_required -> "activation required")
      expect(screen.getByText("activation required")).toBeDefined();
    });

    it("handles empty discoveredEnvironments array gracefully without breaking layout", async () => {
      const evidenceWithoutEnvs: WorkbenchMcpPoolEvidence = {
        ...FULL_MOCK_EVIDENCE,
        discoveredEnvironments: [],
      };

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          status: 200,
          ok: true,
          json: async () => evidenceWithoutEnvs,
        })
      );

      render(<McpPoolPanel />);

      await waitFor(() => {
        expect(
          screen.getByText("Connected Environments Discovered via Spine Network")
        ).toBeDefined();
      });
      expect(screen.getByText("Discovery ≠ Eligibility:")).toBeDefined();
    });
  });

  describe("5. Legacy Sibling Pool Audit Details", () => {
    it("renders collapsible legacy services and capabilities", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          status: 200,
          ok: true,
          json: async () => FULL_MOCK_EVIDENCE,
        })
      );

      render(<McpPoolPanel />);

      await waitFor(() => {
        expect(
          screen.getByText("Registry Services & Capabilities (Audit Trail)")
        ).toBeDefined();
      });

      expect(screen.getByText(/Alpha Service/)).toBeDefined();
      expect(screen.getByText(/alpha\.read/)).toBeDefined();
    });

    it("displays empty messages when services and capabilities are empty", async () => {
      const emptyAuditEvidence: WorkbenchMcpPoolEvidence = {
        ...FULL_MOCK_EVIDENCE,
        services: [],
        capabilities: [],
      };

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          status: 200,
          ok: true,
          json: async () => emptyAuditEvidence,
        })
      );

      render(<McpPoolPanel />);

      await waitFor(() => {
        expect(screen.getByText("No sibling services recorded.")).toBeDefined();
        expect(screen.getByText("No capabilities registered.")).toBeDefined();
      });
    });
  });

  describe("6. Copy Interaction, Feedback & Timer Restoration", () => {
    it("copies configuration snippet to clipboard and restores button text after 2000ms", async () => {
      vi.useFakeTimers();

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          status: 200,
          ok: true,
          json: async () => FULL_MOCK_EVIDENCE,
        })
      );

      render(<McpPoolPanel />);

      // Wait for fetch resolution
      await act(async () => {
        await Promise.resolve();
        await Promise.resolve();
      });

      const copyBtn = screen.getByRole("button", { name: /Copy Configuration/ });
      expect(copyBtn).toBeDefined();

      // Click copy
      await act(async () => {
        fireEvent.click(copyBtn);
        await Promise.resolve();
      });

      expect(writeTextMock).toHaveBeenCalledTimes(1);
      const copiedText = writeTextMock.mock.calls[0][0];
      expect(copiedText).toContain('"SPINEWORKSPACE_MCP_URL": "https://mcp.spineworkspace.com"');
      expect(copiedText).toContain('"SPINEWORKSPACE_TENANT_ID": "tenant_emp_test_101"');

      // State is "Copied!"
      expect(screen.getByText("Copied!")).toBeDefined();

      // Advance clock past 2000ms
      act(() => {
        vi.advanceTimersByTime(2100);
      });

      // Restored back to "Copy Configuration"
      expect(screen.getByText("Copy Configuration")).toBeDefined();
      expect(screen.queryByText("Copied!")).toBeNull();

      vi.useRealTimers();
    });

    it("gracefully handles missing clipboard API without crashing", async () => {
      Object.assign(navigator, { clipboard: undefined });

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          status: 200,
          ok: true,
          json: async () => FULL_MOCK_EVIDENCE,
        })
      );

      render(<McpPoolPanel />);

      await waitFor(() => {
        expect(screen.getByText("Copy Configuration")).toBeDefined();
      });

      const copyBtn = screen.getByRole("button", { name: /Copy Configuration/ });
      // Click should be safe no-op
      fireEvent.click(copyBtn);
      expect(screen.getByText("Copy Configuration")).toBeDefined();
    });
  });
});
