// @vitest-environment jsdom

import { cleanup, render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TwinBrainTab, type IndexingJob } from "./twin-brain-tab";
import { TwinMcpHubTab } from "./twin-mcp-hub-tab";
import { TwinAgentFleetTab } from "./twin-agent-fleet-tab";
import { TwinApprovalQueueTab, type Proposal } from "./twin-approval-queue-tab";

// Mock authenticated user
vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: () => ({
    user: {
      userId: "usr-sales-1",
      email: "rep@spineworkspace.com",
      name: "Sales Rep",
      tenantId: "tenant-spineworkspace",
      roles: ["sales-rep"],
      workProfile: {
        role: "sales-rep",
        department: "sales",
      },
    },
    status: "authenticated",
  }),
}));

// Mock department provider
vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => ({
    slug: "sales",
    department: { slug: "sales", name: "Sales", color: "blue" },
  }),
}));

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ models: [] }) }));
  // Mock clipboard API
  Object.assign(navigator, {
    clipboard: {
      writeText: vi.fn().mockResolvedValue(undefined),
    },
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("TwinBrainTab", () => {
  it("shows unknown metrics and no invented model routing or indexing success", async () => {
    render(<TwinBrainTab />);
    expect(screen.getAllByText("—").length).toBe(4);
    expect(await screen.findByText("No connected models reported yet.")).toBeTruthy();
    expect(screen.queryByText("GPT-4o")).toBeNull();
    expect(screen.queryByText("38%")).toBeNull();
    expect(screen.getByText("Indexing status is unavailable.")).toBeTruthy();
    expect(screen.getByTestId("reindex-btn").hasAttribute("disabled")).toBe(true);
  });
  it("shows models from authenticated discovery without inventing traffic shares", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ models: [{ route_id: "host:actual:model", model_id: "actual-host-model", status: "discovered" }] }) }));
    render(<TwinBrainTab />);
    expect(await screen.findByText("actual-host-model")).toBeTruthy();
    expect(screen.getByText("discovered")).toBeTruthy();
    expect(screen.queryByText(/38%|32%/)).toBeNull();
  });
  it("keeps discovery failures distinct from empty results", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    render(<TwinBrainTab />);
    expect(await screen.findByText("Model discovery is unavailable.")).toBeTruthy();
  });
  it("only changes indexing status after a real callback resolves", async () => {
    const job: IndexingJob = { id: "job-1", tenant: "Tenant A", source: "Source A", status: "failed", progress: 12 };
    const onReindex = vi.fn().mockResolvedValue([{ ...job, status: "indexing", progress: 14 }]);
    render(<TwinBrainTab initialJobs={[job]} onReindex={onReindex} />);
    fireEvent.click(screen.getByTestId("reindex-btn"));
    expect(await screen.findByText("Indexing status refreshed.")).toBeTruthy();
    expect(screen.getByTestId("badge-status-job-1").textContent).toBe("indexing");
    expect(onReindex).toHaveBeenCalledOnce();
    expect(screen.queryByText("completed")).toBeNull();
  });
  it("retains failed job state if the update fails", async () => {
    const job: IndexingJob = { id: "job-1", tenant: "Tenant A", source: "Source A", status: "failed", progress: 12 };
    render(<TwinBrainTab initialJobs={[job]} onReindex={async () => { throw new Error("rejected"); }} />);
    fireEvent.click(screen.getByTestId("reindex-btn"));
    expect(await screen.findByText("Indexing could not be updated. Try again.")).toBeTruthy();
    expect(screen.getByTestId("badge-status-job-1").textContent).toBe("failed");
  });
});

describe("TwinMcpHubTab", () => {
  it("renders MCP header, endpoint, and client config generator", () => {
    render(<TwinMcpHubTab />);

    expect(screen.getByTestId("twin-mcp-hub-tab")).toBeDefined();
    expect(screen.getByText("Connect any AI to your Spine")).toBeDefined();
    expect(screen.getByTestId("copy-endpoint-btn")).toBeDefined();
    expect(screen.getByTestId("client-config-generator-card")).toBeDefined();
  });

  it("switches AI platform configs and copies configuration", async () => {
    render(<TwinMcpHubTab />);

    // Default is Claude
    expect(screen.getByText(/Claude Desktop Config/i)).toBeDefined();

    // Switch to Cursor
    const cursorBtn = screen.getByRole("button", { name: "Cursor" });
    fireEvent.click(cursorBtn);
    expect(screen.getByText(/Cursor MCP Config/i)).toBeDefined();

    // Click copy button
    const copyBtn = screen.getByTestId("copy-config-btn");
    fireEvent.click(copyBtn);

    expect(navigator.clipboard.writeText).toHaveBeenCalled();
    await waitFor(() => {
      expect(screen.getByText("Copied")).toBeDefined();
    });
  });

  it("renders 29 semantic MCP tools catalog and filters by query", () => {
    render(<TwinMcpHubTab />);

    const catalogSection = screen.getByTestId("mcp-tools-catalog-section");
    expect(catalogSection).toBeDefined();
    expect(within(catalogSection).getByText(/29 Ratified/i)).toBeDefined();

    // Filter tools
    const searchInput = screen.getByTestId("tool-search-input");
    fireEvent.change(searchInput, { target: { value: "get_context" } });

    expect(screen.getByText("get_context")).toBeDefined();
    expect(screen.queryByText("get_my_continuity")).toBeNull();
  });

  it("filters tools by category and access type", () => {
    render(<TwinMcpHubTab />);

    // Filter by Continuity category
    const continuityFilterBtn = screen.getByTestId("category-filter-Continuity");
    fireEvent.click(continuityFilterBtn);

    expect(screen.getByText("get_my_continuity")).toBeDefined();
    expect(screen.queryByText("get_context")).toBeNull();

    // Filter by type: Write
    const writeFilterBtn = screen.getByTestId("type-filter-write");
    fireEvent.click(writeFilterBtn);

    // Only write tools are shown
    expect(screen.queryByText("get_my_continuity")).toBeNull();
  });
});

describe("TwinAgentFleetTab", () => {
  it("shows role-scoped definitions without fabricating running agents or workers", () => {
    render(<TwinAgentFleetTab userRole="sales-rep" domain="sales" />);
    expect(screen.getAllByText("Sales Twin").length).toBeGreaterThan(0);
    expect(screen.queryByText("CS Twin")).toBeNull();
    expect(screen.queryByText("wk-us-east-01")).toBeNull();
    expect(screen.queryByRole("button", { name: /Pause agent|Deploy agent|Stop agent/ })).toBeNull();
    expect(screen.getByRole("status").textContent).toContain("unavailable");
  });
  it("updates the catalog when the domain changes without retaining another domain's Twin", () => {
    const { rerender } = render(<TwinAgentFleetTab userRole="sales-rep" domain="sales" />);
    rerender(<TwinAgentFleetTab userRole="csm" domain="account-success" />);
    expect(screen.queryByText("Sales Twin")).toBeNull();
    expect(screen.getAllByText("CS Twin").length).toBeGreaterThan(0);
  });
});

const TEST_PROPOSALS: Proposal[] = [
  {
    id: "gov-1041",
    title: "Draft renewal summary email — Acme Corp",
    detail:
      "Prepared from signed quote, billing history and account notes. Twin drafted; no send occurs until approved.",
    capability: "draft.renewal.email",
    target: "Gmail · Workspaces",
    requestedBy: "Twin",
    requestedAt: "4m ago",
    pre: { authority: "pass", scope: "pass", policy: "pass" },
    post: { risk: "medium", evidence: "complete", confidence: 0.86 },
    state: "AWAIT_HUMAN_APPROVAL",
  },
  {
    id: "gov-1040",
    title: "Move 8 opportunities to Negotiation",
    detail:
      "Stage change based on signed-quote signals from DocuSign. Reversible via projection re-write.",
    capability: "update.opportunity.stage",
    target: "Salesforce · Prod",
    requestedBy: "Twin",
    requestedAt: "11m ago",
    pre: { authority: "pass", scope: "pass", policy: "pass" },
    post: { risk: "low", evidence: "complete", confidence: 0.94 },
    state: "AWAIT_HUMAN_APPROVAL",
  },
  {
    id: "gov-1039",
    title: "Page #on-call for incident cluster",
    detail:
      "14 correlated gateway errors in 20 minutes. High-risk action requires explicit human authority.",
    capability: "notify.oncall",
    target: "Slack · #on-call",
    requestedBy: "Twin",
    requestedAt: "18m ago",
    pre: { authority: "pass", scope: "pass", policy: "pass" },
    post: { risk: "high", evidence: "partial", confidence: 0.71 },
    state: "AWAIT_HUMAN_APPROVAL",
  },
  {
    id: "gov-1038",
    title: "Batch-create 12 Jira issues from triaged intake",
    detail: "Labels and priorities pre-mapped from this morning's classified signals.",
    capability: "create.jira.issues",
    target: "Jira · SPINE",
    requestedBy: "Twin",
    requestedAt: "32m ago",
    pre: { authority: "pass", scope: "pass", policy: "pass" },
    post: { risk: "low", evidence: "complete", confidence: 0.91 },
    state: "AWAIT_HUMAN_APPROVAL",
  },
  {
    id: "gov-1037",
    title: "Execute Redline Contract Revision — Globex Corp",
    detail:
      "Automated clause modification on indemnity and liability limits for enterprise contract.",
    capability: "legal.contract.redline",
    target: "Ironclad · Legal",
    requestedBy: "Twin",
    requestedAt: "45m ago",
    pre: { authority: "pass", scope: "pass", policy: "pass" },
    post: { risk: "high", evidence: "complete", confidence: 0.89 },
    state: "AWAIT_HUMAN_APPROVAL",
  },
];

describe("TwinApprovalQueueTab", () => {
  it("does not claim the queue is clear without an observed source", () => {
    render(<TwinApprovalQueueTab autoDismissDelayMs={-1} />);

    expect(screen.getByTestId("queue-clear-state")).toBeDefined();
    expect(screen.getByText("Approval queue is unavailable")).toBeDefined();
    expect(screen.queryByText("Queue is clear")).toBeNull();
  });

  it("renders pending proposals with risk badges, target systems, and requester IDs when passed", () => {
    render(<TwinApprovalQueueTab initialProposals={TEST_PROPOSALS} autoDismissDelayMs={-1} />);

    expect(screen.getByTestId("twin-approval-queue-tab")).toBeDefined();
    expect(screen.getByText("Approval Queue")).toBeDefined();
    expect(screen.getByTestId("pending-count-badge")).toBeDefined();

    // Check specific proposals
    expect(screen.getByText("Draft renewal summary email — Acme Corp")).toBeDefined();
    expect(screen.getByText("Page #on-call for incident cluster")).toBeDefined();
    expect(screen.getByText("Move 8 opportunities to Negotiation")).toBeDefined();

    // Risk badges (multiple proposals have high/medium/low risk)
    expect(screen.getAllByTestId("risk-badge-high").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByTestId("risk-badge-medium").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByTestId("risk-badge-low").length).toBeGreaterThanOrEqual(1);

    // Action buttons
    const approveButtons = screen.getAllByTestId("approve-btn");
    const rejectButtons = screen.getAllByTestId("reject-btn");
    expect(approveButtons.length).toBe(5);
    expect(rejectButtons.length).toBe(5);
  });

  it("confirms approval only after the authority callback acknowledges it", async () => {
    const onApprove = vi.fn().mockResolvedValue({ id: "gov-1041", decision: "approved" });
    render(<TwinApprovalQueueTab initialProposals={TEST_PROPOSALS} autoDismissDelayMs={-1} onApprove={onApprove} />);

    const approveButtons = screen.getAllByTestId("approve-btn");
    fireEvent.click(approveButtons[0]);

    expect(onApprove).toHaveBeenCalledWith("gov-1041");
    expect(await screen.findByTestId("decision-status-gov-1041")).toBeDefined();
    expect(screen.getByText("approved")).toBeDefined();
  });

  it("confirms rejection only after the authority callback acknowledges it", async () => {
    const onReject = vi.fn().mockResolvedValue({ id: "gov-1040", decision: "rejected" });
    render(<TwinApprovalQueueTab initialProposals={TEST_PROPOSALS} autoDismissDelayMs={-1} onReject={onReject} />);

    const rejectButtons = screen.getAllByTestId("reject-btn");
    fireEvent.click(rejectButtons[1]); // gov-1040

    expect(onReject).toHaveBeenCalledWith("gov-1040");
    expect(await screen.findByTestId("decision-status-gov-1040")).toBeDefined();
    expect(screen.getByText("rejected")).toBeDefined();
  });
  it("disables decisions without an authority callback", () => {
    render(<TwinApprovalQueueTab initialProposals={TEST_PROPOSALS} />);
    expect(screen.getAllByTestId("approve-btn").every((button) => button.hasAttribute("disabled"))).toBe(true);
    expect(screen.getAllByTestId("reject-btn").every((button) => button.hasAttribute("disabled"))).toBe(true);
  });
  it.each([undefined, { id: "other", decision: "approved" }, { id: "gov-1041", decision: "rejected" }])("does not confirm malformed or mismatched decision %j", async (result) => {
    render(<TwinApprovalQueueTab initialProposals={TEST_PROPOSALS} onApprove={vi.fn().mockResolvedValue(result)} />);
    fireEvent.click(screen.getAllByTestId("approve-btn")[0]);
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByTestId("decision-status-gov-1041")).toBeNull();
  });

});
