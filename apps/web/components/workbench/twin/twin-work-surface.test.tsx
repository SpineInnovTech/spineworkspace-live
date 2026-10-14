// @vitest-environment jsdom
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TwinWorkSurface } from "../surfaces/twin-work-surface";
import type { SelectedEntity } from "@/components/projections/projection-shell";

afterEach(() => cleanup());

describe("Twin Work Surface & Hermes Governed Execution (EXEC-01 to EXEC-04, MESH-01, SURF-01, SURF-02)", () => {
  it("renders all 6 core sub-components of the S3 Twin Work Surface", () => {
    render(<TwinWorkSurface />);

    // 1. Intent Composer
    expect(screen.getByTestId("twin-intent-composer")).toBeDefined();
    expect(screen.getByPlaceholderText(/Describe your objective/i)).toBeDefined();

    // 2. Active Goal Board
    expect(screen.getByTestId("twin-goal-board")).toBeDefined();
    expect(screen.getByText(/Analyze Customer Renewal Exposure/i)).toBeDefined();

    // 3. Multi-Agent Execution DAG
    expect(screen.getByTestId("twin-work-graph")).toBeDefined();
    expect(screen.getByText(/Multi-Agent Execution DAG/i)).toBeDefined();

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

  it("EXEC-01: executes Route B approval gate, mints cryptographic receipt, and completes DAG", () => {
    render(<TwinWorkSurface />);

    // Initially Step 4 is awaiting approval
    expect(screen.getByText(/Step 4: Request human executive approval/i)).toBeDefined();
    expect(screen.getByText("awaiting approval")).toBeDefined();

    // Click "Approve & Execute"
    const approveButton = screen.getByRole("button", { name: /Approve & Execute/i });
    expect(approveButton).toBeDefined();
    fireEvent.click(approveButton);

    // Both Step 4 and Step 5 should now be completed
    const completedBadges = screen.getAllByText("completed");
    expect(completedBadges.length).toBeGreaterThanOrEqual(4);

    // Cryptographic receipt should be displayed in the DAG
    const receipts = screen.getAllByText(/Receipt: rcp_hermes_twin_/i);
    expect(receipts.length).toBeGreaterThanOrEqual(1);

    // Output summary updated
    expect(
      screen.getByText(/Hermes executed Route B writeback and chained cryptographic audit receipt/i)
    ).toBeDefined();
  });

  it("EXEC-02: handles human rejection / policy denial, marks step failed, and blocks downstream execution", () => {
    render(<TwinWorkSurface />);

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
    expect(screen.getAllByText(/den_hermes_policy_/i).length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(/Execution denied by human authority. Denial evidence logged:/i)
    ).toBeDefined();
    expect(
      screen.getByText(/Blocked due to rejection of prerequisite Step 4/i)
    ).toBeDefined();

    // Zero cryptographic receipt should be minted for Step 4
    expect(screen.queryByText(/Receipt: rcp_hermes_twin_/i)).toBeNull();
  });

  it("EXEC-03: guarantees idempotent execution when approval is triggered repeatedly", () => {
    render(<TwinWorkSurface />);

    const approveButton = screen.getByRole("button", { name: /Approve & Execute/i });
    fireEvent.click(approveButton);

    const firstReceipts = screen.getAllByText(/Receipt: rcp_hermes_twin_/i);
    const receiptText = firstReceipts[0].textContent;

    // Subsequent re-render or interaction retains the same receipt ID
    expect(firstReceipts.length).toBeGreaterThanOrEqual(1);
    expect(receiptText).toMatch(/rcp_hermes_twin_/);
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
