// @vitest-environment jsdom
import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { continuityFromBusinessContextPayload } from "@/lib/agents/agent-continuity-snapshot";

const { swr, execute } = vi.hoisted(() => ({ swr: vi.fn(), execute: vi.fn() }));
const { auth } = vi.hoisted(() => ({ auth: { status: "authenticated", refreshIdentity: vi.fn(async () => {}), user: { userId: "person-a", tenantId: "tenant-a", workspaceId: "workspace-a" } } }));
vi.mock("@/lib/hooks/use-authenticated-user", () => ({ useAuthenticatedUser: () => auth }));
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
  auth.status = "authenticated";
  auth.user = { userId: "person-a", tenantId: "tenant-a", workspaceId: "workspace-a" };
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
        businessContext: { goals: Array.from({ length: 100 }, () => ({})), signals: [{}, {}, {}, {}], kpis: [], work: [], evidence: [] },
        source: "spine", degraded: false,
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

  it.each(["userId", "tenantId", "workspaceId"] as const)("resets local drafts and readiness keys when %s changes", (field) => {
    const view = render(<AgentActivationDrawer domain="sales" domainTitle="Sales" />);
    const before = swr.mock.calls.at(-1)?.[0];
    fireEvent.change(screen.getByLabelText("Instruction / Query Prompt"), { target: { value: "Private draft for A" } });
    auth.user = { ...auth.user, [field]: `${field}-b` };
    view.rerender(<AgentActivationDrawer domain="sales" domainTitle="Sales" />);
    expect(swr.mock.calls.at(-1)?.[0]).not.toEqual(before);
    expect(swr.mock.calls.at(-1)?.[0]).toEqual(["agent-continuity", auth.user.userId, auth.user.tenantId, auth.user.workspaceId, "sales", "dashboard"]);
    expect((screen.getByLabelText("Instruction / Query Prompt") as HTMLTextAreaElement).value).toBe("");
  });

  it("does not load or dispatch with an unverified workspace scope", () => {
    auth.status = "loading";
    render(<AgentActivationDrawer domain="sales" domainTitle="Sales" />);
    expect(screen.getByText("Checking your workspace session…")).toBeTruthy();
    expect(swr).not.toHaveBeenCalled();
    expect(execute).not.toHaveBeenCalled();
  });

  it("resolves identity before focus or manual context refresh and disables background fetches", () => {
    renderDrawer();
    expect(swr.mock.calls.at(-1)?.[2]).toMatchObject({ revalidateOnFocus: false,
      revalidateOnReconnect: false, refreshInterval: 0, revalidateOnMount: true });
    fireEvent.focus(window);
    expect(auth.refreshIdentity).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Refresh readiness" }));
    expect(auth.refreshIdentity).toHaveBeenCalledTimes(2);
    expect(swr.mock.results.at(-1)?.value.mutate).not.toHaveBeenCalled();
  });

  it("discards an old scope's in-flight result after a workspace switch", async () => {
    let finish!: (value: unknown) => void;
    execute.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
    const view = render(<AgentActivationDrawer domain="sales" domainTitle="Sales" />);
    fireEvent.change(screen.getByLabelText("Instruction / Query Prompt"), { target: { value: "Private draft for A" } });
    fireEvent.click(screen.getByRole("button", { name: "Preview Sales Twin" }));
    auth.user = { ...auth.user, workspaceId: "workspace-b" };
    view.rerender(<AgentActivationDrawer domain="sales" domainTitle="Sales" />);
    await act(async () => finish({ result: { status: "blocked", output: {} }, availability: { available: false, reasons: ["private-result-a"] } }));
    expect(screen.queryByText("private-result-a")).toBeNull();
    expect((screen.getByLabelText("Instruction / Query Prompt") as HTMLTextAreaElement).value).toBe("");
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
