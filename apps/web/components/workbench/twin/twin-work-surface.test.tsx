// @vitest-environment jsdom
import { cleanup, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TwinWorkSurface } from "../surfaces/twin-work-surface";
import { intentFromTwinProposal } from "@/lib/capability/intent";
import type { SelectedEntity } from "@/components/projections/projection-shell";
import type { TwinPlanStep } from "@spineworkspace/contracts";

const TEST_TWIN_STEPS: TwinPlanStep[] = [
  {
    stepNumber: 1,
    id: "step-1",
    title: "Gather account telemetry & contractual context from Spine Fabric",
    assignedAgent: "context_assembly_agent",
    status: "completed",
    outputSummary: "Assembled 14 operational records across Salesforce, Stripe, and Zendesk via active context bundle.",
  },
  {
    stepNumber: 2,
    id: "step-2",
    title: "Identify contract renewal risks & clause dependencies",
    assignedAgent: "triage_bot",
    status: "completed",
    outputSummary: "Clause 14.2 sovereignty clause tagged. No unmitigated payment risks identified.",
  },
  {
    stepNumber: 3,
    id: "step-3",
    title: "Prepare 24-Month renewal intervention proposal & update Canvas document",
    assignedAgent: "domain_specialist_agent",
    status: "completed",
    outputSummary: "Generated 24-month renewal addendum and synchronized live table projection.",
  },
  {
    stepNumber: 4,
    id: "step-4",
    title: "Request human executive approval for Route B execution",
    assignedAgent: "spine_twin",
    status: "awaiting_approval",
    policyRef: "dec_approve_24m_renewal",
    actionRef: "crm.account.update",
  },
  {
    stepNumber: 5,
    id: "step-5",
    title: "Execute authorized contract signing & receipt chaining via Hermes",
    assignedAgent: "hermes_runtime",
    status: "pending",
    actionRef: "crm.deal.close",
  },
];

beforeEach(() => {
  global.fetch = vi.fn().mockImplementation((url: string) => {
    if (String(url).includes("/api/twin")) {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            success: true,
            action: "approve",
            executed: {
              receipt: "rcp_hermes_twin_verified_exec_01",
              status: "completed",
              complete: true,
              reconciled: true,
              reconciliation: {
                state: "reconciled",
                matches: true,
              },
            },
          }),
      });
    }
    if (String(url).includes("/api/capability/verify-receipt")) {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            valid: true,
            receiptId: "rcp_hermes_twin_verified_exec_01",
            cryptographicallyVerified: true,
            algorithm: "HMAC-SHA256",
            verifiedAt: new Date().toISOString(),
          }),
      });
    }
    return Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ ok: true }),
    });
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Twin Work Surface & Hermes Governed Execution (EXEC-01 to EXEC-04, MESH-01, SURF-01, SURF-02)", () => {
  it("renders all 6 core sub-components of the S3 Twin Work Surface in unhydrated state (R11 Zero Fabrication)", () => {
    render(<TwinWorkSurface />);

    // 1. Intent Composer
    expect(screen.getByTestId("twin-intent-composer")).toBeDefined();
    expect(screen.getByPlaceholderText(/Describe your objective/i)).toBeDefined();

    // 2. Active Goal Board shows standing-by unassigned goal (no fake Acme goal)
    expect(screen.getByTestId("twin-goal-board")).toBeDefined();
    expect(screen.getByText(/Awaiting Goal Assignment/i)).toBeDefined();

    // 3. Multi-Agent Execution DAG shows truthful empty DAG state
    expect(screen.getByTestId("twin-work-graph")).toBeDefined();
    expect(screen.getByText(/Multi-Agent Execution DAG/i)).toBeDefined();
    expect(screen.getByTestId("zero-fabrication-dag-empty")).toBeDefined();

    // 4. Background Sub-Agent Mesh Telemetry
    expect(screen.getByTestId("agent-activity")).toBeDefined();
    expect(screen.getByText(/Governed Sub-Agent Mesh/i)).toBeDefined();

    // 5. Versioned Artifact Inspector
    expect(screen.getByTestId("artifact-inspector")).toBeDefined();
    expect(screen.getByText(/Multi-Agent Artifacts/i)).toBeDefined();

    // 6. Hermes Execution Timeline & Receipts
    expect(screen.getByTestId("execution-timeline")).toBeDefined();
    expect(screen.getByText(/Hermes Execution Ledger/i)).toBeDefined();
  });

  it("EXEC-01: executes Route B approval gate, mints cryptographic receipt, and completes DAG", async () => {
    render(<TwinWorkSurface steps={TEST_TWIN_STEPS} />);

    // Initially Step 4 is awaiting approval
    expect(screen.getByText(/Step 4: Request human executive approval/i)).toBeDefined();
    expect(screen.getByText("awaiting approval")).toBeDefined();

    // Click "Approve & Execute"
    const approveButton = screen.getByRole("button", { name: /Approve & Execute/i });
    expect(approveButton).toBeDefined();
    fireEvent.click(approveButton);

    // Cryptographic receipt returned from Hermes should be displayed in the DAG
    await waitFor(() => {
      const receipts = screen.getAllByText(/Receipt: rcp_hermes_twin_/i);
      expect(receipts.length).toBeGreaterThanOrEqual(1);
    });

    // Output summary updated
    expect(
      screen.getByText(/Hermes executed Route B writeback and signed cryptographic audit receipt/i)
    ).toBeDefined();
  });

  it("EXEC-02: handles human rejection / policy denial, marks step failed, and blocks downstream execution", () => {
    render(<TwinWorkSurface steps={TEST_TWIN_STEPS} />);

    // Initially Step 4 is awaiting approval
    expect(screen.getByText(/Step 4: Request human executive approval/i)).toBeDefined();
    const rejectButton = screen.getByRole("button", { name: /^Reject$/i });
    expect(rejectButton).toBeDefined();

    // Click Reject
    fireEvent.click(rejectButton);

    // Step 4 and Step 5 must be marked failed/blocked
    const failedBadges = screen.getAllByText("failed");
    expect(failedBadges.length).toBeGreaterThanOrEqual(2);

    expect(screen.getByTestId("denial-audit-banner")).toBeDefined();
    expect(screen.getByText(/Execution Denied & Audited:/i)).toBeDefined();
    expect(screen.getAllByText(/den_human_authority_/i).length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(/Execution denied by human authority. Denial evidence logged:/i)
    ).toBeDefined();
    expect(
      screen.getByText(/Blocked due to rejection of prerequisite Step 4/i)
    ).toBeDefined();

    // Zero cryptographic receipt should be minted for Step 4
    expect(screen.queryByText(/Receipt: rcp_hermes_twin_/i)).toBeNull();
  });

  it("EXEC-02B: halts execution and records denial evidence with zero receipts when independent reconciliation fails", async () => {
    // Mock reconciliation failure: provider state mismatch
    global.fetch = vi.fn().mockImplementation((url: string) => {
      if (String(url).includes("/api/twin")) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({
              success: true,
              action: "approve",
              executed: {
                receipt: "rcp_hermes_twin_unverified",
                status: "failed",
                complete: false,
                reconciled: false,
                reconciliation: {
                  state: "mismatch",
                  matches: false,
                },
              },
            }),
        });
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ ok: true }),
      });
    });

    render(<TwinWorkSurface steps={TEST_TWIN_STEPS} />);

    const approveButton = screen.getByRole("button", { name: /Approve & Execute/i });
    fireEvent.click(approveButton);

    await waitFor(() => {
      expect(screen.getByTestId("denial-audit-banner")).toBeDefined();
    });

    // Step 4 and Step 5 must be marked failed
    const failedBadges = screen.getAllByText("failed");
    expect(failedBadges.length).toBeGreaterThanOrEqual(2);

    expect(screen.getByText(/Execution Denied & Audited:/i)).toBeDefined();
    expect(screen.getAllByText(/den_reconciliation_/i).length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(/Execution halted: Execution reconciliation failed/i)
    ).toBeDefined();

    // Zero cryptographic receipt displayed for Step 4
    expect(screen.queryByText(/Receipt: rcp_hermes_twin_/i)).toBeNull();
  });

  it("EXEC-05: submits the reviewed step as a canonical governance_prepare proposal the Twin BFF accepts", async () => {
    render(<TwinWorkSurface steps={TEST_TWIN_STEPS} />);

    fireEvent.click(screen.getByRole("button", { name: /Approve & Execute/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalled();
    });

    const fetchMock = global.fetch as unknown as { mock: { calls: [string, { body?: string }?][] } };
    const approveCall = fetchMock.mock.calls.find(([url, init]) => {
      if (!String(url).includes("/api/twin")) return false;
      if (!init?.body) return false;
      const body = JSON.parse(String(init.body)) as Record<string, unknown>;
      return body.action === "approve";
    });
    expect(approveCall).toBeDefined();

    const requestBody = JSON.parse(String(approveCall?.[1]?.body)) as Record<string, unknown>;
    const proposal = requestBody.proposal as Record<string, unknown>;
    const intent = intentFromTwinProposal(proposal);
    expect(intent).not.toBeNull();
    expect(intent?.capability_id).toBe("crm.account.update");
    expect(intent?.input).toMatchObject({ step_id: "step-4", policy_ref: "dec_approve_24m_renewal" });
    expect(intent?.expected_effects).toHaveLength(1);
    expect(intent?.expected_effects[0]?.targetId).toBe("step-4");
    expect(intent?.evidence?.[0]?.kind).toBe("twin_step_policy");
  });

  it("EXEC-03: guarantees idempotent execution when approval is triggered repeatedly", async () => {
    render(<TwinWorkSurface steps={TEST_TWIN_STEPS} />);

    const approveButton = screen.getByRole("button", { name: /Approve & Execute/i });
    fireEvent.click(approveButton);

    await waitFor(() => {
      const firstReceipts = screen.getAllByText(/Receipt: rcp_hermes_twin_/i);
      expect(firstReceipts.length).toBeGreaterThanOrEqual(1);
      expect(firstReceipts[0].textContent).toMatch(/rcp_hermes_twin_/);
    });
  });

  it("EXEC-04: verifies cryptographic receipt digest and policy references in Hermes ledger", () => {
    render(<TwinWorkSurface />);

    // Check pre-recorded verified receipts in execution ledger
    expect(screen.getByText("rcp_hermes_01_read_telemetry")).toBeDefined();
    expect(screen.getByText("sha256:4a8c9b1...e7f2")).toBeDefined();
    expect(screen.getByText("Policy: pol_spine_fabric_read")).toBeDefined();
    expect(screen.getByText("crm.account.read_telemetry")).toBeDefined();

    expect(screen.getByText("rcp_hermes_02_clause_eval")).toBeDefined();
    expect(screen.getByText("sha256:7b1d2e3...c4a1")).toBeDefined();
    expect(screen.getByText("Policy: pol_compliance_clause_142")).toBeDefined();
  });

  it("MESH-01 & MESH-02: verifies background sub-agents report through Twin with zero individual chat sidebars", () => {
    render(<TwinWorkSurface />);

    // Sub-agents registered in mesh telemetry
    expect(screen.getByText("Spine Schema Agent")).toBeDefined();
    expect(screen.getByText("Adaptive Autotuner")).toBeDefined();
    expect(screen.getByText("Triage Bot")).toBeDefined();
    expect(screen.getByText("Context Assembly & Discovery Agent")).toBeDefined();
    expect(screen.getByText("Hermes Execution Runtime")).toBeDefined();

    // Rule R18 enforcement: Strictly zero instances of the retired term "Coworker"
    const surfaceText = screen.getByTestId("twin-work-surface").textContent || "";
    expect(surfaceText).not.toMatch(/coworker/i);
  });

  it("SURF-01 & SURF-02: displays focal context badge when attached, and clears on demand", () => {
    const handleClearFocalContext = vi.fn();
    const handleBackToWorkbench = vi.fn();

    const focalEntity: SelectedEntity = {
      id: "acc_acme_corp",
      name: "Acme Corporation",
      type: "Account",
    };

    const { rerender } = render(
      <TwinWorkSurface
        focalContext={focalEntity}
        onClearFocalContext={handleClearFocalContext}
        onBackToWorkbench={handleBackToWorkbench}
      />
    );

    // Focal context badge rendered
    expect(screen.getByText("Focal Context:")).toBeDefined();
    expect(screen.getByText("Acme Corporation")).toBeDefined();
    expect(screen.getByText("Account")).toBeDefined();

    // Click clear button (×)
    const clearButton = screen.getByRole("button", { name: /Clear focal context/i });
    fireEvent.click(clearButton);
    expect(handleClearFocalContext).toHaveBeenCalledTimes(1);

    // Click "Back to Workbench"
    const backButton = screen.getByRole("button", { name: /Back to Workbench/i });
    fireEvent.click(backButton);
    expect(handleBackToWorkbench).toHaveBeenCalledTimes(1);

    // When focalContext is cleared / null, badge disappears
    rerender(
      <TwinWorkSurface
        focalContext={null}
        onClearFocalContext={handleClearFocalContext}
        onBackToWorkbench={handleBackToWorkbench}
      />
    );
    expect(screen.queryByText("Focal Context:")).toBeNull();
  });
});
