/** @vitest-environment jsdom */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { SpineNetworkView } from "./spine-network-view";

describe("SpineNetworkView", () => {
  afterEach(cleanup);

  it("renders the 4-path execution model and analytics metrics", () => {
    render(<SpineNetworkView />);

    expect(screen.getByText("Spine Network & Multi-Path Execution")).toBeDefined();
    expect(screen.getByText("Path A")).toBeDefined();
    expect(screen.getByText("Live Host Capabilities")).toBeDefined();
    expect(screen.getByText("Path B")).toBeDefined();
    expect(screen.getByText("Spine Fabric Context")).toBeDefined();
    expect(screen.getByText("Path C")).toBeDefined();
    expect(screen.getByText("Intelligence & Retrieval (RAG)")).toBeDefined();
    expect(screen.getByText("Path D")).toBeDefined();
    expect(screen.getByText("Governed Execution")).toBeDefined();

    expect(screen.getByText("3 Connected")).toBeDefined();
    expect(screen.getByText("100%")).toBeDefined();
    expect(screen.getByText("99.4%")).toBeDefined();
  });

  it("navigates to parallel AI execution graph and displays Acme Renewal participants", () => {
    render(<SpineNetworkView />);

    const tab = screen.getByRole("button", { name: "Parallel AI Execution Graph (Acme Renewal)" });
    fireEvent.click(tab);

    expect(screen.getByText(/Shared Work Item: Acme Corporation Q4 Expansion & Renewal/)).toBeDefined();
    expect(screen.getAllByText("ChatGPT").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Claude").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Cursor").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Spine Twin").length).toBeGreaterThan(0);
  });

  it("navigates to cross-host continuity timeline", () => {
    render(<SpineNetworkView />);

    const tab = screen.getByRole("button", { name: "Cross-Host Continuity Timeline" });
    fireEvent.click(tab);

    expect(screen.getByText("Cross-Host Work Continuity Flow")).toBeDefined();
    expect(screen.getByText("1. Origin: ChatGPT Triage")).toBeDefined();
    expect(screen.getByText("2. Cross-Host Continuity Minting")).toBeDefined();
    expect(screen.getByText("3. Resume: Claude In-Depth Analysis")).toBeDefined();
    expect(screen.getByText("4. Governed Execution & Reconciliation")).toBeDefined();
  });

  it("navigates to S6 Runtime Verification tab and executes live 4-path workflow", async () => {
    render(<SpineNetworkView />);

    const s6Tab = screen.getByRole("button", { name: "S6 Runtime Verification" });
    fireEvent.click(s6Tab);

    expect(screen.getByText("Milestone S6: Multi-Path Runtime Verification & Durable Orchestration")).toBeDefined();
    expect(screen.getByText("Path A: Live Host")).toBeDefined();
    expect(screen.getByText("Path B: Spine Fabric")).toBeDefined();
    expect(screen.getByText("Path C: ACIE / RAG")).toBeDefined();
    expect(screen.getByText("Path D: Governed Exec")).toBeDefined();
    expect(screen.getByText("Durable Parallel Orchestration Resilience Checklist")).toBeDefined();
    expect(screen.getByText("6/6 Guarantees Active")).toBeDefined();

    // Trigger execution
    const runBtn = screen.getByText("Run Live S6 Workflow");
    fireEvent.click(runBtn);

    // Wait for execution completion
    expect(await screen.findByText("Verified Live Run")).toBeDefined();
    expect(screen.getByText(/renewal review cleared across ChatGPT/)).toBeDefined();
    expect(screen.getByText("ChatGPT → Claude")).toBeDefined();
  });
});
