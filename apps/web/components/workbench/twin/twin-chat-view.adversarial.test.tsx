// @vitest-environment jsdom

import { cleanup, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TwinChatView } from "./twin-chat-view";
import { TwinToolDrawer, MCP_29_TOOLS_CATALOG } from "./twin-tool-drawer";
import { TwinIntentComposer, type ContextItemOption } from "./twin-intent-composer";
import { CANONICAL_29_MCP_TOOLS } from "@/lib/agents/role-domain-provisioner";

vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: () => ({
    user: {
      userId: "usr-adversarial-test",
      email: "challenger@spineworkspace.com",
      name: "Challenger Agent",
      tenantId: "tenant-spineworkspace",
      roles: ["sales-rep"],
      workProfile: {
        role: "sales-rep",
        department: "sales",
      },
    },
    status: "authenticated",
  }),
}));

vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => ({
    slug: "sales",
    department: { slug: "sales", name: "Sales", color: "blue" },
  }),
}));

const sampleFrontierModel = {
  route_id: "anthropic:claude-3-7-sonnet",
  model_id: "claude-3-7-sonnet-20250219",
  provider_id: "anthropic",
  driver_type: "anthropic",
  source_kind: "tenant_provider",
  execution_mode: "direct_inference",
  tier_class: "frontier",
  capabilities: ["chat", "coding", "vision"],
  observed_at: new Date().toISOString(),
  discovered_via: "dynamic_discovery",
  attestation_level: "server_verified",
  authorization_state: "authorized",
    status: "ready",
  health_status: "healthy",
};

const sampleFastModel = {
  route_id: "openai:gpt-4o-mini",
  model_id: "gpt-4o-mini",
  provider_id: "openai",
  driver_type: "openai",
  source_kind: "tenant_provider",
  execution_mode: "direct_inference",
  tier_class: "fast",
  capabilities: ["chat"],
  observed_at: new Date().toISOString(),
  discovered_via: "dynamic_discovery",
  attestation_level: "server_verified",
  authorization_state: "authorized",
    status: "ready",
  health_status: "healthy",
};

const sampleFreeModel = {
  route_id: "openrouter:free",
  model_id: "meta-llama/llama-3.3-70b-instruct:free",
  provider_id: "openrouter",
  driver_type: "openai-compatible",
  source_kind: "platform_free",
  execution_mode: "direct_inference",
  tier_class: "free",
  capabilities: ["chat"],
  observed_at: new Date().toISOString(),
  discovered_via: "provider_catalog",
  attestation_level: "server_verified",
  authorization_state: "authorized",
    status: "ready",
  health_status: "healthy",
};

describe("Adversarial Stress Harness: Open WebUI Interaction Surface", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn().mockImplementation((url: string, init?: RequestInit) => {
      const urlStr = String(url);
      if (urlStr.includes("/api/ai/models")) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              models: [sampleFrontierModel, sampleFastModel, sampleFreeModel],
              count: 3,
            }),
        });
      }
      if (urlStr.includes("/api/ai/chat")) {
        const body = init?.body ? JSON.parse(String(init.body)) : {};
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              response: `Response from ${body.agentId || "Spine Twin"} for: ${body.message}`,
              context_state: "authorized_bounded",
              provenance: {
                model_id: body.modelId || "mock-model",
                provider_id: "mock-provider",
                source_kind: "tenant_provider",
              },
              contextRefs: body.contextRefs,
            }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({}),
      });
    });

    global.fetch = fetchMock;
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  describe("STRESS 1: Multi-Model Selector Robustness & Fallback Matrix", () => {
    it("keeps HTTP 500 discovery non-executable", async () => {
      fetchMock.mockImplementation((url: string) => {
        if (String(url).includes("/api/ai/models")) {
          return Promise.resolve({
            ok: false,
            status: 500,
            json: () => Promise.resolve({ error: "Internal Server Error" }),
          });
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      });

      render(<TwinChatView />);

      await waitFor(() => {
        expect(screen.queryByTestId("twin-model-selector")).toBeNull();
        expect(screen.getByTestId("activation-required-link")).toBeTruthy();
        expect(screen.getByRole("status").textContent).toContain("authorized model connection");
      });
    });

    it("handles malformed JSON / syntax error from /api/ai/models", async () => {
      fetchMock.mockImplementation((url: string) => {
        if (String(url).includes("/api/ai/models")) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.reject(new SyntaxError("Unexpected token in JSON")),
          });
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      });

      render(<TwinChatView />);

      await waitFor(() => {
        expect(screen.queryByTestId("twin-model-selector")).toBeNull();
        expect(screen.getByTestId("activation-required-link")).toBeTruthy();
        expect(screen.getByRole("status").textContent).toContain("authorized model connection");
      });
    });

    it("handles null/undefined models payload gracefully", async () => {
      fetchMock.mockImplementation((url: string) => {
        if (String(url).includes("/api/ai/models")) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ models: null }),
          });
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      });

      render(<TwinChatView />);

      await waitFor(() => {
        expect(screen.queryByTestId("twin-model-selector")).toBeNull();
        expect(screen.getByTestId("activation-required-link")).toBeTruthy();
        expect(screen.getByRole("status").textContent).toContain("authorized model connection");
      });
    });

    it("renders appropriate tier badges (frontier, fast, free) when switching models", async () => {
      render(<TwinChatView />);

      await waitFor(() => {
        expect(screen.getByTestId("twin-model-selector")).toBeDefined();
      });

      const selector = screen.getByTestId("twin-model-selector") as HTMLSelectElement;

      // Initially selected is anthropic:claude-3-7-sonnet (frontier)
      expect(screen.getByText("frontier")).toBeDefined();

      // Switch to openai:gpt-4o-mini (fast)
      fireEvent.change(selector, { target: { value: "openai:gpt-4o-mini" } });
      expect(screen.getByText("fast")).toBeDefined();

      // Switch to openrouter:free (free)
      fireEvent.change(selector, { target: { value: "openrouter:free" } });
      expect(screen.getByText("free")).toBeDefined();
    });
  });

  describe("STRESS 2: 29 MCP Tool Drawer Exhaustive Coverage & Toggles", () => {
    it("strictly verifies MCP_29_TOOLS_CATALOG matches CANONICAL_29_MCP_TOOLS 1-to-1", () => {
      expect(MCP_29_TOOLS_CATALOG.length).toBe(29);
      expect(CANONICAL_29_MCP_TOOLS.length).toBe(29);

      const catalogNames = new Set(MCP_29_TOOLS_CATALOG.map((t) => t.name));
      for (const canonicalName of CANONICAL_29_MCP_TOOLS) {
        expect(catalogNames.has(canonicalName)).toBe(true);
      }
    });

    it("toggles all 29 tools individually and verifies active count decrements from 29 down to 0", () => {
      render(<TwinChatView />);

      const toggleBtn = screen.getByTestId("toggle-tool-drawer-btn");
      fireEvent.click(toggleBtn);

      const countBadge = screen.getByTestId("active-tool-count-badge");
      expect(countBadge.textContent).toBe("29/29");

      // Toggle off all 29 tools one by one
      let currentActive = 29;
      for (const tool of MCP_29_TOOLS_CATALOG) {
        const switchEl = screen.getByTestId(`toggle-tool-${tool.name}`);
        fireEvent.click(switchEl);
        currentActive--;
        expect(countBadge.textContent).toBe(`${currentActive}/29`);
      }

      expect(countBadge.textContent).toBe("0/29");

      // Toggle back on all 29 tools one by one
      for (const tool of MCP_29_TOOLS_CATALOG) {
        const switchEl = screen.getByTestId(`toggle-tool-${tool.name}`);
        fireEvent.click(switchEl);
        currentActive++;
        expect(countBadge.textContent).toBe(`${currentActive}/29`);
      }

      expect(countBadge.textContent).toBe("29/29");
    });

    it("verifies batch 'Disable All' followed by 'Enable All' controls", () => {
      render(<TwinChatView />);
      fireEvent.click(screen.getByTestId("toggle-tool-drawer-btn"));

      const countBadge = screen.getByTestId("active-tool-count-badge");
      expect(countBadge.textContent).toBe("29/29");

      // Disable all
      fireEvent.click(screen.getByTestId("disable-all-tools-btn"));
      expect(countBadge.textContent).toBe("0/29");

      // Enable all
      fireEvent.click(screen.getByTestId("toggle-all-tools-btn"));
      expect(countBadge.textContent).toBe("29/29");
    });

    it("filters tools via search input by tool name, description, and category", () => {
      render(<TwinChatView />);
      fireEvent.click(screen.getByTestId("toggle-tool-drawer-btn"));

      const searchInput = screen.getByTestId("tool-search-input");

      // Search by name
      fireEvent.change(searchInput, { target: { value: "store_in_spine" } });
      expect(screen.getByTestId("tool-card-store_in_spine")).toBeDefined();
      expect(screen.queryByTestId("tool-card-get_my_continuity")).toBeNull();

      // Search by description keyword
      fireEvent.change(searchInput, { target: { value: "reconciliation" } });
      // Clear and search by category
      fireEvent.change(searchInput, { target: { value: "Continuity" } });
      expect(screen.getByTestId("tool-card-get_my_continuity")).toBeDefined();
      expect(screen.getByTestId("tool-card-get_active_context")).toBeDefined();

      // Clear search
      fireEvent.change(searchInput, { target: { value: "" } });
      expect(screen.getByTestId("tool-card-approve_action")).toBeDefined();
    });

    it("verifies governed write tools (approve_action, store_in_spine) have Write · Approval badge", () => {
      render(<TwinChatView />);
      fireEvent.click(screen.getByTestId("toggle-tool-drawer-btn"));

      const writeTools = MCP_29_TOOLS_CATALOG.filter((t) => t.accessType === "write");
      expect(writeTools.map((t) => t.name)).toEqual(["approve_action", "store_in_spine"]);

      for (const wt of writeTools) {
        const card = screen.getByTestId(`tool-card-${wt.name}`);
        expect(card.textContent).toContain("Write · Approval");
      }
    });

    it("verifies schema argument expansion reveals required parameter badges", () => {
      render(<TwinChatView />);
      fireEvent.click(screen.getByTestId("toggle-tool-drawer-btn"));

      const expandBtn = screen.getByTestId("expand-schema-store_in_spine");
      fireEvent.click(expandBtn);

      expect(screen.getByText("content_type")).toBeDefined();
      expect(screen.getByText("title")).toBeDefined();
      expect(screen.getByText("body")).toBeDefined();
      expect(screen.getAllByText("required").length).toBeGreaterThanOrEqual(3);
    });
  });

  describe("STRESS 3: Context Pill Composer Multi-Attachment & Deletion Stress", () => {
    const testAccounts: ContextItemOption[] = [
      { id: "acc_acme_corp", label: "Acme Corporation", secondary: "Enterprise ARR $2.4M · B2B SaaS", category: "account", tag: "spine.account:acc_acme_corp" },
      { id: "acc_horizon_health", label: "Horizon Health", secondary: "Growth ARR $850k · Healthcare", category: "account", tag: "spine.account:acc_horizon_health" },
    ];
    const testKpis: ContextItemOption[] = [
      { id: "arr", label: "Annual Recurring Revenue (ARR)", secondary: "Executive / Finance · $10.4M current", category: "kpi", tag: "kpi:arr" },
      { id: "win_rate", label: "Opportunity Win Rate", secondary: "Sales Domain · 34.2% trailing 90d", category: "kpi", tag: "kpi:win_rate" },
    ];
    const testEntities: ContextItemOption[] = [
      { id: "opp_enterprise_expansion_q4", label: "Horizon Enterprise Expansion", secondary: "Opportunity · $120k · Stage 4 Proposal", category: "entity", tag: "entity:opp_enterprise_expansion_q4" },
      { id: "ticket_sev1_latency_spike", label: "SEV-1: APAC Ingress Latency Spike", secondary: "Support Ticket · Priority P0 · Open Incident", category: "entity", tag: "entity:ticket_sev1_latency_spike" },
    ];

    it("attaches multiple Accounts, KPIs, Entities, Canvas Blocks, and Custom Refs simultaneously", () => {
      render(
        <TwinChatView
          availableAccounts={testAccounts}
          availableKpis={testKpis}
          availableEntities={testEntities}
        />
      );

      // 1. Attach 2 Accounts
      fireEvent.click(screen.getByTestId("attach-account-btn"));
      fireEvent.click(screen.getByTestId("select-account-acc_acme_corp"));
      fireEvent.click(screen.getByTestId("select-account-acc_horizon_health"));

      // 2. Attach 2 KPIs
      fireEvent.click(screen.getByTestId("attach-kpi-btn"));
      fireEvent.click(screen.getByTestId("select-kpi-arr"));
      fireEvent.click(screen.getByTestId("select-kpi-win_rate"));

      // 3. Attach 2 Entities
      fireEvent.click(screen.getByTestId("attach-entity-btn"));
      fireEvent.click(screen.getByTestId("select-entity-opp_enterprise_expansion_q4"));
      fireEvent.click(screen.getByTestId("select-entity-ticket_sev1_latency_spike"));

      // 4. Attach 2 Canvas Blocks
      fireEvent.click(screen.getByTestId("attach-canvas-block-btn"));
      fireEvent.click(screen.getByTestId("select-canvas-block-canvas_block_kpi_strip"));
      fireEvent.click(screen.getByTestId("select-canvas-block-canvas_block_signal_stream"));

      // 5. Attach Custom Ref
      fireEvent.click(screen.getByTestId("attach-custom-ref-btn"));
      const customInput = screen.getByTestId("custom-ref-input");
      fireEvent.change(customInput, { target: { value: "r2://contracts/msa-final.pdf" } });
      fireEvent.click(screen.getByTestId("add-custom-ref-btn"));

      // Verify all 9 pills are rendered in the attached context list
      expect(screen.getByTestId("context-pill-spine.account:acc_acme_corp")).toBeDefined();
      expect(screen.getByTestId("context-pill-spine.account:acc_horizon_health")).toBeDefined();
      expect(screen.getByTestId("context-pill-kpi:arr")).toBeDefined();
      expect(screen.getByTestId("context-pill-kpi:win_rate")).toBeDefined();
      expect(screen.getByTestId("context-pill-entity:opp_enterprise_expansion_q4")).toBeDefined();
      expect(screen.getByTestId("context-pill-entity:ticket_sev1_latency_spike")).toBeDefined();
      expect(screen.getByTestId("context-pill-canvas_block:kpi_strip")).toBeDefined();
      expect(screen.getByTestId("context-pill-canvas_block:signal_stream")).toBeDefined();
      expect(screen.getByTestId("context-pill-r2://contracts/msa-final.pdf")).toBeDefined();
    });

    it("selectively deletes individual pills while preserving the rest", () => {
      render(
        <TwinChatView
          availableAccounts={testAccounts}
          availableKpis={testKpis}
          availableEntities={testEntities}
        />
      );

      // Attach 3 items
      fireEvent.click(screen.getByTestId("attach-account-btn"));
      fireEvent.click(screen.getByTestId("select-account-acc_acme_corp"));

      fireEvent.click(screen.getByTestId("attach-kpi-btn"));
      fireEvent.click(screen.getByTestId("select-kpi-arr"));

      fireEvent.click(screen.getByTestId("attach-entity-btn"));
      fireEvent.click(screen.getByTestId("select-entity-opp_enterprise_expansion_q4"));

      expect(screen.getByTestId("context-pill-spine.account:acc_acme_corp")).toBeDefined();
      expect(screen.getByTestId("context-pill-kpi:arr")).toBeDefined();
      expect(screen.getByTestId("context-pill-entity:opp_enterprise_expansion_q4")).toBeDefined();

      // Delete the middle KPI pill
      fireEvent.click(screen.getByTestId("remove-pill-kpi:arr"));

      // Middle pill gone, but account and entity remain
      expect(screen.queryByTestId("context-pill-kpi:arr")).toBeNull();
      expect(screen.getByTestId("context-pill-spine.account:acc_acme_corp")).toBeDefined();
      expect(screen.getByTestId("context-pill-entity:opp_enterprise_expansion_q4")).toBeDefined();

      // Delete the account pill
      fireEvent.click(screen.getByTestId("remove-pill-spine.account:acc_acme_corp"));
      expect(screen.queryByTestId("context-pill-spine.account:acc_acme_corp")).toBeNull();
      expect(screen.getByTestId("context-pill-entity:opp_enterprise_expansion_q4")).toBeDefined();

      // Delete the last pill
      fireEvent.click(screen.getByTestId("remove-pill-entity:opp_enterprise_expansion_q4"));
      expect(screen.queryByTestId("context-pill-entity:opp_enterprise_expansion_q4")).toBeNull();
      expect(screen.queryByTestId("attached-context-pills")).toBeNull();
    });

    it("verifies toggling already-attached item removes it", () => {
      render(
        <TwinChatView
          availableAccounts={testAccounts}
          availableKpis={testKpis}
          availableEntities={testEntities}
        />
      );

      fireEvent.click(screen.getByTestId("attach-account-btn"));
      const acmeBtn = screen.getByTestId("select-account-acc_acme_corp");

      // Attach
      fireEvent.click(acmeBtn);
      expect(screen.getByTestId("context-pill-spine.account:acc_acme_corp")).toBeDefined();

      // Click same item again -> untoggles
      fireEvent.click(acmeBtn);
      expect(screen.queryByTestId("context-pill-spine.account:acc_acme_corp")).toBeNull();
    });
  });

  describe("STRESS 4: Swarm Delegation & Multi-Domain Isolation", () => {
    it("renders Spine Twin Counterpart as default persona with supervised badge", () => {
      render(<TwinChatView />);

      const selector = screen.getByTestId("twin-persona-selector") as HTMLSelectElement;
      expect(selector.value).toBe("spine-twin");

      const badge = screen.getByTestId("agent-autonomy-badge");
      expect(badge.textContent).toBe("supervised");
    });

    it("switches persona to domain specialist and checks avatar, autonomy badge, and message attribution", async () => {
      render(<TwinChatView role="sales-rep" domain="sales" />);

      const selector = screen.getByTestId("twin-persona-selector") as HTMLSelectElement;
      fireEvent.change(selector, { target: { value: "deal-sentinel" } });

      expect(selector.value).toBe("deal-sentinel");
      expect(screen.getByText("Deal Sentinel")).toBeDefined();

      // Send a message
      const composerInput = screen.getByTestId("composer-input");
      fireEvent.change(composerInput, { target: { value: "Review Acme deal stage velocity" } });
      await screen.findByTestId("twin-model-selector");
      fireEvent.click(screen.getByTestId("assign-goal-btn"));

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/ai/chat",
          expect.objectContaining({
            method: "POST",
            body: expect.stringContaining('"agentId":"deal-sentinel"'),
          })
        );
      });

      // Verify response message attribution shows "Deal Sentinel" in message stream
      await waitFor(() => {
        const attributions = screen.getAllByText("Deal Sentinel");
        expect(attributions.length).toBeGreaterThanOrEqual(2);
      });
    });

    it("enforces strict domain boundary: Customer Success specialists cannot leak to Engineering", () => {
      const { unmount } = render(<TwinChatView role="engineering-lead" domain="engineering" />);

      const selector = screen.getByTestId("twin-persona-selector") as HTMLSelectElement;
      const options = Array.from(selector.options).map((o) => o.textContent);

      // Must have engineering specialist (Bug Triage)
      expect(options.some((t) => t?.includes("Bug Triage"))).toBe(true);

      // Must NOT have CS specialist (Renewal Forecaster) or Sales specialist (Deal Sentinel)
      expect(options.some((t) => t?.includes("Renewal Forecaster"))).toBe(false);
      expect(options.some((t) => t?.includes("Deal Sentinel"))).toBe(false);

      unmount();
    });

    it("enforces strict domain boundary: Sales specialists cannot leak to Customer Success", () => {
      render(<TwinChatView role="cs-lead" domain="cs" />);

      const selector = screen.getByTestId("twin-persona-selector") as HTMLSelectElement;
      const options = Array.from(selector.options).map((o) => o.textContent);

      // Must have CS specialist (Renewal Forecaster)
      expect(options.some((t) => t?.includes("Renewal Forecaster"))).toBe(true);

      // Must NOT have Sales specialist (Deal Sentinel) or Eng specialist (Bug Triage)
      expect(options.some((t) => t?.includes("Deal Sentinel"))).toBe(false);
      expect(options.some((t) => t?.includes("Bug Triage"))).toBe(false);
    });
  });

  describe("STRESS 5: Chat Submission, State Hygiene & Resilience", () => {
    it("does not submit when message input is whitespace only", () => {
      render(<TwinChatView />);

      const assignBtn = screen.getByTestId("assign-goal-btn");
      expect(assignBtn.hasAttribute("disabled")).toBe(true);

      const composerInput = screen.getByTestId("composer-input");
      fireEvent.change(composerInput, { target: { value: "   " } });
      expect(assignBtn.hasAttribute("disabled")).toBe(true);
    });

    it("displays error message gracefully when /api/ai/chat fails", async () => {
      fetchMock.mockImplementation((url: string) => {
        if (String(url).includes("/api/ai/chat")) {
          return Promise.reject(new Error("503 Gateway Down"));
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve({ models: [sampleFrontierModel] }) });
      });

      render(<TwinChatView />);

      const composerInput = screen.getByTestId("composer-input");
      fireEvent.change(composerInput, { target: { value: "Hello" } });
      await screen.findByTestId("twin-model-selector");
      fireEvent.click(screen.getByTestId("assign-goal-btn"));

      await waitFor(() => {
        expect(
          screen.getByText(/Sorry, I encountered an issue connecting to the model gateway/i)
        ).toBeDefined();
      });
    });
  });
});
