/** @vitest-environment jsdom */
import { describe, expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SpineNetworkView } from "./spine-network-view";

describe("SpineNetworkView", () => {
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

    const tabs = screen.getAllByText("Parallel AI Execution Graph (Acme Renewal)");
    fireEvent.click(tabs[0]);

    expect(screen.getByText(/Shared Work Item: Acme Corporation Q4 Expansion & Renewal/)).toBeDefined();
    expect(screen.getAllByText("ChatGPT").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Claude").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Cursor").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Spine Twin").length).toBeGreaterThan(0);
  });

  it("navigates to cross-host continuity timeline", () => {
    render(<SpineNetworkView />);

    const tabs = screen.getAllByText("Cross-Host Continuity Timeline");
    fireEvent.click(tabs[0]);

    expect(screen.getByText("Cross-Host Work Continuity Flow")).toBeDefined();
    expect(screen.getByText("1. Origin: ChatGPT Triage")).toBeDefined();
    expect(screen.getByText("2. Cross-Host Continuity Minting")).toBeDefined();
    expect(screen.getByText("3. Resume: Claude In-Depth Analysis")).toBeDefined();
    expect(screen.getByText("4. Governed Execution & Reconciliation")).toBeDefined();
  });
});
