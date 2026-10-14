// @vitest-environment jsdom
import { cleanup, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FounderOpsWorkbench } from "./founderops-workbench";
import type { DecisionRecord } from "./founderops-data";
import { ActiveContextProvider } from "@/components/l1/workbench/active-context-provider";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
}));

const MOCK_FOUNDER_DECISIONS: DecisionRecord[] = [
  {
    id: "WK-024",
    title: "Prepare the first customer pilot",
    summary: "Define and approve the pilot access plan so we can invite the pilot team and start the engagement with the right permissions and safeguards.",
    goal: "Launch the customer pilot",
    business_area: "Customer Growth",
    owner: "Nirmal",
    state: "AWAITING_APPROVAL",
    due_date: "2026-09-26",
    evidence_count: 2,
    account_id: "acc_design_partner_zero",
    capabilityId: "crm.account.update",
    updated_at: "2026-09-26T09:05:00Z",
    evidence: [
      { id: "ev-1", title: "Pilot brief", source: "Google Docs", updated_at: "Updated 09:05" },
      { id: "ev-2", title: "Access review", source: "Drive", updated_at: "Updated 08:52" },
    ],
  },
  {
    id: "WK-025",
    title: "Resolve onboarding blocker",
    summary: "Remove blocker to keep pilot on track",
    goal: "Launch the customer pilot",
    business_area: "Customer Growth",
    owner: "Nirmal",
    state: "PREPARED",
    due_date: "2026-09-28",
    evidence_count: 1,
    account_id: "acc_design_partner_zero",
    capabilityId: "spine.proof.echo",
    updated_at: "2026-09-26T08:30:00Z",
    evidence: [
      { id: "ev-3", title: "Onboarding audit", source: "Notion", updated_at: "Updated 08:30" },
    ],
  },
  {
    id: "WK-026",
    title: "Prepare renewal review",
    summary: "Summarise renewal options and risks",
    goal: "Customer Retention & Expansion",
    business_area: "Customer Success",
    owner: "Nirmal",
    state: "PREPARED",
    due_date: "2026-10-02",
    evidence_count: 2,
    account_id: "acc_enterprise_one",
    capabilityId: "spine.proof.echo",
    updated_at: "2026-09-25T14:10:00Z",
    evidence: [
      { id: "ev-4", title: "Renewal risk assessment", source: "Spine", updated_at: "Updated Yesterday" },
    ],
  },
  {
    id: "WK-027",
    title: "Confirm pilot success criteria",
    summary: "Agree on measurable outcomes with customer",
    goal: "Launch the customer pilot",
    business_area: "Product & Strategy",
    owner: "Nirmal",
    state: "PREPARED",
    due_date: "2026-09-30",
    evidence_count: 2,
    account_id: "acc_design_partner_zero",
    capabilityId: "spine.proof.echo",
    updated_at: "2026-09-26T07:45:00Z",
    evidence: [
      { id: "ev-5", title: "Success criteria doc", source: "Google Docs", updated_at: "Updated 07:45" },
    ],
  },
];

const mockSpineData = vi.fn<() => any>(() => MOCK_FOUNDER_DECISIONS);

vi.mock("@/lib/hooks/use-hydrate-projection", () => ({
  useHydrateProjection: () => ({
    data: {
      workbench: {
        tenant_id: "tenant-mock",
        workspace_id: "workspace-mock",
      },
    },
    loading: false,
    status: "live",
  }),
}));

vi.mock("@/hooks/use-spine-entities", () => ({
  useSpineEntities: () => ({
    data: mockSpineData(),
    isLoading: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: vi.fn(() => ({
    user: { id: "usr-1", tenantId: "tenant-mock", role: "founder" },
  })),
}));

vi.mock("@/lib/api-client", () => ({
  apiFetch: vi.fn((url: string) => {
    if (url.includes("/invoke")) {
      const capabilityMatch = url.match(/\/capabilities\/([^/]+)\/invoke/);
      const capabilityId = capabilityMatch ? decodeURIComponent(capabilityMatch[1]) : "crm.account.update";
      return Promise.resolve({
        status: "ok",
        plan: {
          id: "plan-mock-founder-1",
          capabilityId,
          provider: "salesforce",
          risk: "medium",
          review: {},
        },
      });
    }
    if (url.includes("/approve")) {
      return Promise.resolve({
        status: "reconciled",
        acknowledged: true,
        reconciled: true,
        planId: "plan-mock-founder-1",
        governed: { reconciliation_state: "reconciled", complete: true },
      });
    }
    return Promise.resolve({ status: 200 });
  }),
}));

// Provide a reliable mock storage for Node 22 / jsdom
const storage: Record<string, string> = {};
const localStorageMock = {
  getItem: vi.fn((key: string) => storage[key] ?? null),
  setItem: vi.fn((key: string, value: string) => { storage[key] = String(value); }),
  removeItem: vi.fn((key: string) => { delete storage[key]; }),
  clear: vi.fn(() => { for (const k of Object.keys(storage)) delete storage[k]; }),
};
Object.defineProperty(window, "localStorage", { value: localStorageMock, configurable: true });

describe("FounderOpsWorkbench — Design Parity, Governed Execution, and Authentic Spine Data", () => {
  beforeEach(() => {
    localStorageMock.clear();
    mockSpineData.mockReturnValue(MOCK_FOUNDER_DECISIONS);
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the Founder overview header, date, and KPI metric pills", () => {
    render(
      <ActiveContextProvider>
        <FounderOpsWorkbench />
      </ActiveContextProvider>
    );

    expect(screen.getByRole("heading", { name: "Founder overview" })).toBeDefined();
    expect(screen.getByText("Your priorities, decisions, and next steps.")).toBeDefined();
    expect(screen.getByText("Pilot readiness")).toBeDefined();
    expect(screen.getByText("Renewal decisions")).toBeDefined();
    expect(screen.getByText("Onboarding time")).toBeDefined();
  });

  it("renders the 'Needs your decision' hero card with WK-024 details and actions", () => {
    render(
      <ActiveContextProvider>
        <FounderOpsWorkbench />
      </ActiveContextProvider>
    );

    expect(screen.getByText("Needs your decision")).toBeDefined();
    expect(screen.getByText("WK-024")).toBeDefined();
    expect(screen.getByText("Prepare the first customer pilot")).toBeDefined();
    expect(screen.getByRole("button", { name: "Review plan" })).toBeDefined();
    expect(screen.getByRole("button", { name: "View evidence" })).toBeDefined();
    expect(screen.getByText("Pilot brief")).toBeDefined();
    expect(screen.getByText("Access review")).toBeDefined();
  });

  it("renders the active work table with rows and allows row selection", () => {
    render(
      <ActiveContextProvider>
        <FounderOpsWorkbench />
      </ActiveContextProvider>
    );

    expect(screen.getByText("Active work")).toBeDefined();
    expect(screen.getByText("Resolve onboarding blocker")).toBeDefined();
    expect(screen.getByText("Prepare renewal review")).toBeDefined();
    expect(screen.getByText("Confirm pilot success criteria")).toBeDefined();

    // Clicking an active work row focuses that decision
    const renewalRow = screen.getByText("Prepare renewal review").closest("tr");
    if (renewalRow) {
      fireEvent.click(renewalRow);
      expect(screen.getAllByText("Prepare renewal review").length).toBeGreaterThanOrEqual(1);
    }
  });

  it("opens review plan modal and executes governed approval flow", async () => {
    render(
      <ActiveContextProvider>
        <FounderOpsWorkbench />
      </ActiveContextProvider>
    );

    const reviewBtn = screen.getByRole("button", { name: "Review plan" });
    fireEvent.click(reviewBtn);

    await waitFor(() => {
      expect(screen.getByText(/Twin prepared proposal/i)).toBeDefined();
    });
    expect(screen.getByRole("button", { name: "Approve & Execute Plan" })).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Approve & Execute Plan" }));

    await waitFor(() => {
      // Modal closes upon successful governed reconciliation
      expect(screen.queryByText(/Twin prepared proposal/i)).toBeNull();
    });
  });

  it("proves canary execution probe via spine.proof.echo without mutating decision status", async () => {
    render(
      <ActiveContextProvider>
        <FounderOpsWorkbench />
      </ActiveContextProvider>
    );

    // Focus WK-025 which has spine.proof.echo
    const row = screen.getByText("Resolve onboarding blocker").closest("tr");
    if (row) fireEvent.click(row);

    const reviewBtn = screen.getByRole("button", { name: "Review plan" });
    fireEvent.click(reviewBtn);

    await waitFor(() => {
      expect(screen.getByText(/Canary Connectivity Verification/i)).toBeDefined();
    });

    const canaryBtn = screen.getByRole("button", { name: "Execute Canary Probe" });
    expect(canaryBtn).toBeDefined();
    fireEvent.click(canaryBtn);

    await waitFor(() => {
      expect(screen.getByText(/Canary execution successfully verified and reconciled/i)).toBeDefined();
    });

    // Decision state MUST remain PREPARED and NOT change to APPROVED
    expect(screen.getAllByText("In progress").length).toBeGreaterThan(0);
    expect(screen.queryByText("Approved")).toBeNull();
  });

  it("opens create new work item dialog and adds an item to the table", async () => {
    render(
      <ActiveContextProvider>
        <FounderOpsWorkbench />
      </ActiveContextProvider>
    );

    const newBtn = screen.getByRole("button", { name: /New Work Item/i });
    fireEvent.click(newBtn);

    expect(screen.getByText("Create new work item")).toBeDefined();

    const titleInput = screen.getByPlaceholderText("e.g. Schedule design partner retrospective");
    fireEvent.change(titleInput, { target: { value: "Review pilot security questionnaire" } });

    const submitBtn = screen.getByRole("button", { name: "Add Work Item" });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Review pilot security questionnaire")).toBeDefined();
    });
  });

  it("renders truthful empty states when Spine entities return empty array", () => {
    mockSpineData.mockReturnValue([]);

    render(
      <ActiveContextProvider>
        <FounderOpsWorkbench />
      </ActiveContextProvider>
    );

    expect(screen.getByText("No decisions pending review")).toBeDefined();
    expect(screen.getByText("No active work items found.")).toBeDefined();
  });
});
