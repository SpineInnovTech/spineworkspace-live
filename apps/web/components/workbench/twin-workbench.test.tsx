// @vitest-environment jsdom
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TwinWorkbench } from "./twin-workbench";

afterEach(() => cleanup());

describe("TwinWorkbench (First-Class AI Operating Surface - L3)", () => {
  it("renders the Twin operating environment with Goal, Plan DAG, Business Context, and Sub-Agents", () => {
    const onSwitch = vi.fn();
    const onCanvas = vi.fn();

    render(
      <TwinWorkbench
        onSwitchToHumanWorkbench={onSwitch}
        onOpenSharedCanvas={onCanvas}
      />
    );

    // Header & Workspace Badges
    expect(screen.getByText("Twin Workbench")).toBeTruthy();
    expect(screen.getByText("L3 AI Operations")).toBeTruthy();
    expect(screen.getByText("Spine Fabric Context")).toBeTruthy();

    // Human vs Twin operating surface switcher
    const humanBtn = screen.getByRole("button", { name: /Human Workbench \(L1\)/i });
    expect(humanBtn).toBeTruthy();
    fireEvent.click(humanBtn);
    expect(onSwitch).toHaveBeenCalledTimes(1);

    // Shared Canvas link
    const canvasBtn = screen.getByRole("button", { name: /Shared Canvas/i });
    expect(canvasBtn).toBeTruthy();
    fireEvent.click(canvasBtn);
    expect(onCanvas).toHaveBeenCalledTimes(1);

    // Active Goal
    expect(
      screen.getByText(/Improve Customer Renewal Health & Execute 24-Month Agreement/i)
    ).toBeTruthy();

    // Governed Business Context from Spine Fabric
    expect(screen.getByText("Governed Business Context")).toBeTruthy();
    expect(screen.getByText(/Acme Corp \(Enterprise\)/i)).toBeTruthy();
    expect(screen.getByText(/Clause 14.2 Sovereignty Review/i)).toBeTruthy();
    expect(screen.getByText(/Master Services Agreement PDF/i)).toBeTruthy();

    // Agent Execution Plan DAG
    expect(screen.getByText("Agent Execution Plan DAG")).toBeTruthy();
    expect(screen.getByText(/Gather account telemetry & contractual context/i)).toBeTruthy();

    // Specialized Sub-Agents orchestrated under Spine Twin
    expect(
      screen.getByText(/Specialized Sub-Agents \(Single Point of Interaction: Spine Twin\)/i)
    ).toBeTruthy();
    expect(screen.getByText("Spine Twin (Lead Counterpart)")).toBeTruthy();
    expect(screen.getByText("Spine Schema Agent")).toBeTruthy();
    expect(screen.getByText("Adaptive Autotuner")).toBeTruthy();
    expect(screen.getByText("Triage Bot")).toBeTruthy();
    expect(screen.getByText("Hermes Execution Runtime")).toBeTruthy();
  });

  it("handles human approval gate and executes governed action via Hermes Route B", () => {
    render(<TwinWorkbench />);

    // Step 4 is awaiting human approval
    const approveBtn = screen.getByRole("button", {
      name: /Approve & Execute via Hermes/i,
    });
    expect(approveBtn).toBeTruthy();

    // Human approves the action
    fireEvent.click(approveBtn);

    // Verified Hermes Receipt Banner appears
    expect(screen.getByText("Governed Execution Completed & Reconciled")).toBeTruthy();
    expect(screen.getAllByText(/rcp_hermes_twin_/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Verified")).toBeTruthy();
  });
});
