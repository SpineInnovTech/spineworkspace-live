// @vitest-environment jsdom

import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  TwinTraceInspector,
  type TwinExecutionTrace,
} from "./twin-trace-inspector";

const mockTrace: TwinExecutionTrace = {
  traceId: "trc_test_987654321",
  totalDurationMs: 480,
  spans: [
    {
      id: "span-1",
      name: "context.assemble",
      durationMs: 95,
      status: "success",
      metadata: {
        recordsRetrieved: 24,
        supermemoryLatencyMs: 42,
        d1LatencyMs: 53,
        supermemoryContainer: "sw:tenant_customer-zero:user_usr-test-1",
        summary: "Authorized context (workspace scope); knowledge: 8; evidence: 6; capabilities: 10",
      },
    },
    {
      id: "span-2",
      name: "model.inference",
      durationMs: 360,
      status: "success",
      metadata: {
        ttftMs: 125,
        modelId: "claude-3-7-sonnet-20250219",
        providerId: "anthropic",
        inputTokens: 1250,
        outputTokens: 240,
        costBasisUsd: 0.00735,
      },
    },
    {
      id: "span-3",
      name: "tool.dispatch",
      durationMs: 15,
      status: "success",
      metadata: {
        toolName: "spine_context_fetch",
        arguments: { scope: "authorized_bounded", query: "Analyze pipeline risk" },
        outcome: "completed",
        availableToolsCount: 29,
      },
    },
    {
      id: "span-4",
      name: "governance.receipt",
      durationMs: 10,
      status: "success",
      metadata: {
        receiptId: "rcpt_a1b2c3d4e5f67890",
        manifestDigest: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        policyEvaluationStatus: "compliant",
        cryptographicallyVerified: true,
      },
    },
  ],
  tokenUsage: {
    inputTokens: 1250,
    outputTokens: 240,
    totalTokens: 1490,
    estimatedCostUsd: 0.00735,
  },
  memoryItems: [
    {
      id: "mem-pref-1",
      source: "personal",
      governanceState: "approved",
      content: "User prefers concise bullet points and direct risk ratings.",
    },
    {
      id: "mem-org-staged",
      source: "org",
      governanceState: "staging",
      content: "Proposed Q4 expansion goals for Acme Corp awaiting approval.",
    },
    {
      id: "mem-org-appr",
      source: "org",
      governanceState: "approved",
      content: "Corporate SLA threshold set to 99.9% uptime across all tiers.",
    },
    {
      id: "mem-super-1",
      source: "supermemory",
      governanceState: "approved",
      content: "Prior turn discussed churn risk on account Acme Corp.",
    },
  ],
  promptParameters: {
    systemPrompt:
      "You are an AI assistant for SpineWorkspace.\nYou may reason only over authorized context.",
    temperature: 0.7,
    topP: 0.95,
    boundedContextSummary:
      "Authorized context (workspace scope); knowledge: 8; evidence: 6; capabilities: 10",
  },
  receipt: {
    receiptId: "rcpt_a1b2c3d4e5f67890",
    manifestDigest: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    verified: true,
  },
};

describe("TwinTraceInspector (Langfuse-Grade Observability & Memory Trace Plane)", () => {
  beforeEach(() => {
    // Mock navigator.clipboard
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

  describe("1. Top Summary Bar & Trace Economics", () => {
    it("renders trace ID with copy capability and success status badge", () => {
      render(<TwinTraceInspector trace={mockTrace} />);

      expect(screen.getByTestId("trace-inspector")).toBeDefined();
      expect(screen.getByTestId("trace-id").textContent).toContain("trc_test_987654321");
      expect(screen.getByTestId("trace-status").textContent).toContain("SUCCESS");
    });

    it("displays total duration, total token usage, and estimated cost", () => {
      render(<TwinTraceInspector trace={mockTrace} />);

      expect(screen.getByTestId("trace-duration").textContent).toContain("480ms");
      expect(screen.getByTestId("trace-tokens").textContent).toContain("1490");
      expect(screen.getByTestId("trace-cost").textContent).toContain("0.0073");
    });

    it("renders fallback empty state when trace is undefined", () => {
      render(<TwinTraceInspector trace={undefined} />);

      expect(screen.getByTestId("trace-empty-state")).toBeDefined();
      expect(screen.getByText("No Execution Trace Captured")).toBeDefined();
    });
  });

  describe("2. 4-Phase Waterfall Spans", () => {
    it("renders Phase 1: context.assemble with Supermemory and D1 latency and record count", () => {
      render(<TwinTraceInspector trace={mockTrace} />);

      const contextSpan = screen.getByTestId("span-context.assemble");
      expect(contextSpan).toBeDefined();
      expect(contextSpan.textContent).toContain("1. context.assemble");
      expect(screen.getByTestId("span-status-context.assemble").textContent).toBe("success");
      expect(screen.getByTestId("records-retrieved-count").textContent).toContain("24 records retrieved");
      expect(screen.getByTestId("latency-supermemory").textContent).toContain("42ms");
      expect(screen.getByTestId("latency-d1").textContent).toContain("53ms");
    });

    it("renders Phase 2: model.inference with TTFT, token metrics, and cost basis", () => {
      render(<TwinTraceInspector trace={mockTrace} />);

      const inferenceSpan = screen.getByTestId("span-model.inference");
      expect(inferenceSpan).toBeDefined();
      expect(inferenceSpan.textContent).toContain("2. model.inference");
      expect(screen.getByTestId("span-status-model.inference").textContent).toBe("success");
      expect(screen.getByTestId("metric-ttft").textContent).toContain("TTFT: 125ms");
      expect(screen.getByTestId("metric-tokens").textContent).toContain("Input: 1250 / Output: 240");
      expect(screen.getByTestId("metric-cost").textContent).toContain("$0.00735");
      expect(inferenceSpan.textContent).toContain("anthropic/claude-3-7-sonnet-20250219");
    });

    it("renders Phase 3: tool.dispatch with semantic MCP tool name, arguments, and outcome", () => {
      render(<TwinTraceInspector trace={mockTrace} />);

      const toolSpan = screen.getByTestId("span-tool.dispatch");
      expect(toolSpan).toBeDefined();
      expect(toolSpan.textContent).toContain("3. tool.dispatch");
      expect(screen.getByTestId("span-status-tool.dispatch").textContent).toBe("success");
      expect(screen.getByTestId("tool-dispatch-name").textContent).toBe("spine_context_fetch");
      expect(screen.getByTestId("tool-dispatch-duration").textContent).toContain("15ms");
      expect(screen.getByTestId("tool-dispatch-outcome").textContent).toBe("COMPLETED");
      expect(screen.getByTestId("tool-dispatch-args").textContent).toContain("Analyze pipeline risk");
    });

    it("renders Phase 4: governance.receipt with receiptId, manifestDigest, and verified badge", () => {
      render(<TwinTraceInspector trace={mockTrace} />);

      const govSpan = screen.getByTestId("span-governance.receipt");
      expect(govSpan).toBeDefined();
      expect(govSpan.textContent).toContain("4. governance.receipt");
      expect(screen.getByTestId("span-status-governance.receipt").textContent).toBe("success");
      expect(screen.getByTestId("policy-status").textContent).toBe("COMPLIANT");
      expect(screen.getByTestId("receipt-id").textContent).toBe("rcpt_a1b2c3d4e5f67890");
      expect(screen.getByTestId("receipt-manifest-digest").textContent).toBe(
        "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
      );
      expect(screen.getByTestId("receipt-verified-badge").textContent).toBe("VERIFIED");
    });
  });

  describe("3. Memory Model Introspection Panel", () => {
    it("renders Personal Memory section with D1 user preferences and notes", () => {
      render(<TwinTraceInspector trace={mockTrace} />);

      const personalSec = screen.getByTestId("personal-memory-section");
      expect(personalSec).toBeDefined();
      expect(personalSec.textContent).toContain("Personal Memory");
      expect(personalSec.textContent).toContain("D1 User Scope");

      const items = screen.getAllByTestId("memory-item-personal");
      expect(items.length).toBe(1);
      expect(items[0].textContent).toContain(
        "User prefers concise bullet points and direct risk ratings."
      );
    });

    it("renders Org Memory section distinguishing Staging vs Approved governance badges", () => {
      render(<TwinTraceInspector trace={mockTrace} />);

      const orgSec = screen.getByTestId("org-memory-section");
      expect(orgSec).toBeDefined();
      expect(orgSec.textContent).toContain("Org Memory");
      expect(orgSec.textContent).toContain("Staging → Approved");

      // Verify Staging badge & alert
      expect(screen.getByTestId("org-memory-badge-staging").textContent).toBe("Staging");
      expect(orgSec.textContent).toContain("Proposed Q4 expansion goals for Acme Corp");
      expect(orgSec.textContent).toContain("Requires human approval before prompt grounding");

      // Verify Approved badge
      expect(screen.getByTestId("org-memory-badge-approved").textContent).toBe("Approved");
      expect(orgSec.textContent).toContain("Corporate SLA threshold set to 99.9%");
    });

    it("renders Supermemory section with container tag and continuity items", () => {
      render(<TwinTraceInspector trace={mockTrace} />);

      const superSec = screen.getByTestId("supermemory-section");
      expect(superSec).toBeDefined();
      expect(superSec.textContent).toContain("Supermemory");
      expect(superSec.textContent).toContain("Session Continuity");

      expect(screen.getByTestId("supermemory-container-tag").textContent).toContain(
        "sw:tenant_customer-zero:user_usr-test-1"
      );

      const items = screen.getAllByTestId("memory-item-supermemory");
      expect(items.length).toBe(1);
      expect(items[0].textContent).toContain("Prior turn discussed churn risk on account Acme Corp.");
    });
  });

  describe("4. Prompt Versioning & Parameters Panel", () => {
    it("displays active parameters: temperature, top_p, and injected bounded context summary", () => {
      render(<TwinTraceInspector trace={mockTrace} />);

      expect(screen.getByTestId("param-temperature").textContent).toContain("0.7");
      expect(screen.getByTestId("param-topp").textContent).toContain("0.95");
      expect(screen.getByTestId("bounded-context-summary").textContent).toContain(
        "Authorized context (workspace scope); knowledge: 8; evidence: 6; capabilities: 10"
      );
    });

    it("displays assembled system prompt viewer and allows copying", () => {
      render(<TwinTraceInspector trace={mockTrace} />);

      const promptViewer = screen.getByTestId("system-prompt-viewer");
      expect(promptViewer.textContent).toContain(
        "You are an AI assistant for SpineWorkspace."
      );

      const copyBtn = screen.getByTestId("copy-system-prompt-btn");
      fireEvent.click(copyBtn);

      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
        expect.stringContaining("You are an AI assistant for SpineWorkspace.")
      );
      expect(screen.getByText("Copied")).toBeDefined();
    });
  });

  describe("5. Cryptographic Receipt Verification Panel", () => {
    it("renders zero-trust cryptographic validation panel with verified status", () => {
      render(<TwinTraceInspector trace={mockTrace} />);

      const receiptPanel = screen.getByTestId("governance-receipt-panel");
      expect(receiptPanel).toBeDefined();
      expect(receiptPanel.textContent).toContain("Governance & Cryptographic Receipt Verification");
      expect(receiptPanel.textContent).toContain("Zero-Trust SEC-01 Compliant");
      expect(receiptPanel.textContent).toContain("rcpt_a1b2c3d4e5f67890");
      expect(receiptPanel.textContent).toContain("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
      expect(receiptPanel.textContent).toContain("Cryptographically validated against Hermes execution policy");
    });
  });

  describe("6. Tabbed Navigation", () => {
    it("allows switching tabs to view specific subsets of the trace", () => {
      render(<TwinTraceInspector trace={mockTrace} />);

      // Switch to Waterfall only
      fireEvent.click(screen.getByTestId("tab-waterfall"));
      expect(screen.getByTestId("trace-waterfall")).toBeDefined();
      expect(screen.queryByTestId("memory-introspection-panel")).toBeNull();

      // Switch to Memory only
      fireEvent.click(screen.getByTestId("tab-memory"));
      expect(screen.getByTestId("memory-introspection-panel")).toBeDefined();
      expect(screen.queryByTestId("trace-waterfall")).toBeNull();

      // Switch to Prompt only
      fireEvent.click(screen.getByTestId("tab-prompt"));
      expect(screen.getByTestId("prompt-parameters-panel")).toBeDefined();
      expect(screen.queryByTestId("memory-introspection-panel")).toBeNull();

      // Switch to Governance only
      fireEvent.click(screen.getByTestId("tab-receipt"));
      expect(screen.getByTestId("governance-receipt-panel")).toBeDefined();
      expect(screen.queryByTestId("prompt-parameters-panel")).toBeNull();

      // Switch back to All
      fireEvent.click(screen.getByTestId("tab-all"));
      expect(screen.getByTestId("trace-waterfall")).toBeDefined();
      expect(screen.getByTestId("memory-introspection-panel")).toBeDefined();
      expect(screen.getByTestId("prompt-parameters-panel")).toBeDefined();
      expect(screen.getByTestId("governance-receipt-panel")).toBeDefined();
    });
  });
});
