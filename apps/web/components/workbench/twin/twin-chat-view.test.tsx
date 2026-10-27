// @vitest-environment jsdom

import { cleanup, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TwinChatView } from "./twin-chat-view";
import type { ContextItemOption } from "./twin-intent-composer";
import { CANONICAL_29_MCP_TOOLS } from "@/lib/agents/role-domain-provisioner";

vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: () => ({
    user: {
      userId: "usr-sales-1",
      email: "rep@spineworkspace.com",
      name: "Sales Rep",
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

const mockModels = [
  {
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
  },
  {
    route_id: "openai:gpt-4o",
    model_id: "gpt-4o",
    provider_id: "openai",
    driver_type: "openai",
    source_kind: "tenant_provider",
    execution_mode: "direct_inference",
    tier_class: "frontier",
    capabilities: ["chat", "coding"],
    observed_at: new Date().toISOString(),
    discovered_via: "dynamic_discovery",
    attestation_level: "server_verified",
    authorization_state: "authorized",
    status: "ready",
    health_status: "healthy",
  },
  {
    route_id: "deepseek:deepseek-r1",
    model_id: "deepseek-reasoner",
    provider_id: "deepseek",
    driver_type: "openai-compatible",
    source_kind: "tenant_provider",
    execution_mode: "direct_inference",
    tier_class: "frontier",
    capabilities: ["chat", "coding", "reasoning"],
    observed_at: new Date().toISOString(),
    discovered_via: "dynamic_discovery",
    attestation_level: "server_verified",
    authorization_state: "authorized",
    status: "ready",
    health_status: "healthy",
  },
  {
    route_id: "ollama:local",
    model_id: "llama3.2",
    provider_id: "ollama",
    driver_type: "openai-compatible",
    source_kind: "host",
    execution_mode: "direct_inference",
    tier_class: "fast",
    capabilities: ["chat"],
    observed_at: new Date().toISOString(),
    discovered_via: "host_report",
    attestation_level: "self_reported",
    authorization_state: "authorized",
    status: "ready",
    health_status: "healthy",
  },
];

describe("TwinChatView (Open WebUI-Grade Interaction Plane)", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn().mockImplementation((url: string, init?: RequestInit) => {
      const urlStr = String(url);
      if (urlStr.includes("/api/ai/models")) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ models: mockModels, count: mockModels.length }),
        });
      }
      if (urlStr.includes("/api/ai/chat")) {
        const body = init?.body ? JSON.parse(String(init.body)) : {};
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              response: `Response to: ${body.message}`,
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

  describe("1. Dynamic Multi-Model Selector", () => {
    it("dynamically loads available models from /api/ai/models and populates selector", async () => {
      render(<TwinChatView />);

      await waitFor(() => {
        expect(screen.getByTestId("twin-model-selector")).toBeDefined();
      });

      const selector = screen.getByTestId("twin-model-selector") as HTMLSelectElement;
      expect(selector.options.length).toBe(4);
      expect(selector.options[0].value).toBe("anthropic:claude-3-7-sonnet");
      expect(selector.options[1].value).toBe("openai:gpt-4o");
      expect(selector.options[2].value).toBe("deepseek:deepseek-r1");
      expect(selector.options[3].value).toBe("ollama:local");
    });

    it("allows switching models and updates selectedRouteId", async () => {
      render(<TwinChatView />);

      await waitFor(() => {
        expect(screen.getByTestId("twin-model-selector")).toBeDefined();
      });

      const selector = screen.getByTestId("twin-model-selector") as HTMLSelectElement;
      fireEvent.change(selector, { target: { value: "deepseek:deepseek-r1" } });

      expect(selector.value).toBe("deepseek:deepseek-r1");
    });

    it("keeps model discovery empty without inventing a platform route", async () => {
      fetchMock.mockImplementation((url: string) => {
        if (String(url).includes("/api/ai/models")) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ models: [], count: 0 }),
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

    it("keeps unavailable discovery non-executable after network failure", async () => {
      fetchMock.mockImplementation((url: string) => {
        if (String(url).includes("/api/ai/models")) {
          return Promise.reject(new Error("Network offline"));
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
  });

  it.each(["discovered", "revoked", undefined])("never sends through a route whose readiness is %s", async (status) => {
    fetchMock.mockImplementation((url: string) => Promise.resolve({ ok: true, json: async () => ({ models: [{ ...mockModels[0], status }] }) }));
    render(<TwinChatView />);
    await screen.findByTestId("twin-model-selector");
    fireEvent.change(screen.getByTestId("composer-input"), { target: { value: "Review the work" } });
    fireEvent.click(screen.getByTestId("assign-goal-btn"));
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/api/ai/chat"))).toBe(false);
    expect(screen.getByRole("status").textContent).toContain("authorized model connection");
  });

  describe("2. Active Agentic Tool Drawer & 29 MCP Tools", () => {
    it("renders drawer toggle button showing initial 29/29 active tool count badge", () => {
      render(<TwinChatView />);

      const toggleBtn = screen.getByTestId("toggle-tool-drawer-btn");
      expect(toggleBtn).toBeDefined();

      const badge = screen.getByTestId("active-tool-count-badge");
      expect(badge.textContent).toBe("29/29");
    });

    it("opens tool drawer on click and renders all 29 ratified semantic MCP tools", async () => {
      render(<TwinChatView />);

      const toggleBtn = screen.getByTestId("toggle-tool-drawer-btn");
      fireEvent.click(toggleBtn);

      expect(screen.getByTestId("twin-tool-drawer")).toBeDefined();
      expect(screen.getByText("Agentic MCP Tools")).toBeDefined();
      expect(screen.getByText("29 Ratified")).toBeDefined();

      // Verify presence of canonical 29 tools
      for (const toolName of CANONICAL_29_MCP_TOOLS) {
        expect(screen.getByTestId(`tool-card-${toolName}`)).toBeDefined();
      }
    });

    it("distinguishes Read vs Write/Approval badges on tools", () => {
      render(<TwinChatView />);
      fireEvent.click(screen.getByTestId("toggle-tool-drawer-btn"));

      const readToolCard = screen.getByTestId("tool-card-get_my_continuity");
      expect(readToolCard.textContent).toContain("Read");

      const writeToolCard = screen.getByTestId("tool-card-approve_action");
      expect(writeToolCard.textContent).toContain("Write · Approval");

      const storeToolCard = screen.getByTestId("tool-card-store_in_spine");
      expect(storeToolCard.textContent).toContain("Write · Approval");
    });

    it("allows toggling individual tools off and updates active count", () => {
      render(<TwinChatView />);
      fireEvent.click(screen.getByTestId("toggle-tool-drawer-btn"));

      const toolToggle = screen.getByTestId("toggle-tool-get_my_continuity");
      fireEvent.click(toolToggle);

      const badge = screen.getByTestId("active-tool-count-badge");
      expect(badge.textContent).toBe("28/29");
    });

    it("provides Disable All and Enable All batch controls", () => {
      render(<TwinChatView />);
      fireEvent.click(screen.getByTestId("toggle-tool-drawer-btn"));

      const disableAllBtn = screen.getByTestId("disable-all-tools-btn");
      fireEvent.click(disableAllBtn);

      const badgeDisabled = screen.getByTestId("active-tool-count-badge");
      expect(badgeDisabled.textContent).toBe("0/29");

      const enableAllBtn = screen.getByTestId("toggle-all-tools-btn");
      fireEvent.click(enableAllBtn);

      const badgeEnabled = screen.getByTestId("active-tool-count-badge");
      expect(badgeEnabled.textContent).toBe("29/29");
    });

    it("expands schema arguments accordion to show tool parameter signatures", () => {
      render(<TwinChatView />);
      fireEvent.click(screen.getByTestId("toggle-tool-drawer-btn"));

      const expandBtn = screen.getByTestId("expand-schema-get_context");
      fireEvent.click(expandBtn);

      expect(screen.getByText("context_type")).toBeDefined();
      expect(screen.getByText("context_id")).toBeDefined();
    });
  });

  describe("3. Bounded Business Context Attachment (TwinIntentComposer)", () => {
    const testAccounts: ContextItemOption[] = [
      {
        id: "acc_acme_corp",
        label: "Acme Corporation",
        secondary: "Enterprise ARR · Technology Anchor",
        category: "account",
        tag: "spine.account:acc_acme_corp",
      },
      {
        id: "acc_stripe_global",
        label: "Stripe Global",
        secondary: "Strategic ARR · Fintech Anchor",
        category: "account",
        tag: "spine.account:acc_stripe_global",
      },
    ];

    const testKpis: ContextItemOption[] = [
      {
        id: "nrr",
        label: "Net Revenue Retention (NRR)",
        secondary: "Customer Success SLA",
        category: "kpi",
        tag: "kpi:nrr",
      },
    ];

    const testEntities: ContextItemOption[] = [
      {
        id: "opp_acme_renewal_2026",
        label: "Acme Master Renewal",
        secondary: "Opportunity · Active",
        category: "entity",
        tag: "entity:opp_acme_renewal_2026",
      },
    ];

    it("renders TwinIntentComposer with interactive attachment popover buttons", () => {
      render(<TwinChatView />);

      expect(screen.getByTestId("twin-intent-composer")).toBeDefined();
      expect(screen.getByTestId("attach-account-btn")).toBeDefined();
      expect(screen.getByTestId("attach-kpi-btn")).toBeDefined();
      expect(screen.getByTestId("attach-entity-btn")).toBeDefined();
      expect(screen.getByTestId("attach-canvas-block-btn")).toBeDefined();
    });

    it("renders clean empty state in popovers when context catalogs are empty by default", () => {
      render(<TwinChatView />);

      fireEvent.click(screen.getByTestId("attach-account-btn"));
      expect(screen.getByText("No accounts found in Spine Context.")).toBeDefined();

      fireEvent.click(screen.getByTestId("attach-kpi-btn"));
      expect(screen.getByText("No KPIs found matching query.")).toBeDefined();

      fireEvent.click(screen.getByTestId("attach-entity-btn"));
      expect(screen.getByText("No operational entities bound to context.")).toBeDefined();
    });

    it("allows attaching an Account anchor reference when bound", async () => {
      render(<TwinChatView availableAccounts={testAccounts} />);

      const attachAccountBtn = screen.getByTestId("attach-account-btn");
      fireEvent.click(attachAccountBtn);

      const acmeOption = screen.getByTestId("select-account-acc_acme_corp");
      fireEvent.click(acmeOption);

      expect(screen.getByTestId("context-pill-spine.account:acc_acme_corp")).toBeDefined();
    });

    it("allows attaching a KPI reference from catalog when bound", async () => {
      render(<TwinChatView availableKpis={testKpis} />);

      const attachKpiBtn = screen.getByTestId("attach-kpi-btn");
      fireEvent.click(attachKpiBtn);

      const nrrOption = screen.getByTestId("select-kpi-nrr");
      fireEvent.click(nrrOption);

      expect(screen.getByTestId("context-pill-kpi:nrr")).toBeDefined();
    });

    it("allows attaching a Spine Entity and Coda Canvas Block", async () => {
      render(<TwinChatView availableEntities={testEntities} />);

      // Attach entity
      fireEvent.click(screen.getByTestId("attach-entity-btn"));
      fireEvent.click(screen.getByTestId("select-entity-opp_acme_renewal_2026"));
      expect(screen.getByTestId("context-pill-entity:opp_acme_renewal_2026")).toBeDefined();

      // Attach canvas block
      fireEvent.click(screen.getByTestId("attach-canvas-block-btn"));
      fireEvent.click(screen.getByTestId("select-canvas-block-canvas_block_kpi_strip"));
      expect(screen.getByTestId("context-pill-canvas_block:kpi_strip")).toBeDefined();
    });

    it("allows removing attached context pills", () => {
      render(<TwinChatView availableAccounts={testAccounts} />);

      fireEvent.click(screen.getByTestId("attach-account-btn"));
      fireEvent.click(screen.getByTestId("select-account-acc_stripe_global"));
      expect(screen.getByTestId("context-pill-spine.account:acc_stripe_global")).toBeDefined();

      fireEvent.click(screen.getByTestId("remove-pill-spine.account:acc_stripe_global"));
      expect(screen.queryByTestId("context-pill-spine.account:acc_stripe_global")).toBeNull();
    });

    it("emits structured contextRefs with chat message payload", async () => {
      render(
        <TwinChatView
          availableAccounts={testAccounts}
          availableKpis={testKpis}
          availableEntities={testEntities}
        />
      );

      await screen.findByTestId("twin-model-selector");
      // Attach Account and KPI
      fireEvent.click(screen.getByTestId("attach-account-btn"));
      fireEvent.click(screen.getByTestId("select-account-acc_acme_corp"));

      fireEvent.click(screen.getByTestId("attach-kpi-btn"));
      fireEvent.click(screen.getByTestId("select-kpi-nrr"));

      // Enter message and submit
      const input = screen.getByTestId("composer-input");
      fireEvent.change(input, { target: { value: "Review Acme expansion opportunities" } });

      const assignBtn = screen.getByTestId("assign-goal-btn");
      fireEvent.click(assignBtn);

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/ai/chat",
          expect.objectContaining({
            method: "POST",
            body: expect.stringContaining('"contextRefs":["spine.account:acc_acme_corp","kpi:nrr"]'),
          })
        );
      });
    });
  });

  describe("4. Persona & Swarm Delegation", () => {
    it("renders persona selector with default Spine Twin Counterpart", () => {
      render(<TwinChatView />);

      const selector = screen.getByTestId("twin-persona-selector") as HTMLSelectElement;
      expect(selector.value).toBe("spine-twin");

      const badge = screen.getByTestId("agent-autonomy-badge");
      expect(badge.textContent).toBe("supervised");
    });

    it("populates role-authorized domain specialists from resolveRoleDomainTriad", () => {
      render(<TwinChatView role="sales-rep" domain="sales" />);

      const selector = screen.getByTestId("twin-persona-selector") as HTMLSelectElement;
      const optionTexts = Array.from(selector.options).map((o) => o.textContent);

      // Verify domain specialist (Deal Sentinel for Sales) is present
      expect(optionTexts.some((t) => t?.includes("Deal Sentinel"))).toBe(true);

      // Verify zero cross-department leakage: Renewal Forecaster (CS) must NOT be present
      expect(optionTexts.some((t) => t?.includes("Renewal Forecaster"))).toBe(false);
    });

    it("switches persona to domain specialist and updates header and autonomy badge", () => {
      render(<TwinChatView role="sales-rep" domain="sales" />);

      const selector = screen.getByTestId("twin-persona-selector") as HTMLSelectElement;
      fireEvent.change(selector, { target: { value: "deal-sentinel" } });

      expect(selector.value).toBe("deal-sentinel");
      expect(screen.getByText("Deal Sentinel")).toBeDefined();
    });

    it("passes active agentId in request payload when delegating prompt turn", async () => {
      render(<TwinChatView role="sales-rep" domain="sales" />);

      const selector = screen.getByTestId("twin-persona-selector") as HTMLSelectElement;
      fireEvent.change(selector, { target: { value: "deal-sentinel" } });

      const input = screen.getByTestId("composer-input");
      fireEvent.change(input, { target: { value: "Triage deal slippage" } });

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
    });
  });

  describe("5. Langfuse-Grade Observability & Memory Trace Plane", () => {
    it("does not fabricate execution evidence on the welcome message", () => {
      render(<TwinChatView />);
      expect(screen.queryByTestId("toggle-trace-btn")).toBeNull();
      expect(screen.queryByTestId("trace-inspector")).toBeNull();
    });

    it.each([409, 202])("shows no successful execution trace for a %s response", async status => {
      fetchMock.mockImplementation((url: string) => Promise.resolve({
        ok: !String(url).includes("/api/ai/chat") || status < 400, status: String(url).includes("/api/ai/chat") ? status : 200,
        json: () => Promise.resolve(String(url).includes("/api/ai/chat")
          ? { response: "Connected model not ready", context_state: "activation_required" }
          : { models: mockModels }),
      }));
      render(<TwinChatView />);
      fireEvent.change(screen.getByTestId("composer-input"), { target: { value: "Review quota" } });
      await screen.findByTestId("twin-model-selector");
      fireEvent.click(screen.getByTestId("assign-goal-btn"));
      await waitFor(() => expect(screen.getByText("Connected model not ready")).toBeDefined());
      expect(screen.queryByTestId("toggle-trace-btn")).toBeNull();
      expect(screen.queryByTestId("trace-inspector")).toBeNull();
    });

    it("displays newly generated trace when assistant responds to user turn", async () => {
      fetchMock.mockImplementation((url: string) => {
        const urlStr = String(url);
        if (urlStr.includes("/api/ai/models")) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ models: mockModels, count: mockModels.length }),
          });
        }
        if (urlStr.includes("/api/ai/chat")) {
          return Promise.resolve({
            ok: true,
            json: () =>
              Promise.resolve({
                response: "Grounded assistant answer with trace",
                context_state: "authorized_bounded",
                provenance: {
                  model_id: "claude-3-7-sonnet-20250219",
                  provider_id: "anthropic",
                  source_kind: "tenant_provider",
                },
                trace: {
                  traceId: "trc_live_chat_12345",
                  totalDurationMs: 350,
                  spans: [
                    {
                      id: "span-ctx-1",
                      name: "context.assemble",
                      durationMs: 70,
                      status: "success",
                      metadata: { recordsRetrieved: 12 },
                    },
                    {
                      id: "span-mod-1",
                      name: "model.inference",
                      durationMs: 270,
                      status: "success",
                      metadata: { ttftMs: 90, inputTokens: 500, outputTokens: 80 },
                    },
                    {
                      id: "span-tool-1",
                      name: "tool.dispatch",
                      durationMs: 5,
                      status: "success",
                      metadata: { toolName: "spine_context_fetch", outcome: "completed" },
                    },
                    {
                      id: "span-gov-1",
                      name: "governance.receipt",
                      durationMs: 5,
                      status: "success",
                      metadata: {
                        receiptId: "rcpt_live_999",
                        manifestDigest: "beef00000000000000000000000000000000000000000000000000000000beef",
                        policyEvaluationStatus: "compliant",
                      },
                    },
                  ],
                  tokenUsage: {
                    inputTokens: 500,
                    outputTokens: 80,
                    totalTokens: 580,
                    estimatedCostUsd: 0.0027,
                  },
                },
              }),
          });
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      });

      render(<TwinChatView />);

      const input = screen.getByTestId("composer-input");
      fireEvent.change(input, { target: { value: "Review quota pacing" } });
      await screen.findByTestId("twin-model-selector");
      fireEvent.click(screen.getByTestId("assign-goal-btn"));

      await waitFor(() => {
        expect(screen.getByText("Grounded assistant answer with trace")).toBeDefined();
      });

      // Only the actual response has execution evidence.
      const traceBtns = screen.getAllByTestId("toggle-trace-btn");
      expect(traceBtns.length).toBe(1);

      // Expand the new assistant message trace
      fireEvent.click(traceBtns[0]);

      await waitFor(() => {
        expect(screen.getByTestId("trace-inspector")).toBeDefined();
        expect(screen.getByTestId("trace-id").textContent).toContain("trc_live_chat_12345");
      });
    });

  });
});
