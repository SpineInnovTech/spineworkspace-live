// @vitest-environment jsdom
import { cleanup, render, screen, fireEvent, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CanvasSurface } from "./canvas-surface";
import type { ProjectionRecord } from "@/components/projections/projection-surfaces";

afterEach(() => cleanup());

const mockRecords: ProjectionRecord[] = [
  {
    id: "rec_1",
    title: "Acme Renewal Contract",
    type: "contract",
    status: "active",
    stage: "Negotiation",
    owner: "Founder",
    updated: "Today",
  },
  {
    id: "rec_2",
    title: "Expansion License",
    type: "opportunity",
    status: "review",
    stage: "Proposal",
    owner: "AE-1",
    updated: "Yesterday",
  },
];

describe("CanvasSurface (Coda / Superhuman Docs-Inspired Architecture)", () => {
  it("renders document mode by default with live blocks, title, and Spine sync pill", () => {
    render(
      <CanvasSurface
        pageTitle="Acme Enterprise Workspace"
        breadcrumbs={["Account Success", "Acme Corp"]}
        intro="Enterprise Account Workspace grounded in Spine Fabric"
        subpages={[]}
        onSelect={() => {}}
        records={mockRecords}
      />
    );

    // Title & Intro
    expect(screen.getByDisplayValue("Acme Enterprise Workspace")).toBeTruthy();
    expect(screen.getByText("Enterprise Account Workspace grounded in Spine Fabric")).toBeTruthy();

    // Live Spine Sync indicator
    expect(screen.getByText("Live Spine Sync")).toBeTruthy();

    // Mode Switcher buttons
    expect(screen.getByRole("button", { name: /Document/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Database/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Context Graph/i })).toBeTruthy();

    // Live Spine Table block
    expect(screen.getByText("Live Spine Fabric Table")).toBeTruthy();
    expect(screen.getByText("Acme Renewal Contract")).toBeTruthy();
    expect(screen.getByText("Expansion License")).toBeTruthy();

    // KPI Strip (Rule R11: Unbound / zero fabrication)
    expect(screen.getByText("Net Revenue Retention")).toBeTruthy();
    expect(screen.getAllByText("unbound").length).toBeGreaterThan(0);

    // Governed Action button
    expect(
      screen.getByRole("button", { name: /Execute Governed Renewal \(Route B\)/i })
    ).toBeTruthy();

    // Contract Vault block
    expect(screen.getByText("Master Service Agreement PDF")).toBeTruthy();
    expect(screen.getByText("Clause 14.2 (Sovereignty)")).toBeTruthy();
  });

  it("switches to Database mode displaying full-width data grid with search filter", () => {
    render(
      <CanvasSurface
        pageTitle="Acme Enterprise Workspace"
        breadcrumbs={["Account Success", "Acme Corp"]}
        intro="Enterprise Workspace"
        subpages={[]}
        onSelect={() => {}}
        records={mockRecords}
      />
    );

    const dbModeBtn = screen.getByRole("button", { name: /Database/i });
    fireEvent.click(dbModeBtn);

    // Search input present
    const searchInput = screen.getByPlaceholderText("Search database records...");
    expect(searchInput).toBeTruthy();

    // Filter down to "Expansion"
    fireEvent.change(searchInput, { target: { value: "Expansion" } });
    expect(screen.getByText("Expansion License")).toBeTruthy();
    expect(screen.queryByText("Acme Renewal Contract")).toBeNull();
  });

  it("allows inserting a new block from the Quick Slash Action bar", () => {
    render(
      <CanvasSurface
        pageTitle="Workspace Document"
        breadcrumbs={["Work"]}
        intro="Test intro"
        subpages={[]}
        onSelect={() => {}}
        records={mockRecords}
      />
    );

    const addChecklistBtn = screen.getByRole("button", { name: /\+ Checklist/i });
    fireEvent.click(addChecklistBtn);

    // New checklist block added
    expect(screen.getByText("Actionable follow-up task")).toBeTruthy();
  });

  it("handles Governed Action execution and renders Hermes receipt banner", () => {
    render(
      <CanvasSurface
        pageTitle="Workspace Document"
        breadcrumbs={["Work"]}
        intro="Test intro"
        subpages={[]}
        onSelect={() => {}}
        records={mockRecords}
      />
    );

    const actionBtn = screen.getByRole("button", {
      name: /Execute Governed Renewal \(Route B\)/i,
    });
    fireEvent.click(actionBtn);

    // Governed Hermes Execution banner appears
    expect(screen.getByText(/Governed Hermes Execution:/i)).toBeTruthy();
    expect(screen.getByText(/rcp_hermes_/i)).toBeTruthy();
  });

  it("handles Twin Copilot reasoning and inserts proposal as a document block", () => {
    render(
      <CanvasSurface
        pageTitle="Acme Workspace"
        breadcrumbs={["Work"]}
        intro="Test intro"
        subpages={[]}
        onSelect={() => {}}
        records={mockRecords}
      />
    );

    const promptInput = screen.getByPlaceholderText(
      /Ask Twin to analyze risks, summarize commitments, or propose doc edits/i
    );
    fireEvent.change(promptInput, { target: { value: "Analyze Q4 renewal" } });

    const askTwinBtn = screen.getByRole("button", { name: /Ask Twin/i });
    fireEvent.click(askTwinBtn);

    // Proposal card appears
    expect(screen.getByText(/Grounded across active entity records in Spine Fabric/i)).toBeTruthy();

    // Click "Insert into Document"
    const insertBtn = screen.getByRole("button", { name: /Insert into Document/i });
    fireEvent.click(insertBtn);

    // Proposal is now embedded as a permanent block in the document
    expect(screen.getByText(/Recommended action: Proceed with 24-month contract execution/i)).toBeTruthy();
  });


  it("opens UI Component Library drawer and inserts a component into the canvas", () => {
    render(
      <CanvasSurface
        pageTitle="Workspace Document"
        breadcrumbs={["Work"]}
        intro="Test intro"
        subpages={[]}
        onSelect={() => {}}
        records={mockRecords}
      />
    );

    // Click UI Library button
    const uiLibBtn = screen.getAllByRole("button", { name: /UI Library/i })[0];
    fireEvent.click(uiLibBtn);

    // Component library drawer opens
    expect(screen.getByText("UI Component Library")).toBeTruthy();
    expect(screen.getByText("Executive Synthesis Callout")).toBeTruthy();

    // Filter by "Executive" in the component library search
    const filterInput = screen.getByPlaceholderText("Filter components...");
    fireEvent.change(filterInput, { target: { value: "Executive" } });

    // Add Executive Synthesis Callout to workbench
    const addBtn = screen.getByRole("button", { name: /Add to Workbench/i });
    fireEvent.click(addBtn);

    // Component block added into document
    expect(screen.getByText(/Executive Context Synthesis/i)).toBeTruthy();
  });

  it("opens Workbench Templates drawer and applies the Deal Closing Room template", () => {
    render(
      <CanvasSurface
        pageTitle="Acme Deal Workspace"
        breadcrumbs={["Sales", "Acme"]}
        intro="Deal Closing Room"
        subpages={[]}
        onSelect={() => {}}
        records={mockRecords}
      />
    );

    // Open Templates drawer
    const tmplBtn = screen.getByRole("button", { name: /Templates/i });
    fireEvent.click(tmplBtn);

    expect(screen.getByText("Workbench Template Presets")).toBeTruthy();
    expect(screen.getByText("Revenue & Deal Room")).toBeTruthy();

    // Apply Deal Closing Room template
    const dealCard = screen.getByText("Revenue & Deal Room").closest("div.rounded-lg")!;
    const applyBtn = within(dealCard as HTMLElement).getByRole("button", { name: /Apply Template/i });
    fireEvent.click(applyBtn);


    // Deal room blocks now rendered
    expect(screen.getByText(/Acme Deal Workspace · Deal Closing Room/i)).toBeTruthy();
    expect(screen.getByText(/Contract ARR/i)).toBeTruthy();
    expect(screen.getAllByText("unbound").length).toBeGreaterThan(0);
  });

  it("toggles Edit Layout mode and enables persistent block controls", () => {
    render(
      <CanvasSurface
        pageTitle="Workspace Document"
        breadcrumbs={["Work"]}
        intro="Test intro"
        subpages={[]}
        onSelect={() => {}}
        records={mockRecords}
      />
    );

    // Click Edit Layout button
    const editBtn = screen.getByRole("button", { name: /Edit Layout/i });
    fireEvent.click(editBtn);

    // Button label toggles to "Done"
    expect(screen.getByRole("button", { name: /Done/i })).toBeTruthy();
  });

  it("preserves production fixture guard: empty records with no blocks shows empty projection message", () => {
    render(
      <CanvasSurface
        pageTitle="Company Wiki"
        breadcrumbs={["Company", "Wiki"]}
        intro="Intro"
        subpages={[]}
        onSelect={() => {}}
        records={[]}
      />
    );
    expect(screen.getByText(/No entities in this canvas projection yet/)).toBeTruthy();
    expect(screen.queryByText(/Acme Corp/)).toBeNull();
  });
});
