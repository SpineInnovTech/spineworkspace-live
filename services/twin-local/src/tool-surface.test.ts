/**
 * Tool Surface Scoping Tests — INV-05
 *
 * Tests that tool surfaces are scoped to task capabilities and byte budget.
 */

import { describe, it, expect } from "vitest";
import {
  scopeToolSurface,
  createScopeFromRequest,
  DEFAULT_TOOL_BUDGET_BYTES,
  DEFAULT_MAX_TOOLS,
  type ToolSchema,
  type ToolSurfaceScope,
} from "./tool-surface";

// ─── Test Fixtures ──────────────────────────────────────────────────────────

function makeTool(overrides?: Partial<ToolSchema>): ToolSchema {
  return {
    name: "test_tool",
    description: "A test tool",
    serverId: "test-server",
    capabilities: ["general_reasoning"],
    ...overrides,
  };
}

function makeLargeToolSet(): ToolSchema[] {
  return [
    makeTool({
      name: "get_account_context",
      capabilities: ["structured_output", "tool_calling"],
      serverId: "spine-tools",
    }),
    makeTool({
      name: "get_work_context",
      capabilities: ["structured_output", "tool_calling"],
      serverId: "spine-tools",
    }),
    makeTool({ name: "get_kpis", capabilities: ["structured_output"], serverId: "spine-tools" }),
    makeTool({ name: "get_signals", capabilities: ["structured_output"], serverId: "spine-tools" }),
    makeTool({ name: "send_email", capabilities: ["tool_calling"], serverId: "connector-tools" }),
    makeTool({
      name: "create_ticket",
      capabilities: ["tool_calling", "structured_output"],
      serverId: "connector-tools",
    }),
    makeTool({
      name: "search_documents",
      capabilities: ["reasoning"],
      serverId: "knowledge-tools",
    }),
    makeTool({
      name: "analyze_sentiment",
      capabilities: ["reasoning", "structured_output"],
      serverId: "intelligence-tools",
    }),
    makeTool({
      name: "generate_report",
      capabilities: ["reasoning", "code"],
      serverId: "intelligence-tools",
    }),
    makeTool({
      name: "approve_proposal",
      capabilities: ["tool_calling"],
      serverId: "governance-tools",
      approvalRequired: false,
    }),
    makeTool({
      name: "reject_proposal",
      capabilities: ["tool_calling"],
      serverId: "governance-tools",
    }),
    makeTool({ name: "get_weather", capabilities: ["conversation"], serverId: "utility-tools" }),
    makeTool({ name: "translate_text", capabilities: ["conversation"], serverId: "utility-tools" }),
    makeTool({
      name: "debug_code",
      capabilities: ["code", "tool_calling"],
      serverId: "engineering-tools",
    }),
    makeTool({
      name: "run_tests",
      capabilities: ["code", "tool_calling"],
      serverId: "engineering-tools",
    }),
  ];
}

// ─── Tests ──────────────────────────────────────────────────────────────────

describe("scopeToolSurface", () => {
  it("returns all tools when scope has no restrictions", () => {
    const tools = makeLargeToolSet();
    const result = scopeToolSurface(tools, {
      requiredCapabilities: [],
      maxBytes: 100_000,
    });

    expect(result.tools.length).toBe(tools.length);
    expect(result.withinBudget).toBe(true);
    expect(result.filteredCount).toBe(0);
  });

  it("filters tools by required capabilities", () => {
    const tools = makeLargeToolSet();
    const result = scopeToolSurface(tools, {
      requiredCapabilities: ["tool_calling"],
    });

    // Only tools with "tool_calling" capability
    for (const tool of result.tools) {
      expect(tool.capabilities).toContain("tool_calling");
    }
    expect(result.filteredCount).toBeGreaterThan(0);
  });

  it("scores tools by relevance to required capabilities", () => {
    const tools = makeLargeToolSet();
    const result = scopeToolSurface(tools, {
      requiredCapabilities: ["tool_calling", "structured_output"],
    });

    // Tools with both capabilities should be scored higher
    const firstTool = result.tools[0];
    expect(firstTool.capabilities).toContain("tool_calling");
    expect(firstTool.capabilities).toContain("structured_output");
  });

  it("enforces byte budget", () => {
    const tools = makeLargeToolSet();
    const result = scopeToolSurface(tools, {
      requiredCapabilities: [],
      maxBytes: 500, // Very small budget
    });

    expect(result.totalBytes).toBeLessThanOrEqual(500);
    expect(result.budgetExcludedCount).toBeGreaterThan(0);
  });

  it("enforces max tools limit", () => {
    const tools = makeLargeToolSet();
    const result = scopeToolSurface(tools, {
      requiredCapabilities: [],
      maxTools: 5,
    });

    expect(result.tools.length).toBeLessThanOrEqual(5);
  });

  it("filters by allowlist", () => {
    const tools = makeLargeToolSet();
    const result = scopeToolSurface(tools, {
      requiredCapabilities: [],
      allowlist: ["get_account_context", "send_email"],
    });

    expect(result.tools.length).toBe(2);
    expect(result.tools.map((t) => t.name)).toContain("get_account_context");
    expect(result.tools.map((t) => t.name)).toContain("send_email");
  });

  it("filters by denylist", () => {
    const tools = makeLargeToolSet();
    const result = scopeToolSurface(tools, {
      requiredCapabilities: [],
      denylist: ["get_weather", "translate_text"],
    });

    expect(result.tools.map((t) => t.name)).not.toContain("get_weather");
    expect(result.tools.map((t) => t.name)).not.toContain("translate_text");
  });

  it("filters by data classification", () => {
    const tools = [
      makeTool({ name: "public_tool", dataClassification: "public" }),
      makeTool({ name: "internal_tool", dataClassification: "internal" }),
      makeTool({ name: "confidential_tool", dataClassification: "confidential" }),
      makeTool({ name: "restricted_tool", dataClassification: "restricted" }),
    ];

    const result = scopeToolSurface(tools, {
      requiredCapabilities: [],
      dataClassification: "internal",
    });

    expect(result.tools.map((t) => t.name)).toContain("public_tool");
    expect(result.tools.map((t) => t.name)).toContain("internal_tool");
    expect(result.tools.map((t) => t.name)).not.toContain("confidential_tool");
    expect(result.tools.map((t) => t.name)).not.toContain("restricted_tool");
  });

  it("filters approval-required tools by default", () => {
    const tools = [
      makeTool({ name: "safe_tool", approvalRequired: false }),
      makeTool({ name: "approval_tool", approvalRequired: true }),
    ];

    const result = scopeToolSurface(tools, {
      requiredCapabilities: [],
      includeApprovalRequired: false,
    });

    expect(result.tools.map((t) => t.name)).toContain("safe_tool");
    expect(result.tools.map((t) => t.name)).not.toContain("approval_tool");
  });

  it("includes approval-required tools when requested", () => {
    const tools = [
      makeTool({ name: "safe_tool", approvalRequired: false }),
      makeTool({ name: "approval_tool", approvalRequired: true }),
    ];

    const result = scopeToolSurface(tools, {
      requiredCapabilities: [],
      includeApprovalRequired: true,
    });

    expect(result.tools.map((t) => t.name)).toContain("safe_tool");
    expect(result.tools.map((t) => t.name)).toContain("approval_tool");
  });

  it("respects default budget constant", () => {
    expect(DEFAULT_TOOL_BUDGET_BYTES).toBe(32_768);
  });

  it("respects default max tools constant", () => {
    expect(DEFAULT_MAX_TOOLS).toBe(50);
  });
});

describe("createScopeFromRequest", () => {
  it("creates scope from request with capabilities", () => {
    const scope = createScopeFromRequest({
      capabilities: ["tool_calling", "reasoning"],
    });

    expect(scope.requiredCapabilities).toContain("tool_calling");
    expect(scope.requiredCapabilities).toContain("reasoning");
  });

  it("adds tool_calling when tools are provided", () => {
    const scope = createScopeFromRequest({
      tools: ["some_tool"],
    });

    expect(scope.requiredCapabilities).toContain("tool_calling");
  });

  it("adds structured_output for agent channel", () => {
    const scope = createScopeFromRequest({
      channel: "agent",
    });

    expect(scope.requiredCapabilities).toContain("structured_output");
  });

  it("adds reasoning for high risk", () => {
    const scope = createScopeFromRequest({
      risk: "high",
    });

    expect(scope.requiredCapabilities).toContain("reasoning");
  });

  it("sets default budget", () => {
    const scope = createScopeFromRequest({});
    expect(scope.maxBytes).toBe(DEFAULT_TOOL_BUDGET_BYTES);
  });
});
