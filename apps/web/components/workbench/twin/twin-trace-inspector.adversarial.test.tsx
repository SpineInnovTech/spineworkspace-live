// @vitest-environment jsdom

import { cleanup, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  TwinTraceInspector,
  type TwinExecutionTrace,
} from "./twin-trace-inspector";
import { TwinChatView } from "./twin-chat-view";

vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: () => ({
    user: {
      userId: "usr-challenger-m3",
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

describe("Adversarial Stress Harness: Langfuse Observability & Trace Plane", () => {
  beforeEach(() => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockImplementation(() => Promise.resolve()),
      },
    });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  describe("1. Null, Undefined & Empty Trace Payloads", () => {
    it("renders empty state gracefully when trace is undefined without throwing", () => {
      expect(() => {
        render(<TwinTraceInspector trace={undefined} />);
      }).not.toThrow();

      expect(screen.getByTestId("trace-empty-state")).toBeDefined();
      expect(screen.getByText("No Execution Trace Captured")).toBeDefined();
      expect(screen.queryByTestId("trace-inspector")).toBeNull();
    });

    it("renders empty state gracefully when trace is null (casted) without throwing", () => {
      expect(() => {
        // @ts-expect-error - testing runtime JavaScript boundary where null is passed
        render(<TwinTraceInspector trace={null} />);
      }).not.toThrow();

      expect(screen.getByTestId("trace-empty-state")).toBeDefined();
      expect(screen.getByText("No Execution Trace Captured")).toBeDefined();
    });

    it("renders inspector gracefully when trace object is completely bare / minimal", () => {
      const minimalTrace: TwinExecutionTrace = {
        traceId: "trc_minimal",
        totalDurationMs: 0,
        spans: [],
      };

      expect(() => {
        render(<TwinTraceInspector trace={minimalTrace} />);
      }).not.toThrow();

      expect(screen.getByTestId("trace-inspector")).toBeDefined();
      expect(screen.getByTestId("trace-id").textContent).toContain("trc_minimal");
      expect(screen.getByTestId("trace-duration").textContent).toContain("0ms");
      // tokenUsage is omitted, so trace-tokens and trace-cost should not render
      expect(screen.queryByTestId("trace-tokens")).toBeNull();
      expect(screen.queryByTestId("trace-cost")).toBeNull();
    });
  });

  describe("2. Missing Spans & Partial Span Subsets", () => {
    it("handles spans array being empty gracefully in all 4 phase sections", () => {
      const traceNoSpans: TwinExecutionTrace = {
        traceId: "trc_empty_spans",
        totalDurationMs: 120,
        spans: [],
      };

      render(<TwinTraceInspector trace={traceNoSpans} />);

      // Waterfall section should render with fallback defaults
      expect(screen.getByTestId("trace-waterfall")).toBeDefined();
      expect(screen.getByTestId("span-context.assemble")).toBeDefined();
      expect(screen.getByTestId("records-retrieved-count").textContent).toContain("0 records retrieved");
      expect(screen.getByTestId("latency-supermemory").textContent).toContain("0ms");
      expect(screen.getByTestId("latency-d1").textContent).toContain("0ms");

      expect(screen.getByTestId("span-model.inference")).toBeDefined();
      expect(screen.getByTestId("metric-ttft").textContent).toContain("TTFT: 0ms");
      expect(screen.getByTestId("metric-cost").textContent).toContain("$0.00000");

      expect(screen.getByTestId("span-tool.dispatch")).toBeDefined();
      expect(screen.getByTestId("tool-dispatch-name").textContent).toContain("spine_context_fetch");
      expect(screen.getByTestId("tool-dispatch-outcome").textContent).toBe("COMPLETED");

      expect(screen.getByTestId("span-governance.receipt")).toBeDefined();
      expect(screen.getByTestId("receipt-id").textContent).toBe("rcpt_none");
      expect(screen.getByTestId("policy-status").textContent).toBe("COMPLIANT");
    });

    it("handles trace with only 1 span (context.assemble) and missing remaining 3 spans", () => {
      const traceOnlyContext: TwinExecutionTrace = {
        traceId: "trc_only_context",
        totalDurationMs: 45,
        spans: [
          {
            id: "span-ctx-single",
            name: "context.assemble",
            durationMs: 45,
            status: "success",
            metadata: { recordsRetrieved: 5 },
          },
        ],
      };

      render(<TwinTraceInspector trace={traceOnlyContext} />);

      expect(screen.getByTestId("span-context.assemble")).toBeDefined();
      expect(screen.getByTestId("records-retrieved-count").textContent).toContain("5 records retrieved");

      // Other 3 spans should render safely with fallback defaults
      expect(screen.getByTestId("span-model.inference")).toBeDefined();
      expect(screen.getByTestId("span-tool.dispatch")).toBeDefined();
      expect(screen.getByTestId("span-governance.receipt")).toBeDefined();
    });

    it("handles trace with only model.inference span", () => {
      const traceOnlyModel: TwinExecutionTrace = {
        traceId: "trc_only_model",
        totalDurationMs: 200,
        spans: [
          {
            id: "span-mod-single",
            name: "model.inference",
            durationMs: 200,
            status: "success",
            metadata: { ttftMs: 50, modelId: "gpt-4o", providerId: "openai" },
          },
        ],
      };

      render(<TwinTraceInspector trace={traceOnlyModel} />);

      expect(screen.getByTestId("span-model.inference")).toBeDefined();
      expect(screen.getByTestId("metric-ttft").textContent).toContain("TTFT: 50ms");
      expect(screen.getByTestId("span-model.inference").textContent).toContain("openai/gpt-4o");
    });
  });

  describe("3. Omission of tokenUsage, receipt, memoryItems, promptParameters", () => {
    it("renders safely when tokenUsage is completely omitted", () => {
      const traceNoTokens: TwinExecutionTrace = {
        traceId: "trc_no_tokens",
        totalDurationMs: 50,
        spans: [],
      };

      render(<TwinTraceInspector trace={traceNoTokens} />);

      // Top bar omits token badge
      expect(screen.queryByTestId("trace-tokens")).toBeNull();
      expect(screen.queryByTestId("trace-cost")).toBeNull();

      // Span 2 falls back to 0 tokens and $0.00000
      expect(screen.getByTestId("metric-tokens").textContent).toContain("Input: 0 / Output: 0");
      expect(screen.getByTestId("metric-cost").textContent).toContain("$0.00000");
    });

    it("renders safely when tokenUsage has no estimatedCostUsd", () => {
      const tracePartialTokens: TwinExecutionTrace = {
        traceId: "trc_partial_tokens",
        totalDurationMs: 80,
        spans: [],
        tokenUsage: {
          inputTokens: 100,
          outputTokens: 50,
          totalTokens: 150,
        },
      };

      render(<TwinTraceInspector trace={tracePartialTokens} />);

      expect(screen.getByTestId("trace-tokens").textContent).toContain("150");
      expect(screen.queryByTestId("trace-cost")).toBeNull();
    });

    it("renders safely when receipt is completely omitted", () => {
      const traceNoReceipt: TwinExecutionTrace = {
        traceId: "trc_no_receipt",
        totalDurationMs: 60,
        spans: [],
      };

      render(<TwinTraceInspector trace={traceNoReceipt} />);

      // Governance panel renders fallback receipt ID and zero digest
      const receiptPanel = screen.getByTestId("governance-receipt-panel");
      expect(receiptPanel.textContent).toContain("rcpt_none");
      expect(receiptPanel.textContent).toContain("0000000000000000000000000000000000000000000000000000000000000000");
    });

    it("renders safely when memoryItems is omitted or empty", () => {
      const traceNoMemory: TwinExecutionTrace = {
        traceId: "trc_no_memory",
        totalDurationMs: 70,
        spans: [],
        memoryItems: [],
      };

      render(<TwinTraceInspector trace={traceNoMemory} />);

      expect(screen.getByText("No personal user memory items retrieved.")).toBeDefined();
      expect(screen.getByText("No org memory records retrieved.")).toBeDefined();
      expect(screen.getByText("No active Supermemory turn context.")).toBeDefined();
    });

    it("renders safely when promptParameters is omitted", () => {
      const traceNoParams: TwinExecutionTrace = {
        traceId: "trc_no_params",
        totalDurationMs: 70,
        spans: [],
      };

      render(<TwinTraceInspector trace={traceNoParams} />);

      expect(screen.getByTestId("param-temperature").textContent).toContain("0.7");
      expect(screen.getByTestId("param-topp").textContent).toContain("0.95");
      expect(screen.queryByTestId("bounded-context-summary")).toBeNull();
      expect(screen.getByTestId("system-prompt-viewer").textContent).toContain(
        "No system prompt metadata available."
      );
    });
  });

  describe("4. Zero and Negative Duration Resilience in Waterfall", () => {
    it("handles zero total duration and zero span durations without NaN style or throwing", () => {
      const traceZeroDuration: TwinExecutionTrace = {
        traceId: "trc_zero_duration",
        totalDurationMs: 0,
        spans: [
          {
            id: "span-ctx-zero",
            name: "context.assemble",
            durationMs: 0,
            status: "success",
            metadata: {},
          },
          {
            id: "span-mod-zero",
            name: "model.inference",
            durationMs: 0,
            status: "success",
            metadata: {},
          },
          {
            id: "span-tool-zero",
            name: "tool.dispatch",
            durationMs: 0,
            status: "success",
            metadata: {},
          },
          {
            id: "span-gov-zero",
            name: "governance.receipt",
            durationMs: 0,
            status: "success",
            metadata: {},
          },
        ],
      };

      expect(() => {
        render(<TwinTraceInspector trace={traceZeroDuration} />);
      }).not.toThrow();

      // Check duration display
      expect(screen.getByTestId("trace-duration").textContent).toContain("0ms");

      // Verify progress bars rendered without NaN width
      const inspector = screen.getByTestId("trace-inspector");
      const progressBars = inspector.querySelectorAll(".rounded-full > div");
      expect(progressBars.length).toBeGreaterThanOrEqual(4);

      for (const bar of progressBars) {
        const width = (bar as HTMLElement).style.width;
        expect(width).not.toContain("NaN");
        expect(width).toMatch(/^\d+(\.\d+)?%$/);
      }
    });

    it("handles negative durations safely (e.g. clock drift or corrupted telemetry)", () => {
      const traceNegativeDuration: TwinExecutionTrace = {
        traceId: "trc_negative_duration",
        totalDurationMs: -150,
        spans: [
          {
            id: "span-ctx-neg",
            name: "context.assemble",
            durationMs: -50,
            status: "failure",
            metadata: {},
          },
          {
            id: "span-mod-neg",
            name: "model.inference",
            durationMs: -100,
            status: "failure",
            metadata: {},
          },
        ],
      };

      expect(() => {
        render(<TwinTraceInspector trace={traceNegativeDuration} />);
      }).not.toThrow();

      const inspector = screen.getByTestId("trace-inspector");
      const progressBars = inspector.querySelectorAll(".rounded-full > div");
      for (const bar of progressBars) {
        const width = (bar as HTMLElement).style.width;
        expect(width).not.toContain("NaN");
        expect(width).toMatch(/^\d+(\.\d+)?%$/);
      }
    });
  });

  describe("5. Multi-Turn Chat Trace Toggling & Independent State Isolation", () => {
    let fetchMock: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      let callCount = 0;
      fetchMock = vi.fn().mockImplementation((url: string) => {
        const urlStr = String(url);
        if (urlStr.includes("/api/ai/models")) {
          return Promise.resolve({
            ok: true,
            json: () =>
              Promise.resolve({
                models: [
                  {
                    route_id: "anthropic:claude-3-7-sonnet",
                    model_id: "claude-3-7-sonnet-20250219",
                    provider_id: "anthropic",
                    driver_type: "anthropic",
                    source_kind: "tenant_provider",
                    execution_mode: "direct_inference",
                    tier_class: "frontier",
                    capabilities: ["chat"],
                    observed_at: new Date().toISOString(),
                    discovered_via: "dynamic_discovery",
                    attestation_level: "server_verified",
                    authorization_state: "authorized",
                    health_status: "healthy",
                  },
                ],
                count: 1,
              }),
          });
        }
        if (urlStr.includes("/api/ai/chat")) {
          callCount++;
          const turnTraceId = `trc_turn_response_${callCount}`;
          return Promise.resolve({
            ok: true,
            json: () =>
              Promise.resolve({
                response: `Response turn #${callCount}`,
                context_state: "authorized_bounded",
                provenance: {
                  model_id: "claude-3-7-sonnet-20250219",
                  provider_id: "anthropic",
                  source_kind: "tenant_provider",
                },
                trace: {
                  traceId: turnTraceId,
                  totalDurationMs: 100 * callCount,
                  spans: [
                    {
                      id: `span-ctx-${callCount}`,
                      name: "context.assemble",
                      durationMs: 30 * callCount,
                      status: "success",
                      metadata: { recordsRetrieved: 5 * callCount },
                    },
                    {
                      id: `span-mod-${callCount}`,
                      name: "model.inference",
                      durationMs: 70 * callCount,
                      status: "success",
                      metadata: {
                        ttftMs: 20 * callCount,
                        inputTokens: 100 * callCount,
                        outputTokens: 25 * callCount,
                      },
                    },
                  ],
                  tokenUsage: {
                    inputTokens: 100 * callCount,
                    outputTokens: 25 * callCount,
                    totalTokens: 125 * callCount,
                    estimatedCostUsd: 0.001 * callCount,
                  },
                },
              }),
          });
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      });

      global.fetch = fetchMock;
    });

    it("verifies independent trace open/close toggling on multiple chat turns without state collision", async () => {
      render(<TwinChatView />);

      // Initial state: welcome message has a Trace button
      const initialTraceBtns = screen.getAllByTestId("toggle-trace-btn");
      expect(initialTraceBtns.length).toBe(1);

      // Open welcome message trace
      fireEvent.click(initialTraceBtns[0]);
      await waitFor(() => {
        expect(screen.getByTestId("trace-inspector")).toBeDefined();
        expect(screen.getByTestId("trace-id").textContent).toContain("trc_welcome_bootstrap");
      });

      // Send first user turn
      const composerInput = screen.getByTestId("composer-input");
      fireEvent.change(composerInput, { target: { value: "Turn 1 request" } });
      fireEvent.click(screen.getByTestId("assign-goal-btn"));

      await waitFor(() => {
        expect(screen.getByText("Response turn #1")).toBeDefined();
      });

      // Send second user turn
      fireEvent.change(composerInput, { target: { value: "Turn 2 request" } });
      fireEvent.click(screen.getByTestId("assign-goal-btn"));

      await waitFor(() => {
        expect(screen.getByText("Response turn #2")).toBeDefined();
      });

      // Now there are 3 assistant messages with Trace buttons:
      // Index 0: Welcome message
      // Index 1: Response turn #1
      // Index 2: Response turn #2
      const traceBtns = screen.getAllByTestId("toggle-trace-btn");
      expect(traceBtns.length).toBe(3);

      // Test 1: Click Turn 1's trace button (Index 1)
      fireEvent.click(traceBtns[1]);
      await waitFor(() => {
        expect(screen.getByTestId("trace-inspector")).toBeDefined();
        // Must show Turn 1's specific traceId
        expect(screen.getByTestId("trace-id").textContent).toContain("trc_turn_response_1");
        expect(screen.getByTestId("trace-duration").textContent).toContain("100ms");
      });

      // Test 2: Click Turn 2's trace button (Index 2)
      fireEvent.click(traceBtns[2]);
      await waitFor(() => {
        expect(screen.getByTestId("trace-inspector")).toBeDefined();
        // Must switch to Turn 2's specific traceId without collision or stale Turn 1 data
        expect(screen.getByTestId("trace-id").textContent).toContain("trc_turn_response_2");
        expect(screen.getByTestId("trace-duration").textContent).toContain("200ms");
      });

      // Test 3: Click Turn 2's trace button again to close
      fireEvent.click(traceBtns[2]);
      await waitFor(() => {
        // Trace panel collapses completely
        expect(screen.queryByTestId("trace-inspector")).toBeNull();
      });

      // Test 4: Click Welcome trace button (Index 0)
      fireEvent.click(traceBtns[0]);
      await waitFor(() => {
        expect(screen.getByTestId("trace-inspector")).toBeDefined();
        expect(screen.getByTestId("trace-id").textContent).toContain("trc_welcome_bootstrap");
      });

      // Close Welcome trace
      fireEvent.click(traceBtns[0]);
      await waitFor(() => {
        expect(screen.queryByTestId("trace-inspector")).toBeNull();
      });
    });
  });
});
