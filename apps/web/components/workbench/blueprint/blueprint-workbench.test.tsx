// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { BlueprintWorkbench } from "./blueprint-workbench";
import { BlueprintModeBar } from "./blueprint-mode-bar";
import { AccountSuccessShell } from "./shells/account-success-shell";
import { FounderBizOpsShell } from "./shells/founder-bizops-shell";
import { SalesShell } from "./shells/sales-shell";
import { CanvasMode } from "./modes/canvas-mode";
import { GraphMode } from "./modes/graph-mode";
import { TwinMode } from "./modes/twin-mode";
import {
  createDefaultWorkSession,
  executeAndReconcileInterventionAsync,
  resumeWorkSessionAsync,
} from "./tenant-work-continuity";

const authState = vi.hoisted(() => ({
  tenantId: "cust_zero_tenant",
}));

// Mock auth hook and department provider
vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: () => ({
    user: {
      userId: "usr_test_1",
      name: "Nirmal",
      tenantId: authState.tenantId,
      roles: ["Account Success Lead"],
      workProfile: { role: "Account Success Lead", projectionId: "account-success" },
    },
    status: "authenticated",
  }),
}));

vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => ({
    department: { slug: "account-success", name: "Account Success" },
    profile: { projectionId: "account-success" },
  }),
}));

afterEach(() => {
  cleanup();
  authState.tenantId = "cust_zero_tenant";
  window.localStorage.clear();
});

describe("Blueprint Workbench Architecture", () => {
  it("renders the master Blueprint Mode Bar with all 8 modes", () => {
    const handleModeChange = vi.fn();
    const handleShellChange = vi.fn();

    render(
      <BlueprintModeBar
        activeMode="workbench"
        onModeChange={handleModeChange}
        activeShell="account-success"
        onShellChange={handleShellChange}
      />
    );

    expect(screen.getByTestId("mode-tab-workbench")).toBeDefined();
    expect(screen.getByTestId("mode-tab-canvas")).toBeDefined();
    expect(screen.getByTestId("mode-tab-table")).toBeDefined();
    expect(screen.getByTestId("mode-tab-graph")).toBeDefined();
    expect(screen.getByTestId("mode-tab-twin")).toBeDefined();
    expect(screen.getByTestId("mode-tab-documents")).toBeDefined();
    expect(screen.getByTestId("mode-tab-automations")).toBeDefined();
    expect(screen.getByTestId("mode-tab-analytics")).toBeDefined();

    fireEvent.click(screen.getByTestId("mode-tab-canvas"));
    expect(handleModeChange).toHaveBeenCalledWith("canvas");

    fireEvent.click(screen.getByTestId("mode-tab-graph"));
    expect(handleModeChange).toHaveBeenCalledWith("graph");

    fireEvent.click(screen.getByTestId("mode-tab-twin"));
    expect(handleModeChange).toHaveBeenCalledWith("twin");
  });

  describe("Shell 1: Regular User Workbench Shell (Account Success)", () => {
    it("renders the 4 canonical KPIs, Renewal Pipeline chart, My Accounts table, Top Renewal Risks, Spine Twin, and Active Work", () => {
      const handleOpenCanvas = vi.fn();
      render(<AccountSuccessShell onOpenCanvasForAccount={handleOpenCanvas} />);

      // Title & Subtitle
      expect(screen.getByText("Account Success Workbench")).toBeDefined();
      expect(screen.getByText("One role → One domain view → Personalized workbench")).toBeDefined();

      // 4 KPIs
      expect(screen.getByText("$12.4M")).toBeDefined();
      expect(screen.getByText("82")).toBeDefined();
      expect(screen.getByText("12")).toBeDefined();
      expect(screen.getByText("45")).toBeDefined();

      // Accounts Table
      expect(screen.getAllByText("Acme Corp").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Globex Corp").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Initech").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Umbrella Corp").length).toBeGreaterThan(0);

      // Click Action -> switches to Canvas
      const reviewBtn = screen.getByTestId("action-acc-acme");
      fireEvent.click(reviewBtn);
      expect(handleOpenCanvas).toHaveBeenCalledWith("Acme Corp");

      // Top Renewal Risks
      expect(screen.getByText("Top Renewal Risks")).toBeDefined();
      expect(screen.getByText("Globex Corporation")).toBeDefined();

      // Spine Twin Side Panel
      expect(screen.getByText("Spine Twin")).toBeDefined();
      expect(screen.getByText("Analyze renewal risks")).toBeDefined();

      // Active Work
      expect(screen.getByText("Context Assembly Agent")).toBeDefined();
      expect(screen.getByText("Analyzing 12 accounts")).toBeDefined();
    });
  });

  describe("Shell 2: Founder / Business Ops Workbench Shell", () => {
    it("renders organization-wide ARR, NRR, Pipeline, Active Projects, Company Performance, Key Priorities, and Cross-Domain Insights", () => {
      render(<FounderBizOpsShell />);

      expect(screen.getByText("Organization Workbench")).toBeDefined();
      expect(screen.getByText("All domains accessible → Cross-domain view → Organization workbench")).toBeDefined();

      expect(screen.getByText("$48.2M")).toBeDefined();
      expect(screen.getByText("92%")).toBeDefined();
      expect(screen.getByText("$8.4M")).toBeDefined();
      expect(screen.getByText("24")).toBeDefined();

      expect(screen.getByText("Company Performance")).toBeDefined();
      expect(screen.getByText("Key Priorities")).toBeDefined();
      expect(screen.getByText("1. Q4 Revenue Target")).toBeDefined();
      expect(screen.getByText("Cross-Domain Insights")).toBeDefined();
      expect(screen.getByText("Recent Cross-Domain Activity")).toBeDefined();
    });
  });

  describe("Shell 3: Sales User Workbench Shell", () => {
    it("renders Sales pipeline, Open Opps, Commitments, Win Rate, Pipeline by Stage, Top Opportunities, and Recent Opportunities", () => {
      render(<SalesShell />);

      expect(screen.getByText("Sales Workbench")).toBeDefined();
      expect(screen.getByText("One role → One domain view (Sales) → Personalized workbench")).toBeDefined();

      expect(screen.getByText("$8.4M")).toBeDefined();
      expect(screen.getByText("42")).toBeDefined();
      expect(screen.getByText("$2.1M")).toBeDefined();
      expect(screen.getByText("76%")).toBeDefined();

      expect(screen.getByText("Pipeline by Stage")).toBeDefined();
      expect(screen.getByText("Top Opportunities")).toBeDefined();
      expect(screen.getByText("Recent Opportunities")).toBeDefined();
      expect(screen.getByText("Today's Activities")).toBeDefined();
    });
  });

  describe("Mode 5: Canvas Mode", () => {
    it("renders Acme Corp Renewal Plan with Hero, Executive Summary callout, Account Details table with Review contract, and Renewal Timeline", () => {
      const handleOpenGraph = vi.fn();
      const handleOpenTwin = vi.fn();

      render(<CanvasMode onOpenGraph={handleOpenGraph} onOpenTwin={handleOpenTwin} />);

      expect(screen.getByText("Acme Corp — Renewal Plan")).toBeDefined();
      expect(screen.getByTestId("canvas-hero")).toBeDefined();
      expect(screen.getByText("Acme Corporation")).toBeDefined();

      // Executive Summary
      expect(screen.getByTestId("canvas-exec-summary")).toBeDefined();
      expect(
        screen.getByText(
          "Acme Corp is a strategic customer with $1.2M ARR and 82 health score. 3 renewal risks identified with recommended interventions."
        )
      ).toBeDefined();

      // Account Details table
      expect(screen.getByTestId("canvas-account-details")).toBeDefined();
      expect(screen.getByText("Sarah Chen")).toBeDefined();
      expect(screen.getByText("Michael Torres")).toBeDefined();
      expect(screen.getByText("Priya Desai")).toBeDefined();

      // Review contract button opens contract modal
      const reviewContractBtn = screen.getByTestId("btn-review-contract-c1");
      fireEvent.click(reviewContractBtn);
      expect(screen.getByText("Review Contract — Acme Corp")).toBeDefined();
      expect(screen.getByText("MSA-2024-ACME")).toBeDefined();

      // Renewal Timeline
      expect(screen.getByTestId("canvas-renewal-timeline")).toBeDefined();
      expect(screen.getByText("Contract Review")).toBeDefined();
      expect(screen.getByText("Customer Call")).toBeDefined();
      expect(screen.getByText("Proposal")).toBeDefined();
      expect(screen.getAllByText("Close").length).toBeGreaterThan(0);

      // Close the contract modal
      const closeButtons = screen.getAllByRole("button", { name: "Close" });
      fireEvent.click(closeButtons[0]);
    });
  });

  describe("Mode 6: Graph Mode", () => {
    it("renders interactive SVG Context Graph with Acme Corp hub, radial nodes, node inspector, and legend filters", () => {
      const handleOpenCanvas = vi.fn();
      render(<GraphMode onOpenCanvas={handleOpenCanvas} />);

      expect(screen.getByText("Acme Corp — Context Graph")).toBeDefined();
      expect(screen.getByTestId("context-graph-svg")).toBeDefined();
      expect(screen.getByTestId("node-hub")).toBeDefined();

      // Check node inspector defaults to Acme Corp hub
      expect(screen.getByTestId("node-inspector")).toBeDefined();
      expect(screen.getByText("Primary enterprise anchor customer with active multi-year contract and high strategic significance.")).toBeDefined();

      // Click Sarah Chen node -> updates inspector
      const sarahNode = screen.getByTestId("node-people");
      fireEvent.click(sarahNode);
      expect(screen.getByText("VP of Information Technology and executive sponsor for the SpineWorkspace deployment.")).toBeDefined();

      // Legend & Filters
      expect(screen.getByText("Legend & Filters")).toBeDefined();
    });
  });

  describe("Mode 7: Twin Mode (Full Workbench)", () => {
    it("renders Renewal Planning Active Work, 3/5 progress, checklist, Review Plan dialog, artifacts, and agent activity stream", () => {
      const handleOpenCanvas = vi.fn();
      render(<TwinMode onOpenCanvas={handleOpenCanvas} />);

      expect(screen.getByText("Renewal Planning — Active Work")).toBeDefined();
      expect(screen.getByText("Analyze renewal risks for Acme Corp and prepare an intervention plan.")).toBeDefined();
      expect(screen.getByText("3 / 5 completed (60%)")).toBeDefined();

      // Checklist steps
      expect(screen.getByText("Context collected from CRM, documents and tickets")).toBeDefined();
      expect(screen.getByText("Renewal risks analyzed")).toBeDefined();
      expect(screen.getByText("Expansion opportunities identified")).toBeDefined();
      expect(screen.getByText("Preparing intervention plan")).toBeDefined();
      expect(screen.getByText("Awaiting your review and approval")).toBeDefined();

      // Review Plan modal
      const reviewBtn = screen.getByTestId("btn-review-plan");
      fireEvent.click(reviewBtn);
      expect(screen.getByText("Governed Review: Renewal Plan Intervention")).toBeDefined();
      const cancelBtn = screen.getByRole("button", { name: "Cancel" });
      fireEvent.click(cancelBtn);

      // Artifacts
      expect(screen.getByText("Generated Artifacts")).toBeDefined();
      expect(screen.getByText("Renewal Analysis")).toBeDefined();
      expect(screen.getByText("Risk Assessment")).toBeDefined();

      // Agent Activity
      expect(screen.getByText("Agent Activity")).toBeDefined();
      expect(screen.getByText("Context Assembly Agent")).toBeDefined();
      expect(screen.getByText("Evaluation Agent")).toBeDefined();
    });

    it("switches across all 10 canonical My Twin sub-tabs (Workbench, Chat, Sessions & Projects, Agents, Plans & Goals, Context & Knowledge, Artifacts & Canvas, Memory & Continuity, Approvals & Execution, Settings)", () => {
      render(<TwinMode />);

      // Switch to OpenWebUI Chat tab
      fireEvent.click(screen.getByTestId("twin-tab-openwebui-chat"));
      expect(screen.getByTestId("openwebui-twin-surface")).toBeDefined();
      expect(screen.getByLabelText("Model / Host:")).toBeDefined();
      expect(screen.getByText("10 Connected Apps (Host + Spine)")).toBeDefined();
      expect(screen.getByText("Salesforce CRM")).toBeDefined();

      // Switch to Sessions & Projects tab (17 Twin Capabilities TWN-01..TWN-17)
      fireEvent.click(screen.getByTestId("twin-tab-sessions-projects"));
      expect(screen.getByTestId("twin-sessions-projects")).toBeDefined();
      expect(screen.getByText("17 / 17 Twin Capabilities Active")).toBeDefined();
      expect(screen.getByText("TWN-01")).toBeDefined();
      expect(screen.getByText("TWN-17")).toBeDefined();

      // Switch to Plans & Goals tab
      fireEvent.click(screen.getByTestId("twin-tab-plans-goals"));
      expect(screen.getByTestId("twin-plans-goals")).toBeDefined();

      // Switch to Context & Knowledge (Host Estate & Plugins) tab
      fireEvent.click(screen.getByTestId("twin-tab-host-estate"));
      expect(screen.getByText("10 / 10 Apps Accessible")).toBeDefined();
      expect(screen.getByText("ChatGPT Host")).toBeDefined();
      expect(screen.getByText("Claude Host (MCP)")).toBeDefined();
      expect(screen.getByText("Perplexity Host")).toBeDefined();
      expect(screen.getByText("Cloud / Kimi-K3 Runtime")).toBeDefined();

      // Switch to Artifacts & Canvas tab
      fireEvent.click(screen.getByTestId("twin-tab-artifacts-canvas"));
      expect(screen.getByTestId("twin-artifacts-canvas")).toBeDefined();

      // Switch to Settings (AI Models & Gateway) tab
      fireEvent.click(screen.getByTestId("twin-tab-ai-models"));
      expect(
        screen.getByText("Cloudflare Workers AI & Gateway Binding: moonshotai/kimi-k3")
      ).toBeDefined();
    });
  });

  describe("Master BlueprintWorkbench Integration", () => {
    it("mounts and switches between all modes dynamically", () => {
      render(<BlueprintWorkbench initialMode="workbench" />);

      // Starts in workbench shell
      expect(screen.getByTestId("account-success-shell")).toBeDefined();

      // Switch to Canvas Mode
      fireEvent.click(screen.getByTestId("mode-tab-canvas"));
      expect(screen.getByTestId("canvas-mode")).toBeDefined();

      // Switch to Graph Mode
      fireEvent.click(screen.getByTestId("mode-tab-graph"));
      expect(screen.getByTestId("graph-mode")).toBeDefined();

      // Switch to Twin Mode
      fireEvent.click(screen.getByTestId("mode-tab-twin"));
      expect(screen.getByTestId("twin-mode")).toBeDefined();

      // Switch to Table Mode
      fireEvent.click(screen.getByTestId("mode-tab-table"));
      expect(screen.getByTestId("table-mode")).toBeDefined();

      // Switch to Documents Mode
      fireEvent.click(screen.getByTestId("mode-tab-documents"));
      expect(screen.getByTestId("documents-mode")).toBeDefined();

      // Switch to Automations Mode
      fireEvent.click(screen.getByTestId("mode-tab-automations"));
      expect(screen.getByTestId("automations-mode")).toBeDefined();

      // Switch to Analytics Mode
      fireEvent.click(screen.getByTestId("mode-tab-analytics"));
      expect(screen.getByTestId("analytics-mode")).toBeDefined();
    });

    it("proves the 7-step Account Success renewal-risk journey: One Auth org resolution, connected account loading, synchronized modes (Table -> Graph -> Canvas -> Documents -> Twin), governed evidence retrieval & intervention proposal, Hermes execution & provider readback reconciliation, sign-out/sign-in continuity, and R20 cross-tenant denial", () => {
      // STEP 1: Sign in through One Auth and resolve the authorized organization and default account
      const { unmount } = render(<BlueprintWorkbench initialMode="table" />);
      expect(screen.getByTestId("resolved-tenant-org").textContent).toContain(
        "Spine InnovLabs (Customer Zero) (cust_zero_tenant)"
      );

      // STEP 2: Select an actual connected account (Globex Corporation, sf_acc_002_globex) in Table Mode
      fireEvent.click(screen.getByTestId("select-account-2"));
      expect(screen.getByTestId("table-active-account-badge").textContent).toContain(
        "Active Account: Globex Corporation"
      );
      expect(screen.getByTestId("active-account-context-pill").textContent).toContain(
        "sf_acc_002_globex"
      );

      // STEP 3: Switch between Table -> Graph -> Canvas -> Documents -> Twin while retaining Globex Corporation context
      fireEvent.click(screen.getByTestId("mode-tab-graph"));
      expect(screen.getByTestId("graph-account-title").textContent).toBe(
        "Globex Corporation — Context Graph"
      );

      fireEvent.click(screen.getByTestId("mode-tab-canvas"));
      expect(screen.getByTestId("canvas-account-title").textContent).toBe(
        "Globex Corporation — Renewal Plan"
      );
      expect(screen.getByTestId("canvas-exec-summary").textContent).toContain(
        "Globex Corporation ($950,000 ARR, Health 48 - At Risk)"
      );

      fireEvent.click(screen.getByTestId("mode-tab-documents"));
      expect(screen.getByTestId("documents-account-title").textContent).toContain(
        "Governed Documents & Contracts — Globex Corporation"
      );

      fireEvent.click(screen.getByTestId("mode-tab-twin"));
      expect(screen.getByTestId("twin-active-account-badge").textContent).toContain(
        "Active Account: Globex Corporation"
      );
      expect(screen.getByTestId("twin-work-goal").textContent).toBe(
        "Analyze renewal risks for Globex Corporation and prepare an intervention plan."
      );

      // STEP 4: Have Twin retrieve governed evidence, explain renewal risk, and propose an intervention
      expect(screen.getByTestId("twin-risk-explanation").textContent).toContain(
        "28% usage drop in Q3, 4 critical SLA tickets"
      );
      expect(screen.getByTestId("twin-proposed-intervention").textContent).toContain(
        "Dispatch executive sponsor recovery playbook"
      );

      // Also verify Context & Knowledge tab performs governed retrieval for Globex Corporation
      fireEvent.click(screen.getByTestId("twin-tab-host-estate"));
      expect(screen.getByTestId("twin-governed-retrieval-panel").textContent).toContain(
        "Governed Context Retrieval — Globex Corporation (sf_acc_002_globex)"
      );

      // STEP 5 & 6: Approve the proposed action in Approvals & Execution, dispatch via Hermes, verify against source provider, and obtain a reconciled receipt
      fireEvent.click(screen.getByTestId("twin-tab-capabilities-mcp"));
      expect(screen.getByTestId("twin-approvals-execution-pipeline").textContent).toContain(
        "Governed Approval, Hermes Dispatch & Provider Readback — Globex Corporation"
      );
      fireEvent.click(screen.getByTestId("btn-approve-dispatch-hermes"));

      const receiptEl = screen.getByTestId("approvals-reconciled-receipt");
      expect(receiptEl.textContent).toContain("rcpt_cust_zero_tenant_2_verified");
      expect(receiptEl.textContent).toContain("VERIFIED_IN_SOURCE_PROVIDER");
      expect(receiptEl.textContent).toContain("RECONCILED_AND_CANONICAL_UPDATED");
      expect(screen.getByTestId("context-bar-reconciled-badge").textContent).toContain(
        "rcpt_cust_zero_tenant_2_verified"
      );

      // STEP 7A: Simulate sign-out and sign-in for the same authorized tenant — work and reconciled receipt resume seamlessly
      unmount();
      const { unmount: unmountResumed } = render(
        <BlueprintWorkbench
          initialMode="twin"
          resumeWorkId="work_cust_zero_tenant_globex-corporation"
        />
      );
      expect(screen.getByTestId("twin-active-account-badge").textContent).toContain(
        "Active Account: Globex Corporation"
      );
      expect(screen.getByTestId("twin-reconciled-receipt").textContent).toContain(
        "rcpt_cust_zero_tenant_2_verified"
      );
      unmountResumed();

      // STEP 7B: Verify cross-tenant denial (Rule R20) when an unauthorized tenant attempts to resume the work session
      authState.tenantId = "tenant_intruder_999";
      render(
        <BlueprintWorkbench
          initialMode="twin"
          resumeWorkId="work_cust_zero_tenant_globex-corporation"
        />
      );
      const denialBanner = screen.getByTestId("cross-tenant-denial-banner");
      expect(denialBanner.textContent).toContain("CROSS_TENANT_ACCESS_DENIED");
      expect(denialBanner.textContent).toContain("tenant_intruder_999");
      expect(denialBanner.textContent).toContain("work_cust_zero_tenant_globex-corporation");
    });

    it("executes server-authoritative prepare -> execute -> verify-receipt -> twin/work traversal and enforces HTTP 403 cross-tenant denial", async () => {
      const fetchCalls: Array<{ url: string; method: string; tenantHeader: string | null }> = [];
      const originalFetch = globalThis.fetch;

      globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === "string" ? input : input.toString();
        const method = init?.method || "GET";
        const headers = (init?.headers as Record<string, string>) || {};
        const tenantHeader = headers["x-tenant-id"] || null;
        fetchCalls.push({ url, method, tenantHeader });

        if (url === "/api/capability/prepare") {
          return new Response(
            JSON.stringify({
              execution_plan: { id: "xpl_live_101" },
              governance_decision: { id: "gdc_live_101", decision: "approval_required" },
            }),
            { status: 201 }
          );
        }
        if (url === "/api/capability/execute") {
          return new Response(
            JSON.stringify({
              execution_id: "exe_live_101",
              receipt_id: "rcpt_live_101",
              token: "rcpt_live_101.sig_hmac",
              status: "reconciled",
            }),
            { status: 200 }
          );
        }
        if (url === "/api/capability/verify-receipt") {
          return new Response(
            JSON.stringify({
              valid: true,
              cryptographicallyVerified: true,
              reconciled: true,
            }),
            { status: 200 }
          );
        }
        if (url === "/api/twin/work" && method === "POST") {
          return new Response(JSON.stringify({ ok: true, work_id: "work_cust_zero_tenant_globex-corporation" }), {
            status: 200,
          });
        }
        if (url.startsWith("/api/twin/work?") && method === "GET") {
          if (tenantHeader === "tenant_intruder_999") {
            return new Response(
              JSON.stringify({
                error: "cross_tenant_access_denied",
                message: "Rule R20: Tenant scoping is mandatory.",
                ownerTenantId: "cust_zero_tenant",
              }),
              { status: 403 }
            );
          }
          return new Response(
            JSON.stringify({
              ok: true,
              tenantId: "cust_zero_tenant",
              active_work: {
                work_id: "work_cust_zero_tenant_globex-corporation",
                status: "completed",
                objective: "Globex renewal intervention",
                metadata: {
                  selectedAccount: "Globex Corporation",
                  activeMode: "twin",
                },
              },
            }),
            { status: 200 }
          );
        }
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      }) as typeof fetch;

      try {
        const session = createDefaultWorkSession("cust_zero_tenant", "Globex Corporation");
        const reconciled = await executeAndReconcileInterventionAsync(session, "Nirmal (Owner)");

        expect(reconciled.lifecycleStage).toBe("reconciled");
        expect(fetchCalls.map((c) => `${c.method} ${c.url}`)).toEqual([
          "POST /api/capability/prepare",
          "POST /api/capability/execute",
          "POST /api/capability/verify-receipt",
          "POST /api/twin/work",
        ]);

        // Authorized tenant resumes work from server
        const resumedOk = await resumeWorkSessionAsync(
          "work_cust_zero_tenant_globex-corporation",
          "cust_zero_tenant"
        );
        expect(resumedOk.ok).toBe(true);
        if (resumedOk.ok) {
          expect(resumedOk.session.selectedAccount).toBe("Globex Corporation");
        }

        // Foreign tenant receives server-side HTTP 403 CROSS_TENANT_ACCESS_DENIED
        const resumedDenied = await resumeWorkSessionAsync(
          "work_cust_zero_tenant_globex-corporation",
          "tenant_intruder_999"
        );
        expect(resumedDenied.ok).toBe(false);
        if (!resumedDenied.ok) {
          expect(resumedDenied.code).toBe("CROSS_TENANT_ACCESS_DENIED");
          expect(resumedDenied.requestingTenantId).toBe("tenant_intruder_999");
        }
      } finally {
        globalThis.fetch = originalFetch;
      }
    });
  });
});
