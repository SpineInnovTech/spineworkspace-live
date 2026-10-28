// @vitest-environment jsdom
import { cleanup, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CanvasSurface, type CanvasSurfaceProps } from "./canvas-surface";
import { canvasDraftStorageKey, type CanvasStorageScope } from "./canvas-document-draft";
import type { CanvasBlock } from "@spineworkspace/contracts";
import type { ProjectionRecord } from "./projection-surfaces";

vi.mock("next/dynamic", () => ({ default: () => (props: { initialNodes?: { title: string }[] }) => <div data-testid="spatial-graph">{props.initialNodes?.map(node => node.title).join(",")}</div> }));
const records: ProjectionRecord[] = [
  { id: "record-1", title: "Northstar renewal", type: "contract", status: "active", stage: "Review", owner: "Account owner", updated: "Today" },
  { id: "record-2", title: "Expansion review", type: "opportunity", status: "review", stage: "Proposal", owner: "Sales owner", updated: "Today" },
];
const scope: CanvasStorageScope = { tenantId: "tenant-one", workspaceId: "workspace-one", principalId: "member-one", projectionId: "account-success", viewId: "dashboard" };
const props: CanvasSurfaceProps = { pageTitle: "Northstar workspace", breadcrumbs: ["Customer Success", "Northstar"], intro: "Authorized account context", subpages: [], records, onSelect: vi.fn() };
const action: CanvasBlock = { id: "action-1", type: "action_button", content: "Prepare follow-up", properties: { capabilityId: "follow-up.propose" } };
const input = (label: string) => screen.getByLabelText(label) as HTMLInputElement;
const button = (name: string) => screen.getByRole("button", { name }) as HTMLButtonElement;
beforeEach(() => window.localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("Routed Canvas document recovery", () => {
  it("keeps document/editor/library UI with authorized rows and no invented context or sync", () => {
    render(<CanvasSurface {...props} />);
    expect(input("Document title").value).toBe("Northstar workspace");
    expect(screen.getByText("Northstar renewal")).toBeTruthy();
    expect(screen.getByText("Local draft · Not persisted")).toBeTruthy();
    expect(screen.queryByText("Live Spine Sync")).toBeNull();
    expect(screen.queryByText("Master Service Agreement PDF")).toBeNull();
    expect(screen.queryByText("Salesforce")).toBeNull();
    expect(screen.queryByRole("button", { name: /Execute Governed Renewal/ })).toBeNull();
    expect(screen.getAllByRole("button", { name: /UI Library/ }).length).toBeGreaterThan(0);
  });
  it("searches the database and inspects a record without a fabricated mutation", () => {
    const onSelect = vi.fn();
    render(<CanvasSurface {...props} onSelect={onSelect} defaultMode="database" />);
    fireEvent.change(screen.getByPlaceholderText("Search database records..."), { target: { value: "Expansion" } });
    expect(screen.queryByText("Northstar renewal")).toBeNull();
    fireEvent.click(button("Inspect"));
    expect(onSelect).toHaveBeenCalledWith({ id: "record-2", title: "Expansion review", type: "opportunity" });
    expect(button("Add Record").disabled).toBe(true);
  });
  it("keeps creation tools available for an empty authorized record set", () => {
    render(<CanvasSurface {...props} records={[]} />);
    expect(screen.getByText(/No entities in this canvas projection yet/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /\+ Checklist/ }));
    const check = screen.getByRole("checkbox", { name: "Actionable follow-up task" }) as HTMLInputElement;
    expect(check.checked).toBe(false); fireEvent.click(check); expect(check.checked).toBe(true);
    expect(screen.queryByText(/Acme|Globex|Customer Zero/)).toBeNull();
  });
  it("preserves local title/text/checklist edits through mode switching and refresh in the exact scope", () => {
    const initialBlocks: CanvasBlock[] = [{ id: "notes-1", type: "paragraph", content: "Initial notes", properties: {} }];
    const view = render(<CanvasSurface {...props} storageScope={scope} initialBlocks={initialBlocks} />);
    fireEvent.change(input("Document title"), { target: { value: "Local review plan" } });
    fireEvent.click(button("Edit Layout"));
    const note = screen.getByRole("textbox", { name: "Edit paragraph 1" });
    note.textContent = "Draft review notes"; fireEvent.blur(note);
    fireEvent.click(screen.getByRole("button", { name: /\+ Checklist/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Actionable follow-up task" }));
    view.rerender(<CanvasSurface {...props} storageScope={scope} initialBlocks={initialBlocks} defaultMode="database" />);
    expect(screen.getByPlaceholderText("Search database records...")).toBeTruthy();
    view.unmount(); render(<CanvasSurface {...props} storageScope={scope} initialBlocks={initialBlocks} />);
    expect(input("Document title").value).toBe("Local review plan");
    expect(screen.getByText("Draft review notes")).toBeTruthy();
    expect((screen.getByRole("checkbox", { name: "Actionable follow-up task" }) as HTMLInputElement).checked).toBe(true);
    expect(screen.getByText("Local draft · Saved on this device")).toBeTruthy();
  });
  it.each(["tenantId", "workspaceId", "principalId", "projectionId", "viewId", "entityId", "workId", "scope", "teamId"] as const)("isolates drafts when %s changes", field => {
    const view = render(<CanvasSurface {...props} storageScope={scope} />);
    fireEvent.change(input("Document title"), { target: { value: "Private local draft" } });
    const nextScope = { ...scope, [field]: "another-context" };
    view.rerender(<CanvasSurface {...props} storageScope={nextScope} />);
    expect(input("Document title").value).toBe("Northstar workspace");
    expect(canvasDraftStorageKey(scope)).not.toBe(canvasDraftStorageKey(nextScope));
  });
  it("rebinds source metrics by key after refresh instead of reusing stale draft or unrelated record values", () => {
    const initialBlocks: CanvasBlock[] = [{ id: "kpis", type: "kpi_strip", properties: { kpis: [{ metricKey: "health", label: "Health", value: 72 }, { metricKey: "revenue", label: "Revenue", value: 0 }] } }];
    const view = render(<CanvasSurface {...props} storageScope={scope} initialBlocks={initialBlocks} />);
    expect(screen.getByText("72")).toBeTruthy(); expect(screen.getByText("0")).toBeTruthy();
    expect(window.localStorage.getItem(canvasDraftStorageKey(scope)!)).not.toContain('"value":72');
    view.unmount(); render(<CanvasSurface {...props} storageScope={scope} initialBlocks={[{ ...initialBlocks[0], properties: { kpis: [{ metricKey: "health", label: "Health", value: 81 }, { metricKey: "revenue", label: "Revenue", value: 0 }] } }]} />);
    expect(screen.getByText("81")).toBeTruthy(); expect(screen.queryByText("72")).toBeNull();
  });
  it("does not enable an action merely because a block was inserted", () => {
    render(<CanvasSurface {...props} initialBlocks={[action]} />);
    expect(button("Prepare follow-up").disabled).toBe(true);
    expect(screen.queryByText(/verified under policy|rcp_hermes_/)).toBeNull();
  });
  it("delegates proposals without minting approval or a receipt", async () => {
    const onProposeAction = vi.fn(async () => ({ status: "pending_approval", message: "Awaiting human review" }));
    render(<CanvasSurface {...props} initialBlocks={[action]} onProposeAction={onProposeAction} />);
    fireEvent.click(button("Prepare follow-up"));
    await waitFor(() => expect(screen.getByText(/Awaiting human review/)).toBeTruthy());
    expect(onProposeAction).toHaveBeenCalledWith(action);
    expect(screen.queryByText(/verified under policy|rcp_hermes_/)).toBeNull();
  });
  it("reports a denied proposal without success", async () => {
    render(<CanvasSurface {...props} initialBlocks={[action]} onProposeAction={vi.fn(async () => { throw Error("denied"); })} />);
    fireEvent.click(button("Prepare follow-up"));
    await waitFor(() => expect(screen.getByText(/No completion is recorded/)).toBeTruthy());
  });
  it("keeps library and templates functional without business fixtures", () => {
    render(<CanvasSurface {...props} initialLibraryOpen />);
    fireEvent.change(screen.getByPlaceholderText("Filter components..."), { target: { value: "Executive" } });
    fireEvent.click(button("Add to Workbench"));
    expect(screen.getByText("Add your summary and link supporting evidence.")).toBeTruthy();
    fireEvent.click(button("Templates"));
    fireEvent.change(screen.getByPlaceholderText("Search 77 blueprints..."), { target: { value: "Freeform Workspace Canvas" } });
    fireEvent.click(screen.getAllByRole("button", { name: "Apply Template" })[0]);
    expect(screen.getByText("Northstar workspace · Freeform Workspace")).toBeTruthy();
    expect(screen.queryByText(/Sponsor confirmed|Clause 14.2|24-month/)).toBeNull();
  });
  it("uses only supplied graph nodes and hides duplicate inner mode controls", () => {
    render(<CanvasSurface {...props} defaultMode="graph" hideModeSwitcher authorizedGraphNodes={[{ id: "one", type: "entity", title: "Authorized account", description: "", x: 0, y: 0 }]} />);
    expect(screen.getByTestId("spatial-graph").textContent).toContain("Authorized account");
    expect(screen.queryByRole("button", { name: "Database" })).toBeNull();
  });
  it("leaves Twin unavailable without a real callback", () => {
    render(<CanvasSurface {...props} initialBlocks={[{ id: "twin", type: "twin_assistant", properties: {} }]} />);
    fireEvent.change(screen.getByPlaceholderText(/Ask Twin to analyze/), { target: { value: "Review account" } });
    expect(button("Ask Twin").disabled).toBe(true);
    expect(screen.queryByText(/Continuous compliance verified|Recommended action: Proceed/)).toBeNull();
  });
});
