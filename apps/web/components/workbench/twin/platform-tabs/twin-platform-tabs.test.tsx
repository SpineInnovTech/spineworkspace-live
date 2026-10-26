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
});

describe("TwinBrainTab", () => {
  it("renders knowledge control plane header and 4 metric cards with clean default values", () => {
    render(<TwinBrainTab />);

    expect(screen.getByTestId("twin-brain-tab")).toBeDefined();
    expect(screen.getByText("Platform Brain")).toBeDefined();
    expect(screen.getByText("Knowledge control plane")).toBeDefined();

    // 4 metric cards
    expect(screen.getByText("Indexed Vectors")).toBeDefined();
    expect(screen.getByText("Memory Collections")).toBeDefined();
    expect(screen.getByText("Recall Latency")).toBeDefined();
    expect(screen.getByText("Context Hit Rate")).toBeDefined();
    expect(screen.getAllByText("—").length).toBe(4);
  });

  it("renders model routing section with active frontier models", () => {
    render(<TwinBrainTab />);

    const modelCard = screen.getByTestId("model-routing-card");
    expect(modelCard).toBeDefined();

    expect(within(modelCard).getByText("Claude 3.7 Sonnet")).toBeDefined();
    expect(within(modelCard).getByText("38%")).toBeDefined();
    expect(within(modelCard).getByText("GPT-4o")).toBeDefined();
    expect(within(modelCard).getByText("32%")).toBeDefined();
    expect(within(modelCard).getByText("Gemini 3.8 Flash")).toBeDefined();
    expect(within(modelCard).getByText("18%")).toBeDefined();
    expect(within(modelCard).getByText("DeepSeek-R1")).toBeDefined();
    expect(within(modelCard).getByText("12%")).toBeDefined();
  });

  it("renders clean empty state for indexing pipeline when no jobs are active", () => {
    render(<TwinBrainTab />);
    expect(screen.getByTestId("indexing-jobs-table")).toBeDefined();
    expect(
      screen.getByText("0 pending jobs · No active memory ingestion in progress.")
    ).toBeDefined();
  });

  it("renders indexing pipeline table and triggers reindex for failed jobs when provided", async () => {
    const testJobs: IndexingJob[] = [
      {
        id: "job-1",
        tenant: "Tenant A",
        source: "Google Drive · Legal",
        progress: 74,
        status: "indexing",
      },
      {
        id: "job-2",
        tenant: "Tenant B",
        source: "Zendesk · Tickets",
        progress: 12,
        status: "failed",
      },
    ];

    render(<TwinBrainTab initialJobs={testJobs} />);

    expect(screen.getByTestId("indexing-jobs-table")).toBeDefined();
    expect(screen.getByText("Google Drive · Legal")).toBeDefined();
    expect(screen.getByText("Zendesk · Tickets")).toBeDefined();

    const reindexBtn = screen.getByTestId("reindex-btn");
    expect(reindexBtn).toBeDefined();

    fireEvent.click(reindexBtn);
    expect(screen.getByText(/Reindexing failed jobs.../i)).toBeDefined();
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
  it("renders fleet telemetry counters and deploy bar", () => {
    render(<TwinAgentFleetTab userRole="sales-rep" domain="sales" />);

    expect(screen.getByTestId("twin-agent-fleet-tab")).toBeDefined();
    expect(screen.getByTestId("fleet-deploy-bar")).toBeDefined();
    expect(screen.getByTestId("stat-running")).toBeDefined();
    expect(screen.getByTestId("stat-tasks")).toBeDefined();
    expect(screen.getByTestId("stat-queued")).toBeDefined();
    expect(screen.getByTestId("deploy-agent-btn")).toBeDefined();
  });

  it("renders role-gated agents for sales-rep without cross-domain leakage", () => {
    render(<TwinAgentFleetTab userRole="sales-rep" domain="sales" />);

    expect(screen.getByText(/Role-gated swarm active for sales-rep · sales/i)).toBeDefined();
    // Sales Twin is present
    expect(screen.getAllByText("Sales Twin").length).toBeGreaterThanOrEqual(1);

    // Cross-domain twins must NOT be present
    expect(screen.queryByText("CS Twin")).toBeNull();
    expect(screen.queryByText("Founder Twin")).toBeNull();
    expect(screen.queryByText("Engineering Twin")).toBeNull();
  });

  it("handles agent pause and deploy action toggles", async () => {
    render(<TwinAgentFleetTab userRole="sales-rep" domain="sales" />);

    // Find first agent action button (pause)
    const actionButtons = screen.getAllByTestId("agent-action-btn");
    expect(actionButtons.length).toBeGreaterThan(0);

    fireEvent.click(actionButtons[0]);

    // Click deploy agent button
    const deployBtn = screen.getByTestId("deploy-agent-btn");
    fireEvent.click(deployBtn);
    expect(screen.getByText("Deploying...")).toBeDefined();
  });

  it("renders worker nodes telemetry card", () => {
    render(<TwinAgentFleetTab userRole="sales-rep" domain="sales" />);

    const workerCard = screen.getByTestId("worker-nodes-card");
    expect(workerCard).toBeDefined();
    expect(within(workerCard).getByText("Worker nodes")).toBeDefined();
    expect(within(workerCard).getByText("wk-us-east-01")).toBeDefined();
    expect(within(workerCard).getByText("wk-us-west-01")).toBeDefined();
  });

  it("enforces Blank-First zero fabricated task counts and updates dynamically when domain changes", () => {
    const { rerender } = render(<TwinAgentFleetTab userRole="sales-rep" domain="sales" />);
    expect(screen.getByTestId("stat-tasks").textContent).toContain("0");
    expect(screen.getByTestId("stat-queued").textContent).toContain("0");
    expect(screen.getAllByText("Sales Twin").length).toBeGreaterThanOrEqual(1);

    rerender(<TwinAgentFleetTab userRole="csm" domain="account-success" />);
    expect(screen.queryByText("Sales Twin")).toBeNull();
    expect(screen.getAllByText("CS Twin").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Customer Intelligence Agent").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Renewal Forecaster").length).toBeGreaterThanOrEqual(1);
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
  it("renders clear queue state by default when proposals list is empty", () => {
    render(<TwinApprovalQueueTab autoDismissDelayMs={-1} />);

    expect(screen.getByTestId("queue-clear-state")).toBeDefined();
    expect(screen.getByText("Queue is clear")).toBeDefined();
    expect(screen.getByText(/Nothing waiting on your decision/i)).toBeDefined();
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

  it("handles approving a proposal with immediate visual feedback", () => {
    const onApprove = vi.fn();
    render(<TwinApprovalQueueTab initialProposals={TEST_PROPOSALS} autoDismissDelayMs={-1} onApprove={onApprove} />);

    const approveButtons = screen.getAllByTestId("approve-btn");
    fireEvent.click(approveButtons[0]);

    expect(onApprove).toHaveBeenCalledWith("gov-1041");
    expect(screen.getByTestId("decision-status-gov-1041")).toBeDefined();
    expect(screen.getByText("approved")).toBeDefined();
  });

  it("handles rejecting a proposal with immediate visual feedback", () => {
    const onReject = vi.fn();
    render(<TwinApprovalQueueTab initialProposals={TEST_PROPOSALS} autoDismissDelayMs={-1} onReject={onReject} />);

    const rejectButtons = screen.getAllByTestId("reject-btn");
    fireEvent.click(rejectButtons[1]); // gov-1040

    expect(onReject).toHaveBeenCalledWith("gov-1040");
    expect(screen.getByTestId("decision-status-gov-1040")).toBeDefined();
    expect(screen.getByText("rejected")).toBeDefined();
  });
});
