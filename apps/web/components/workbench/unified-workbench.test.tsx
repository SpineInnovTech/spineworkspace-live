// @vitest-environment jsdom
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UnifiedWorkbench } from "./unified-workbench";
import { resolveAuthorizedWorkbenchContext, isDomainPermitted } from "./registry/role-domain-resolver";

const storageMap = new Map<string, string>();
const mockStorage = {
  getItem: (key: string) => storageMap.get(key) ?? null,
  setItem: (key: string, val: string) => { storageMap.set(key, String(val)); },
  removeItem: (key: string) => { storageMap.delete(key); },
  clear: () => { storageMap.clear(); },
  key: (i: number) => Array.from(storageMap.keys())[i] ?? null,
  get length() { return storageMap.size; },
};
Object.defineProperty(window, "localStorage", { value: mockStorage, writable: true });
Object.defineProperty(globalThis, "localStorage", { value: mockStorage, writable: true });

afterEach(() => {
  cleanup();
  mockStorage.clear();
});

describe("Role & Domain Authorization Resolver", () => {
  it("restricts regular users to a single assigned primary domain", () => {
    const ctx = resolveAuthorizedWorkbenchContext({
      principalId: "usr_alice_123",
      role: "Account Success Lead",
      department: "Customer Success",
    });

    expect(ctx.domainAccessMode).toBe("single_domain");
    expect(ctx.primaryDomainId).toBe("account_success");
    expect(ctx.allowedDomainIds).toEqual(["account_success"]);
    expect(isDomainPermitted(ctx, "account_success")).toBe(true);
    expect(isDomainPermitted(ctx, "finance")).toBe(false);
    expect(isDomainPermitted(ctx, "engineering")).toBe(false);
  });

  it("authorizes Founder and BizOps to all 13 configured domains", () => {
    const founderCtx = resolveAuthorizedWorkbenchContext({
      principalId: "usr_founder_01",
      role: "Founder & CEO",
      department: "Executive",
    });

    expect(founderCtx.domainAccessMode).toBe("all_domains");
    expect(founderCtx.allowedDomainIds.length).toBe(13);
    expect(isDomainPermitted(founderCtx, "finance")).toBe(true);
    expect(isDomainPermitted(founderCtx, "engineering")).toBe(true);
    expect(isDomainPermitted(founderCtx, "account_success")).toBe(true);

    const bizOpsCtx = resolveAuthorizedWorkbenchContext({
      principalId: "usr_bizops_02",
      role: "Business Operations Lead",
      department: "BizOps",
    });

    expect(bizOpsCtx.domainAccessMode).toBe("all_domains");
    expect(bizOpsCtx.allowedDomainIds.length).toBe(13);
  });
});

describe("UnifiedWorkbench (One Workbench, Multiple Agents, One Twin)", () => {
  it("renders the 4 canonical platform surfaces (Workbench, Canvas, Spine Twin, Library)", () => {
    render(
      <UnifiedWorkbench
        userRole="Account Success Lead"
        userDepartment="Customer Success"
        tenantSlug="spineworkspace"
      />
    );

    // Header & Workspace Shell
    expect(screen.getByText("Account Success Lead")).toBeTruthy();
    expect(screen.getAllByText("Customer Success").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("spineworkspace")).toBeTruthy();
    expect(screen.getByText("Live Synced with Spine Fabric")).toBeTruthy();

    // 4 Surface switcher buttons
    expect(screen.getByTestId("surface-workbench")).toBeTruthy();
    expect(screen.getByTestId("surface-canvas")).toBeTruthy();
    expect(screen.getByTestId("surface-twin")).toBeTruthy();
    expect(screen.getByTestId("surface-library")).toBeTruthy();

    // S1 Workbench surface renders by default
    expect(screen.getByTestId("role-workbench-surface")).toBeTruthy();
    expect(screen.getByTestId("kpi-strip")).toBeTruthy();
    expect(screen.getByText("Spine Fabric Live View")).toBeTruthy();
  });

  it("enforces single domain lock for regular users and hides domain switcher", () => {
    render(
      <UnifiedWorkbench
        userRole="Account Success Lead"
        userDepartment="Customer Success"
      />
    );

    expect(screen.getByText("Single Domain Lock")).toBeTruthy();
    expect(screen.queryByTestId("domain-switcher")).toBeNull();
  });

  it("shows domain switcher for Founder/BizOps with all 13 domains", () => {
    render(
      <UnifiedWorkbench
        userRole="Founder & CEO"
        userDepartment="Executive"
      />
    );

    expect(screen.getByText("All Domains Authorized")).toBeTruthy();
    const domainSwitcher = screen.getByTestId("domain-switcher");
    expect(domainSwitcher).toBeTruthy();

    // Switch domain to Sales & Revenue
    const select = screen.getByRole("combobox", { name: /switch domain/i });
    fireEvent.change(select, { target: { value: "sales" } });
    expect(screen.getByText("Sales & Revenue")).toBeTruthy();
  });

  it("transitions smoothly between S1 Workbench, S2 Canvas, S3 Spine Twin, and S4 Library", () => {
    render(<UnifiedWorkbench />);

    // Switch to S2 Canvas
    fireEvent.click(screen.getByTestId("surface-canvas"));
    expect(screen.getByTestId("canvas-workspace-surface")).toBeTruthy();
    expect(screen.getByText("Spine Canvas Document")).toBeTruthy();

    // Switch to S3 Spine Twin (Full working mode)
    fireEvent.click(screen.getByTestId("surface-twin"));
    expect(screen.getByTestId("twin-work-surface")).toBeTruthy();
    expect(screen.getByText("Spine Twin AI Counterpart")).toBeTruthy();
    expect(screen.getByTestId("twin-intent-composer")).toBeTruthy();
    expect(screen.getByTestId("twin-goal-board")).toBeTruthy();
    expect(screen.getByTestId("twin-work-graph")).toBeTruthy();
    expect(screen.getByTestId("agent-activity")).toBeTruthy();
    expect(screen.getByTestId("artifact-inspector")).toBeTruthy();
    expect(screen.getByTestId("execution-timeline")).toBeTruthy();

    // Switch to S4 Library
    fireEvent.click(screen.getByTestId("surface-library"));
    expect(screen.getByTestId("workbench-library-surface")).toBeTruthy();
    expect(screen.getByText("Workbench & Canvas Library")).toBeTruthy();
  });

  it("supports contextual 'Ask Twin' transition carrying focal context", () => {
    render(<UnifiedWorkbench />);

    // On Workbench surface, click "Ask Twin" on an Account
    const askTwinButtons = screen.getAllByRole("button", { name: /Ask Twin/i });
    expect(askTwinButtons.length).toBeGreaterThan(0);
    fireEvent.click(askTwinButtons[0]);

    // Automatically transitions to S3 Spine Twin with focal context attached
    expect(screen.getByTestId("twin-work-surface")).toBeTruthy();
    expect(screen.getByText("Focal Context:")).toBeTruthy();
    expect(screen.getByText("Acme Corporation")).toBeTruthy();
  });

  it("strictly obeys Rule R11: Zero fabrication when records is an empty array", () => {
    render(<UnifiedWorkbench records={[]} />);

    expect(
      screen.getByText(/No records found in this projection \(Rule R11: Zero fabrication\)/i)
    ).toBeTruthy();
    expect(screen.queryByText("$1,250,000")).toBeNull();
  });

  it("executes the full end-to-end loop: Workbench -> Contextual Ask Twin -> Hermes Governed Approval with cryptographic receipt -> Canvas -> Library", () => {
    render(<UnifiedWorkbench />);

    // 1. Initial S1 Workbench view
    expect(screen.getByTestId("role-workbench-surface")).toBeTruthy();
    expect(screen.getByText("Acme Corporation")).toBeTruthy();

    // 2. Click "Ask Twin" on Acme Corporation
    const askTwinButtons = screen.getAllByRole("button", { name: /Ask Twin/i });
    fireEvent.click(askTwinButtons[0]);

    // 3. Arrive at S3 Spine Twin with focal context attached
    expect(screen.getByTestId("twin-work-surface")).toBeTruthy();
    expect(screen.getByText("Focal Context:")).toBeTruthy();
    expect(screen.getByText("Acme Corporation")).toBeTruthy();

    // 4. Inspect the 5-step execution DAG where Step 4 is awaiting approval
    expect(screen.getByText(/Step 4: Request human executive approval/i)).toBeTruthy();
    const approveBtn = screen.getByRole("button", { name: /Approve & Execute/i });
    expect(approveBtn).toBeTruthy();

    // 5. Human executive approves the step
    fireEvent.click(approveBtn);

    // 6. Verified Hermes receipt is chained and steps 4 & 5 are completed
    expect(screen.getAllByText(/Receipt: rcp_hermes_twin_/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Hermes executed Route B writeback and chained cryptographic audit receipt/i)).toBeTruthy();

    // 7. Transition to S2 Canvas Document
    fireEvent.click(screen.getByTestId("surface-canvas"));
    expect(screen.getByTestId("canvas-workspace-surface")).toBeTruthy();

    // 8. Transition to S4 Library to explore templates
    fireEvent.click(screen.getByTestId("surface-library"));
    expect(screen.getByTestId("workbench-library-surface")).toBeTruthy();
  });

  it("LIB-01: filters S4 Library templates strictly based on assigned user domain", () => {
    // 1. Regular Sales user sees only 1 authorized template
    const { unmount } = render(
      <UnifiedWorkbench
        userRole="Sales Representative"
        userDepartment="Sales"
      />
    );

    fireEvent.click(screen.getByTestId("surface-library"));
    expect(screen.getByText(/Showing 1 authorized templates/i)).toBeTruthy();
    expect(screen.getByText("Sales & Revenue Operating Shell")).toBeTruthy();
    expect(screen.queryByText("Legal & Compliance Operating Shell")).toBeNull();
    expect(screen.queryByText("Finance & Accounting Operating Shell")).toBeNull();
    unmount();

    // 2. Founder user sees all 13 canonical domain templates
    render(
      <UnifiedWorkbench
        userRole="Founder & CEO"
        userDepartment="Executive"
      />
    );

    fireEvent.click(screen.getByTestId("surface-library"));
    expect(screen.getByText(/Showing 13 authorized templates/i)).toBeTruthy();
    expect(screen.getByText("Sales & Revenue Operating Shell")).toBeTruthy();
    expect(screen.getByText("Legal & Compliance Operating Shell")).toBeTruthy();
    expect(screen.getByText("Finance & Accounting Operating Shell")).toBeTruthy();
  });

  it("SURF-04: switches Canvas sub-modes (Document, Database, Graph) and triggers contextual Twin analysis", () => {
    render(<UnifiedWorkbench />);

    // Switch to S2 Canvas
    fireEvent.click(screen.getByTestId("surface-canvas"));
    expect(screen.getByTestId("canvas-workspace-surface")).toBeTruthy();

    // Switch between Document, Database, and Graph sub-modes
    const dbBtn = screen.getByRole("button", { name: /^Database$/i });
    fireEvent.click(dbBtn);

    const graphBtn = screen.getByRole("button", { name: /^Graph$/i });
    fireEvent.click(graphBtn);

    const docBtn = screen.getByRole("button", { name: /^Document$/i });
    fireEvent.click(docBtn);

    // Click "Analyze with Twin" on the Canvas document
    const analyzeBtn = screen.getByRole("button", { name: /Analyze with Twin/i });
    fireEvent.click(analyzeBtn);

    // Switches to S3 Twin with the Canvas document as focal context
    expect(screen.getByTestId("twin-work-surface")).toBeTruthy();
    expect(screen.getByText("Focal Context:")).toBeTruthy();
    expect(screen.getByText("Acme Corp — 2026 Renewal Strategy")).toBeTruthy();
    expect(screen.getByText("Document")).toBeTruthy();
  });

  it("SURF-03: preserves execution receipts and completed step state across cross-surface navigations", () => {
    render(<UnifiedWorkbench />);

    // 1. Navigate to S3 Spine Twin
    fireEvent.click(screen.getByTestId("surface-twin"));
    expect(screen.getByTestId("twin-work-surface")).toBeTruthy();

    // 2. Approve Step 4
    const approveBtn = screen.getByRole("button", { name: /Approve & Execute/i });
    fireEvent.click(approveBtn);

    // Receipt is generated
    const receiptsBefore = screen.getAllByText(/Receipt: rcp_hermes_twin_/i);
    expect(receiptsBefore.length).toBeGreaterThanOrEqual(1);

    // 3. Navigate away to S2 Canvas, then S4 Library, then S1 Workbench
    fireEvent.click(screen.getByTestId("surface-canvas"));
    expect(screen.getByTestId("canvas-workspace-surface")).toBeTruthy();

    fireEvent.click(screen.getByTestId("surface-library"));
    expect(screen.getByTestId("workbench-library-surface")).toBeTruthy();

    fireEvent.click(screen.getByTestId("surface-workbench"));
    expect(screen.getByTestId("role-workbench-surface")).toBeTruthy();

    // 4. Return to S3 Spine Twin and verify DAG state and receipts remain intact
    fireEvent.click(screen.getByTestId("surface-twin"));
    expect(screen.getByTestId("twin-work-surface")).toBeTruthy();
    const receiptsAfter = screen.getAllByText(/Receipt: rcp_hermes_twin_/i);
    expect(receiptsAfter.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Hermes executed Route B writeback and chained cryptographic audit receipt/i)).toBeTruthy();
  });

  it("SURF-03 (Durable Persistence): hydrates execution receipt and step state from localStorage across unmounts/refreshes", () => {
    const storageKey = "spineworkspace:workbench:twin:spineworkspace:usr_test_persist";
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        twinSteps: [
          {
            stepNumber: 1,
            id: "step_persisted_1",
            assignedAgent: "context_assembly_agent",
            title: "Persisted Context Assembly",
            status: "completed",
            receiptId: "rcp_hermes_persisted_999",
            outputSummary: "Hydrated from localStorage across browser restarts",
          },
        ],
        twinReceiptId: "rcp_hermes_persisted_999",
      })
    );

    render(
      <UnifiedWorkbench
        principalId="usr_test_persist"
        tenantSlug="spineworkspace"
        initialSurface="twin"
      />
    );

    expect(screen.getByTestId("twin-work-surface")).toBeTruthy();
    expect(screen.getByText(/Persisted Context Assembly/i)).toBeTruthy();
    expect(screen.getByText("Hydrated from localStorage across browser restarts")).toBeTruthy();
    expect(screen.getByText(/Receipt: rcp_hermes_persisted_999/i)).toBeTruthy();

    window.localStorage.removeItem(storageKey);
  });
});
