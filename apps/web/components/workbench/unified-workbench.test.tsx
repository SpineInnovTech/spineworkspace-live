// @vitest-environment jsdom
import { cleanup, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { UnifiedWorkbench } from "./unified-workbench";
import { resolveAuthorizedWorkbenchContext, isDomainPermitted } from "./registry/role-domain-resolver";
import WorkspaceWorkbenchPage from "@/app/workspace/workbench/page";
import { POST as handleTwinWorkPost } from "@/app/api/twin/work/route";

const mockAuthUserState = {
  user: {
    userId: "usr_alice_123",
    email: "alice@spineworkspace.com",
    name: "Alice CS Lead",
    tenantId: "spineworkspace",
    membershipRole: "member" as const,
    roles: ["Account Success Lead"],
    accessibleDomains: ["account_success"],
    workProfile: {
      role: "Account Success Lead",
      department: "Customer Success",
      domain: "account_success",
    },
  },
  status: "authenticated" as const,
  clearIdentity: vi.fn(),
  refreshIdentity: vi.fn(),
};

vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: () => mockAuthUserState,
}));

// The server page resolves request headers and a Gateway projection; tests
// exercise the client shell directly, so both resolve to empty local values.
vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
}));
vi.mock("@/lib/projection-route-loader", () => ({
  loadProjectionRoute: vi.fn(async () => ({
    status: "error" as const,
    message: "Gateway projection unavailable in tests",
  })),
}));

const TEST_RECORDS = [
  {
    id: "acc_acme_01",
    title: "Acme Corporation",
    type: "account",
    status: "active",
    stage: "90d Renewal",
    owner: "Customer Success",
    updated: "Just now",
    metric: "$1,250,000",
  },
];

const TEST_TWIN_STEPS = [
  {
    stepNumber: 1,
    id: "step-1",
    title: "Gather account telemetry & contractual context from Spine Fabric",
    assignedAgent: "context_assembly_agent" as const,
    status: "completed" as const,
  },
  {
    stepNumber: 2,
    id: "step-2",
    title: "Identify contract renewal risks & clause dependencies",
    assignedAgent: "triage_bot" as const,
    status: "completed" as const,
  },
  {
    stepNumber: 3,
    id: "step-3",
    title: "Prepare 24-Month renewal intervention proposal & update Canvas document",
    assignedAgent: "domain_specialist_agent" as const,
    status: "completed" as const,
  },
  {
    stepNumber: 4,
    id: "step-4",
    title: "Request human executive approval for Route B execution",
    assignedAgent: "spine_twin" as const,
    status: "awaiting_approval" as const,
    policyRef: "dec_approve_24m_renewal",
    actionRef: "crm.account.update",
  },
  {
    stepNumber: 5,
    id: "step-5",
    title: "Execute authorized contract signing & receipt chaining via Hermes",
    assignedAgent: "hermes_runtime" as const,
    status: "pending" as const,
    actionRef: "crm.deal.close",
  },
];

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

beforeEach(() => {
  global.fetch = vi.fn().mockImplementation((url: string) => {
    if (String(url).includes("/api/twin")) {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            success: true,
            action: "approve",
            executed: {
              receipt: "rcp_hermes_twin_verified_cz",
              status: "completed",
              complete: true,
              reconciliation: {
                state: "reconciled",
                matches: true,
              },
            },
          }),
      });
    }
    if (String(url).includes("/api/capability/verify-receipt")) {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            valid: true,
            receiptId: "rcp_hermes_twin_verified_cz",
            cryptographicallyVerified: true,
            algorithm: "HMAC-SHA256",
            verifiedAt: new Date().toISOString(),
          }),
      });
    }
    return Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ ok: true }),
    });
  });
});

afterEach(() => {
  cleanup();
  mockStorage.clear();
  vi.restoreAllMocks();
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

  it("authorizes Founder and BizOps to all 13 configured domains via verified authority", () => {
    const founderCtx = resolveAuthorizedWorkbenchContext({
      principalId: "usr_founder_01",
      role: "Founder & CEO",
      membershipRoleId: "owner",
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
      entitlements: ["role:bizops"],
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
        records={TEST_RECORDS}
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
    expect(screen.getByText("Spine Fabric: Standby")).toBeTruthy();
    expect(screen.queryByTestId("domain-switcher")).toBeNull();
  });

  it("shows domain switcher for Founder/BizOps with all 13 domains", () => {
    render(
      <UnifiedWorkbench
        userRole="Founder & CEO"
        userDepartment="Executive"
        membershipRoleId="owner"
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
    render(<UnifiedWorkbench records={TEST_RECORDS} />);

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
    render(<UnifiedWorkbench records={TEST_RECORDS} />);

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
      screen.getByText(/No records found in this view\./i)
    ).toBeTruthy();
    expect(screen.queryByText("$1,250,000")).toBeNull();
  });

  it("executes the full end-to-end loop: Workbench -> Contextual Ask Twin -> Hermes Governed Approval with cryptographic receipt -> Canvas -> Library", async () => {
    storageMap.set(
      "spineworkspace:workbench:twin:spineworkspace:usr_alice_123",
      JSON.stringify({ twinSteps: TEST_TWIN_STEPS })
    );

    render(<UnifiedWorkbench records={TEST_RECORDS} />);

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
    await waitFor(() => {
      expect(screen.getAllByText(/Receipt: rcp_hermes_twin_/i).length).toBeGreaterThanOrEqual(1);
    });
    expect(screen.getByText(/Hermes executed Route B writeback and signed cryptographic audit receipt/i)).toBeTruthy();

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
        records={TEST_RECORDS}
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
        membershipRoleId="owner"
        records={TEST_RECORDS}
      />
    );

    fireEvent.click(screen.getByTestId("surface-library"));
    expect(screen.getByText(/Showing 13 authorized templates/i)).toBeTruthy();
    expect(screen.getByText("Sales & Revenue Operating Shell")).toBeTruthy();
    expect(screen.getByText("Legal & Compliance Operating Shell")).toBeTruthy();
    expect(screen.getByText("Finance & Accounting Operating Shell")).toBeTruthy();
  });

  it("SURF-04: switches Canvas sub-modes (Document, Database, Graph) and triggers contextual Twin analysis", () => {
    render(<UnifiedWorkbench records={TEST_RECORDS} />);

    // Switch to S2 Canvas
    fireEvent.click(screen.getByTestId("surface-canvas"));
    expect(screen.getByTestId("canvas-workspace-surface")).toBeTruthy();

    // Switch between Document, Database, and Graph sub-modes
    const dbBtn = screen.getAllByRole("button", { name: /Database/i })[0];
    fireEvent.click(dbBtn);

    const graphBtn = screen.getByRole("button", { name: /^Graph$/i });
    fireEvent.click(graphBtn);

    const docBtn = screen.getAllByRole("button", { name: /Document/i })[0];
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

  it("SURF-03: preserves execution receipts and completed step state across cross-surface navigations", async () => {
    storageMap.set(
      "spineworkspace:workbench:twin:spineworkspace:usr_alice_123",
      JSON.stringify({ twinSteps: TEST_TWIN_STEPS })
    );

    render(<UnifiedWorkbench records={TEST_RECORDS} />);

    // 1. Navigate to S3 Spine Twin
    fireEvent.click(screen.getByTestId("surface-twin"));
    expect(screen.getByTestId("twin-work-surface")).toBeTruthy();

    // 2. Approve Step 4
    const approveBtn = screen.getByRole("button", { name: /Approve & Execute/i });
    fireEvent.click(approveBtn);

    // Receipt is generated
    await waitFor(() => {
      const receiptsBefore = screen.getAllByText(/Receipt: rcp_hermes_twin_/i);
      expect(receiptsBefore.length).toBeGreaterThanOrEqual(1);
    });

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
    expect(screen.getByText(/Hermes executed Route B writeback and signed cryptographic audit receipt/i)).toBeTruthy();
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

  it("SEC-01 / P0-1 / P0-2: prevents privilege escalation via URL parameter tampering or cosmetic role strings, locking verified members to single domain", async () => {
    // 1. Attacker attempts to escalate privileges via URL query parameters
    const page = await WorkspaceWorkbenchPage({
      searchParams: Promise.resolve({
        surface: "workbench",
        role: "Founder & CEO",
        domain: "executive",
      } as any),
    });

    render(page);

    // Verify page strictly ignores URL parameter tampering and defaults to authenticated member identity
    expect(screen.getByText("Single Domain Lock")).toBeTruthy();
    expect(screen.queryByTestId("domain-switcher")).toBeNull();
    expect(screen.getByText("Account Success Lead")).toBeTruthy();
    expect(screen.getAllByText("Customer Success").length).toBeGreaterThanOrEqual(1);

    // 2. Direct resolver evaluation: cosmetic string "Founder & CEO" without owner membership fails closed
    const tamperedContext = resolveAuthorizedWorkbenchContext({
      principalId: "usr_alice_123",
      role: "Founder & CEO", // Cosmetic string
      membershipRoleId: "member", // Real verified membership
      department: "Customer Success",
      entitlements: ["domain:account_success"],
    });

    expect(tamperedContext.domainAccessMode).toBe("single_domain");
    expect(tamperedContext.allowedDomainIds).toEqual(["founderops"]);
    expect(isDomainPermitted(tamperedContext, "founderops")).toBe(true);
    expect(isDomainPermitted(tamperedContext, "executive")).toBe(false);
    expect(isDomainPermitted(tamperedContext, "finance")).toBe(false);
    expect(isDomainPermitted(tamperedContext, "sales")).toBe(false);

    // 3. API route /api/twin/work fails closed with 403 on cross-tenant access violation
    const crossTenantReq = new NextRequest("http://localhost:3000/api/twin/work", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-tenant-id": "spineworkspace",
      },
      body: JSON.stringify({
        tenantId: "tenant_evil_corp",
        goal: { id: "g_1", title: "Malicious cross-tenant work" },
        steps: [],
      }),
    });

    const crossTenantRes = await handleTwinWorkPost(crossTenantReq);
    expect(crossTenantRes.status).toBe(403);
    const crossTenantJson = await crossTenantRes.json();
    expect(crossTenantJson.error).toBe("cross_tenant_access_denied");
  });
});
