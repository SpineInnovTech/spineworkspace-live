// @vitest-environment jsdom
import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { continuityFromBusinessContextPayload } from "@/lib/agents/agent-continuity-snapshot";

const { swr, execute } = vi.hoisted(() => ({ swr: vi.fn(), execute: vi.fn() }));
vi.mock("swr", () => ({ default: swr }));
vi.mock("@/components/workbenches/memory-scope-guide", () => ({ MemoryScopeGuide: () => null }));
vi.mock("@/components/onboarding/connector-marketplace", () => ({
  ConnectorMarketplace: () => <p>Per-user connection controls</p>,
}));
vi.mock("@/lib/agents/agent-registry", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/agents/agent-registry")>()),
  executeAgentTask: execute,
}));

import { AgentActivationDrawer } from "./agent-activation-drawer";

afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks();
  swr.mockReturnValue({
    data: continuityFromBusinessContextPayload(null),
    isLoading: false,
    isValidating: false,
    mutate: vi.fn(),
  });
});

function renderDrawer() {
  render(<AgentActivationDrawer domain="sales" domainTitle="Sales" />);
  fireEvent.change(screen.getByLabelText("Instruction / Query Prompt"), {
    target: { value: "Review account risk" },
  });
}

describe("agent activation drawer", () => {
  it("shows exact context blockers and disables only live dispatch", () => {
    renderDrawer();
    expect(
      screen.getByText(
        "Business Context is unavailable. Refresh readiness after context is restored."
      )
    ).toBeTruthy();
    expect(
      (screen.getByRole("button", { name: "Preview Sales Twin" }) as HTMLButtonElement).disabled
    ).toBe(false);
    fireEvent.click(screen.getByRole("checkbox", { name: "Dry run (no dispatch)" }));
    expect(
      (screen.getByRole("button", { name: "Run Sales Twin" }) as HTMLButtonElement).disabled
    ).toBe(true);
    expect(execute).not.toHaveBeenCalled();
  });

  it("enables proposal preparation when authorized context requirements pass", () => {
    swr.mockReturnValue({
      data: continuityFromBusinessContextPayload({
        goals: Array.from({ length: 100 }, () => ({})),
        signals: [{}, {}, {}, {}],
        degraded: false,
      }),
      isLoading: false,
      isValidating: false,
      mutate: vi.fn(),
    });
    renderDrawer();
    fireEvent.click(screen.getByRole("checkbox", { name: "Dry run (no dispatch)" }));
    expect(screen.getByText("Ready to propose")).toBeTruthy();
    expect(
      (screen.getByRole("button", { name: "Run Sales Twin" }) as HTMLButtonElement).disabled
    ).toBe(false);
  });

  it("reuses the signed-in user's connector controls without blocking My Work", () => {
    renderDrawer();
    expect(screen.queryByText("Per-user connection controls")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Connections for this user" }));
    expect(screen.getByText("Per-user connection controls")).toBeTruthy();
  });

  it("shows a denied dry run as blocked instead of silently implying success", async () => {
    execute.mockResolvedValueOnce({
      result: {
        executionId: "exec-blocked-test",
        agentId: "sales-twin",
        agentName: "Sales Twin",
        status: "blocked",
        output: {},
        observations: [],
        reasoningChain: [],
        latencyMs: 0,
        tokensUsed: 0,
        timestamp: "2026-11-02T00:00:00.000Z",
      },
      availability: { available: false, reasons: ["principal_unresolved"] },
    });
    renderDrawer();
    fireEvent.click(screen.getByRole("button", { name: "Preview Sales Twin" }));
    await waitFor(() => expect(screen.getByText("principal_unresolved")).toBeTruthy());
  });
});
