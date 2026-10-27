// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import React from "react";
import { CANONICAL_DOMAIN_SHELL_IDS } from "@spineworkspace/workbench-config";
import { EditableDomainView, CLIENT_EDITABLE_STATUSES } from "./editable-domain-view";

let mockHydrationState = {
  data: null as any,
  loading: false,
  error: null,
  status: {
    state: "live",
    message: "Ready",
    isPreview: false,
  },
};

let mockAuthUserState = {
  user: {
    userId: "usr-1",
    email: "test@spineworkspace.com",
    name: "Alex Admin",
    tenantId: "tenant-corp-a",
    tenantName: "Corp A",
    membershipRole: "admin",
    roles: ["admin"],
    workProfile: null,
    accessibleDomains: ["finance"],
  },
  status: "authenticated",
  clearIdentity: vi.fn(),
  refreshIdentity: vi.fn(),
};

vi.mock("@/components/core/hydration/use-hydrate-projection", () => ({
  useHydrateProjection: () => mockHydrationState,
}));

vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: () => mockAuthUserState,
}));

const navigation = vi.hoisted(() => ({ search: "" }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/workspace/work/account-success/cs-accounts",
  useSearchParams: () => new URLSearchParams(navigation.search),
  useRouter: () => ({
    push: vi.fn(),
    replace: (href: string) => { navigation.search = href.split("?")[1] ?? ""; },
    refresh: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
}));

let store: Record<string, string> = {};
const localStorageMock = {
  getItem: (key: string) => store[key] || null,
  setItem: (key: string, value: string) => {
    store[key] = value.toString();
  },
  removeItem: (key: string) => {
    delete store[key];
  },
  clear: () => {
    store = {};
  },
};
Object.defineProperty(window, "localStorage", { value: localStorageMock, configurable: true });

describe("EditableDomainView Canonical Invariants & Regression Suite", () => {
  beforeEach(() => {
    navigation.search = "";
    localStorageMock.clear();
    mockHydrationState = {
      data: null,
      loading: false,
      error: null,
      status: {
        state: "live",
        message: "Ready",
        isPreview: false,
      },
    };
    mockAuthUserState = {
      user: {
        userId: "usr-1",
        email: "test@spineworkspace.com",
        name: "Alex Admin",
        tenantId: "tenant-corp-a",
        tenantName: "Corp A",
        workspaceId: "ws-corp-a",
        membershipRole: "admin",
        roles: ["admin"],
        workProfile: null,
        accessibleDomains: ["finance"],
      },
      status: "authenticated",
      clearIdentity: vi.fn(),
      refreshIdentity: vi.fn(),
    };
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  // ---------------------------------------------------------------------------
  // 1. Hook Ordering Invariant Test
  // ---------------------------------------------------------------------------
  it("maintains unconditional hook order across hydration state transitions", () => {
    // 1. Render in loading state
    mockHydrationState = {
      data: null,
      loading: true,
      error: null,
      status: { state: "loading", message: "Loading", isPreview: false },
    };
    const { rerender } = render(
      <EditableDomainView
        domainId="finance"
        domainLabel="Finance & Billing"
        viewId="invoices"
        viewTitle="Invoices"
        viewDescription="Invoice monitoring"
      />
    );
    expect(screen.getByText(/Loading Invoices from Spine Context/i)).toBeTruthy();

    // 2. Transition to empty state (MUST NOT throw hook order mismatch)
    mockHydrationState = {
      data: null,
      loading: false,
      error: null,
      status: { state: "empty", message: "Empty", isPreview: false },
    };
    expect(() => {
      rerender(
        <EditableDomainView
          domainId="finance"
          domainLabel="Finance & Billing"
          viewId="invoices"
          viewTitle="Invoices"
          viewDescription="Invoice monitoring"
        />
      );
    }).not.toThrow();
    expect(screen.getByText(/No items in Invoices/i)).toBeTruthy();

    // 3. Transition to live state with entities (MUST NOT throw hook order mismatch)
    mockHydrationState = {
      data: {
        invoices: [
          {
            id: "INV-REAL-101",
            name: "Cloud Hosting Settlement",
            status: "Needs your review",
            metadata: { amount: "£12,000", owner: "Finance Lead" },
          },
        ],
        signals: [],
        summary: { totalEntities: 1, activeSignals: 0, readinessScore: 98 },
      },
      loading: false,
      error: null,
      status: { state: "live", message: "Live", isPreview: false },
    };
    expect(() => {
      rerender(
        <EditableDomainView
          domainId="finance"
          domainLabel="Finance & Billing"
          viewId="invoices"
          viewTitle="Invoices"
          viewDescription="Invoice monitoring"
        />
      );
    }).not.toThrow();
    expect(screen.getAllByText("Cloud Hosting Settlement").length).toBeGreaterThan(0);
  });

  // ---------------------------------------------------------------------------
  // 2. Tenant Boundary Isolation Test
  // ---------------------------------------------------------------------------
  it("enforces tenant-scoped localStorage keys and isolates drafts between tenants", () => {
    // Render under tenant-corp-a
    const { unmount } = render(
      <EditableDomainView
        domainId="finance"
        domainLabel="Finance & Billing"
        viewId="invoices"
        viewTitle="Invoices"
        viewDescription="Invoice monitoring"
      />
    );

    // Click "New Invoice" to open modal
    fireEvent.click(screen.getByRole("button", { name: "Create draft" }));

    // Fill in draft details
    fireEvent.change(screen.getByPlaceholderText(/Enter title\.\.\./i), {
      target: { value: "Tenant A Confidential Draft Invoice" },
    });
    fireEvent.click(screen.getByText("Save Local Draft"));

    // Verify localStorage key is scoped to tenant-corp-a and principal usr-1
    const expectedKeyA = "iw_draft_v1_tenant-corp-a_ws-corp-a_usr-1_finance_invoices";
    const storedA = localStorage.getItem(expectedKeyA);
    expect(storedA).toBeTruthy();
    expect(storedA).toContain("Tenant A Confidential Draft Invoice");

    // Verify unqualified global key was NEVER written
    expect(localStorage.getItem("iw_outbox_finance_invoices")).toBeNull();

    unmount();

    // Now switch user session to tenant-corp-b
    mockAuthUserState.user.tenantId = "tenant-corp-b";
    mockAuthUserState.user.tenantName = "Corp B";
    mockAuthUserState.user.workspaceId = "ws-corp-b";

    render(
      <EditableDomainView
        domainId="finance"
        domainLabel="Finance & Billing"
        viewId="invoices"
        viewTitle="Invoices"
        viewDescription="Invoice monitoring"
      />
    );

    // Verify Tenant A's draft is NOT visible in Tenant B's workspace!
    expect(screen.queryByText("Tenant A Confidential Draft Invoice")).toBeNull();
    expect(screen.getByRole("button", { name: "Create draft" })).toBeTruthy();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("does not persist or read drafts to anonymous storage slots when unauthenticated", () => {
    // Reset to unauthenticated
    mockAuthUserState = {
      user: null as any,
      status: "unauthenticated",
      clearIdentity: vi.fn(),
      refreshIdentity: vi.fn(),
    };

    render(
      <EditableDomainView
        domainId="finance"
        domainLabel="Finance & Billing"
        viewId="invoices"
        viewTitle="Invoices"
        viewDescription="Invoice monitoring"
      />
    );

    // Draft key must not be written to anonymous slot
    expect(localStorage.getItem("iw_draft_v1_anonymous_default_finance_invoices")).toBeNull();
    expect(localStorage.getItem("iw_draft_v1_null_default_null_finance_invoices")).toBeNull();

    // Restore authenticated state for subsequent tests
    mockAuthUserState = {
      user: {
        userId: "usr-1",
        email: "test@spineworkspace.com",
        name: "Alex Admin",
        tenantId: "tenant-corp-a",
        tenantName: "Corp A",
        membershipRole: "admin",
        roles: ["admin"],
        workProfile: null,
        accessibleDomains: ["finance"],
      },
      status: "authenticated",
      clearIdentity: vi.fn(),
      refreshIdentity: vi.fn(),
    };
  });

  // ---------------------------------------------------------------------------
  // 3. Governed State Machine & Client Dropdown Invariants
  // ---------------------------------------------------------------------------
  it("restricts client status dropdown to non-consequential states and locks Approved status", () => {
    mockHydrationState = {
      data: {
        invoices: [
          {
            id: "INV-DRAFT-1",
            name: "Supplier Invoice Q4",
            status: "In progress",
          },
          {
            id: "INV-APPROVED-1",
            name: "Already Approved Vendor Bill",
            status: "Approved",
          },
        ],
        signals: [],
      },
      loading: false,
      error: null,
      status: { state: "live", message: "Ready", isPreview: false },
    };

    render(
      <EditableDomainView
        domainId="finance"
        domainLabel="Finance"
        viewId="invoices"
        viewTitle="Invoices"
        viewDescription="Invoice testing"
      />
    );

    // Check status options in the dropdown for the in-progress record
    const statusSelect = screen.getByLabelText("Status for Supplier Invoice Q4") as HTMLSelectElement;
    expect(statusSelect).toBeTruthy();

    const optionValues = Array.from(statusSelect.options).map((opt) => opt.value);
    expect(optionValues).toContain("Needs your review");
    expect(optionValues).toContain("In progress");
    expect(optionValues).toContain("Blocked");
    expect(optionValues).toContain("Not started");

    // CRITICAL: Consequential states CANNOT be chosen from the client select
    expect(optionValues).not.toContain("Approved");
    expect(optionValues).not.toContain("Executed");
    expect(optionValues).not.toContain("Verified");

    // The already-approved record MUST render as a locked badge, not an editable select
    expect(screen.queryByLabelText("Status for Already Approved Vendor Bill")).toBeNull();
    expect(screen.getByText("Already Approved Vendor Bill")).toBeTruthy();
  });

  // ---------------------------------------------------------------------------
  // 4. Governed Execution Pipeline & Denial Handling
  // ---------------------------------------------------------------------------
  it("withholds status change to Approved when Hermes/Govern execution fails", async () => {
    mockHydrationState = {
      data: {
        invoices: [
          {
            id: "INV-ATTN-1",
            name: "Critical Infrastructure Commitment",
            status: "Needs your review",
            metadata: { amount: "£20,000", owner: "Finance Lead", capability_id: "spine.proof.echo" },
          },
        ],
        signals: [],
      },
      loading: false,
      error: null,
      status: { state: "live", message: "Ready", isPreview: false },
    };

    // Mock fetch to simulate gateway 503 rejection on proposal
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 503,
      text: async () => JSON.stringify({ error: "hermes_execution_plane_unreachable" }),
      json: async () => ({ error: "hermes_execution_plane_unreachable" }),
    } as Response);

    render(
      <EditableDomainView
        domainId="finance"
        domainLabel="Finance"
        viewId="invoices"
        viewTitle="Invoices"
        viewDescription="Invoice testing"
      />
    );

    // Click "Prepare Plan"
    const prepareBtn = screen.getByRole("button", { name: /Prepare Plan/i });
    fireEvent.click(prepareBtn);

    await waitFor(() => {
      // Must display honest failure message
      expect(
        screen.getByText(/Govern execution rejected|hermes_execution_plane_unreachable|Hermes execution plane unreachable|Governance\/Hermes execution plane unreachable/i)
      ).toBeTruthy();
    });

    // Record MUST NOT be marked as Approved
    expect(screen.queryByText("Receipt:")).toBeNull();
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/v1/workbench/capabilities/spine.proof.echo/invoke"),
      expect.anything()
    );
  });

  it("proves canary execution probe via spine.proof.echo without mutating business record status", async () => {
    mockHydrationState = {
      data: {
        invoices: [
          {
            id: "INV-ATTN-CANARY",
            name: "Audit Canary Invoice",
            status: "Needs your review",
            metadata: { amount: "£0", owner: "Finance Lead", capability_id: "spine.proof.echo" },
          },
        ],
        signals: [],
      },
      loading: false,
      error: null,
      status: { state: "live", message: "Ready", isPreview: false },
    };

    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      const u = String(url);
      if (u.includes("/invoke")) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              status: "pending_approval",
              plan: {
                id: "plan-canary-123",
                capabilityId: "spine.proof.echo",
                provider: "internal",
                risk: "low",
                review: { recordId: "INV-ATTN-CANARY" },
              },
            }),
          json: async () => ({
            status: "pending_approval",
            plan: {
              id: "plan-canary-123",
              capabilityId: "spine.proof.echo",
              provider: "internal",
              risk: "low",
              review: { recordId: "INV-ATTN-CANARY" },
            },
          }),
        } as Response;
      }
      if (u.includes("/capability-plans/plan-canary-123/approve")) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              status: "reconciled",
              reconciled: true,
              planId: "plan-canary-123",
              governed: { reconciliation_id: "REC-CANARY-888", reconciliation_state: "reconciled" },
            }),
          json: async () => ({
            status: "reconciled",
            reconciled: true,
            planId: "plan-canary-123",
            governed: { reconciliation_id: "REC-CANARY-888", reconciliation_state: "reconciled" },
          }),
        } as Response;
      }
      return { ok: false, status: 404, text: async () => "{}", json: async () => ({}) } as Response;
    });

    render(
      <EditableDomainView
        domainId="finance"
        domainLabel="Finance"
        viewId="invoices"
        viewTitle="Invoices"
        viewDescription="Invoice testing"
      />
    );

    // Step 1: Click "Prepare Plan"
    fireEvent.click(screen.getByRole("button", { name: /Prepare Plan/i }));

    // Review Modal opens with Canary notice and "Execute Canary Probe" button
    await waitFor(() => {
      expect(screen.getByText(/Canary Connectivity Verification/i)).toBeTruthy();
      expect(screen.getByRole("button", { name: "Execute Canary Probe" })).toBeTruthy();
    });

    // Step 2: Click "Execute Canary Probe"
    fireEvent.click(screen.getByRole("button", { name: "Execute Canary Probe" }));

    await waitFor(() => {
      expect(
        screen.getByText(/Canary execution successfully verified and reconciled through Hermes\. Plan: plan-canary-123 · Receipt: REC-CANARY-888 \(Business record status unchanged\)\./i)
      ).toBeTruthy();
    });

    // CRITICAL: Record status MUST NOT change to Approved, and no lock icon is rendered
    expect(screen.getByLabelText("Operational status selector")).toBeTruthy();
    expect((screen.getByLabelText("Operational status selector") as HTMLSelectElement).value).toBe("Needs your review");
  });

  it("executes authentic business capability plan, approves distinct server-issued plan ID, and verifies reconciled closure", async () => {
    mockHydrationState = {
      data: {
        invoices: [
          {
            id: "INV-ATTN-2",
            name: "Approved Annual Contract",
            status: "Needs your review",
            metadata: {
              amount: "£5,000",
              owner: "Finance Lead",
              capability_id: "finance.invoice.approve",
              account_id: "acc-999",
            },
          },
        ],
        signals: [],
      },
      loading: false,
      error: null,
      status: { state: "live", message: "Ready", isPreview: false },
    };

    // Mock fetch: step 1 proposes capability -> returns planId: "plan-gov-999" (distinct from record ID)
    // step 2 approves planId -> returns reconciled closure
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      const u = String(url);
      if (u.includes("/invoke")) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              status: "pending_approval",
              plan: {
                id: "plan-gov-999",
                capabilityId: "finance.invoice.approve",
                provider: "spine",
                risk: "medium",
                review: { recordId: "INV-ATTN-2" },
              },
            }),
          json: async () => ({
            status: "pending_approval",
            plan: {
              id: "plan-gov-999",
              capabilityId: "finance.invoice.approve",
              provider: "spine",
              risk: "medium",
              review: { recordId: "INV-ATTN-2" },
            },
          }),
        } as Response;
      }
      if (u.includes("/capability-plans/plan-gov-999/approve")) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              status: "reconciled",
              reconciled: true,
              planId: "plan-gov-999",
              governed: { reconciliation_id: "REC-GOV-987654", reconciliation_state: "reconciled" },
            }),
          json: async () => ({
            status: "reconciled",
            reconciled: true,
            planId: "plan-gov-999",
            governed: { reconciliation_id: "REC-GOV-987654", reconciliation_state: "reconciled" },
          }),
        } as Response;
      }
      return { ok: false, status: 404, text: async () => "{}", json: async () => ({}) } as Response;
    });

    render(
      <EditableDomainView
        domainId="finance"
        domainLabel="Finance"
        viewId="invoices"
        viewTitle="Invoices"
        viewDescription="Invoice testing"
      />
    );

    // Step 1: Click "Prepare Plan"
    fireEvent.click(screen.getByRole("button", { name: /Prepare Plan/i }));

    // Review Modal opens with plan details
    await waitFor(() => {
      expect(screen.getByText("plan-gov-999")).toBeTruthy();
      expect(screen.getByRole("button", { name: "Approve & Execute Plan" })).toBeTruthy();
    });

    // Step 2: Click "Approve & Execute Plan"
    fireEvent.click(screen.getByRole("button", { name: "Approve & Execute Plan" }));

    await waitFor(() => {
      expect(screen.getByText(/Reconciled and verified via Hermes execution plane\. Plan: plan-gov-999/i)).toBeTruthy();
      expect(screen.getByText(/Receipt: REC-GOV-987654/)).toBeTruthy();
    });

    // Verify step 2 approved plan-gov-999, NOT record ID INV-ATTN-2
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/v1/workbench/capability-plans/plan-gov-999/approve"),
      expect.anything()
    );

    // A receipt is feedback, never a local overlay on source-owned business status.
    expect((screen.getByLabelText("Operational status selector") as HTMLSelectElement).value).toBe("Needs your review");
    expect(JSON.stringify(store)).not.toContain("REC-GOV-987654");
  });

  it("does not mark record Approved when execution is only acknowledged but not reconciled", async () => {
    mockHydrationState = {
      data: {
        invoices: [
          {
            id: "INV-ATTN-3",
            name: "Pending Sync Invoice",
            status: "Needs your review",
            metadata: {
              amount: "£1,200",
              owner: "Finance Lead",
              capability_id: "crm.account.update",
              account_id: "acc-333",
            },
          },
        ],
        signals: [],
      },
      loading: false,
      error: null,
      status: { state: "live", message: "Ready", isPreview: false },
    };

    vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      const u = String(url);
      if (u.includes("/invoke")) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              status: "pending_approval",
              plan: {
                id: "plan-ack-456",
                capabilityId: "crm.account.update",
                provider: "salesforce",
                risk: "medium",
                review: { recordId: "INV-ATTN-3" },
              },
            }),
          json: async () => ({
            status: "pending_approval",
            plan: {
              id: "plan-ack-456",
              capabilityId: "crm.account.update",
              provider: "salesforce",
              risk: "medium",
              review: { recordId: "INV-ATTN-3" },
            },
          }),
        } as Response;
      }
      if (u.includes("/capability-plans/plan-ack-456/approve")) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              status: "acknowledged",
              acknowledged: true,
              reconciled: false,
              planId: "plan-ack-456",
            }),
          json: async () => ({
            status: "acknowledged",
            acknowledged: true,
            reconciled: false,
            planId: "plan-ack-456",
          }),
        } as Response;
      }
      return { ok: false, status: 404, text: async () => "{}", json: async () => ({}) } as Response;
    });

    render(
      <EditableDomainView
        domainId="finance"
        domainLabel="Finance"
        viewId="invoices"
        viewTitle="Invoices"
        viewDescription="Invoice testing"
      />
    );

    // Step 1: Click "Prepare Plan"
    fireEvent.click(screen.getByRole("button", { name: /Prepare Plan/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Approve & Execute Plan" })).toBeTruthy();
    });

    // Step 2: Click "Approve & Execute Plan"
    fireEvent.click(screen.getByRole("button", { name: "Approve & Execute Plan" }));

    await waitFor(() => {
      expect(screen.getByText(/acknowledged by Hermes execution plane — verification pending readback reconciliation/i)).toBeTruthy();
    });

    // Record MUST NOT be marked Approved
    expect(screen.queryByText("Receipt: plan-ack-456")).toBeNull();
    expect(screen.getByLabelText("Operational status selector")).toBeTruthy();
    expect((screen.getByLabelText("Operational status selector") as HTMLSelectElement).value).toBe("Needs your review");
  });

  it("fails closed when required capability inputs are missing", async () => {
    mockHydrationState = {
      data: {
        invoices: [
          {
            id: "INV-ATTN-JIRA",
            title: "",
            name: "",
            status: "Needs your review",
            metadata: {
              capability_id: "jira.issue.create",
            },
          },
        ],
        signals: [],
      },
      loading: false,
      error: null,
      status: { state: "live", message: "Ready", isPreview: false },
    };

    const fetchMock = vi.spyOn(globalThis, "fetch");

    render(
      <EditableDomainView
        domainId="finance"
        domainLabel="Finance"
        viewId="invoices"
        viewTitle="Invoices"
        viewDescription="Invoice testing"
      />
    );

    // Click "Review plan"
    fireEvent.click(screen.getByText("Review plan"));

    // Validation fails closed with informative error
    await waitFor(() => {
      expect(screen.getAllByText(/requires a valid uppercase project key/i).length).toBeGreaterThan(0);
    });

    // No network invoke request occurred
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fails closed when record has no registered capability", async () => {
    mockHydrationState = {
      data: {
        invoices: [
          {
            id: "INV-ATTN-4",
            name: "Unregistered Action Invoice",
            status: "Needs your review",
            metadata: { amount: "£3,500", owner: "Finance Lead" },
          },
        ],
        signals: [],
      },
      loading: false,
      error: null,
      status: { state: "live", message: "Ready", isPreview: false },
    };

    const fetchMock = vi.spyOn(globalThis, "fetch");

    render(
      <EditableDomainView
        domainId="finance"
        domainLabel="Finance"
        viewId="invoices"
        viewTitle="Invoices"
        viewDescription="Invoice testing"
      />
    );

    // Prepare Plan button is disabled
    const prepareBtn = screen.getByRole("button", { name: /Prepare Plan/i }) as HTMLButtonElement;
    expect(prepareBtn.disabled).toBe(true);

    // Click "Review plan" to attempt action
    fireEvent.click(screen.getByText("Review plan"));

    // Honest fail-closed notice is displayed
    expect(
      screen.getByText(/No (registered|activated) capability available for this record.*Consequential action withheld/i)
    ).toBeTruthy();

    // No invoke dispatch occurred
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("enforces that an invoice cannot be marked approved by a CRM update or canary probe", async () => {
    mockHydrationState = {
      data: {
        invoices: [
          {
            id: "INV-CANARY-1",
            name: "Audit Invoice",
            status: "Needs your review",
            metadata: {
              amount: "£9,000",
              owner: "Finance Lead",
              capability_id: "crm.account.update",
            },
          },
        ],
        signals: [],
      },
      loading: false,
      error: null,
      status: { state: "live", message: "Ready", isPreview: false },
    };

    vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      const u = String(url);
      if (u.includes("/invoke")) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              status: "pending_approval",
              plan: {
                id: "plan-crm-on-inv",
                capabilityId: "crm.account.update",
                provider: "salesforce",
                risk: "low",
                review: { recordId: "INV-CANARY-1" },
              },
            }),
          json: async () => ({
            status: "pending_approval",
            plan: {
              id: "plan-crm-on-inv",
              capabilityId: "crm.account.update",
              provider: "salesforce",
              risk: "low",
              review: { recordId: "INV-CANARY-1" },
            },
          }),
        } as Response;
      }
      if (u.includes("/capability-plans/plan-crm-on-inv/approve")) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              status: "reconciled",
              reconciled: true,
              planId: "plan-crm-on-inv",
              governed: { reconciliation_id: "REC-CRM-12345", reconciliation_state: "reconciled" },
            }),
          json: async () => ({
            status: "reconciled",
            reconciled: true,
            planId: "plan-crm-on-inv",
            governed: { reconciliation_id: "REC-CRM-12345", reconciliation_state: "reconciled" },
          }),
        } as Response;
      }
      return { ok: false, status: 404, text: async () => "{}", json: async () => ({}) } as Response;
    });

    render(
      <EditableDomainView
        domainId="finance"
        domainLabel="Finance"
        viewId="invoices"
        viewTitle="Invoices"
        viewDescription="Invoice testing"
      />
    );

    // Prepare and approve plan
    fireEvent.click(screen.getByRole("button", { name: /Prepare Plan/i }));
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Approve & Execute Plan" })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "Approve & Execute Plan" }));

    // Reconciled side effect recorded, but invoice status must NEVER be marked Approved
    await waitFor(() => {
      expect(screen.getByText(/reconciled.*status preserved/i)).toBeTruthy();
    });

    // The status selector is still active and status remains "Needs your review"
    expect(screen.getByLabelText("Operational status selector")).toBeTruthy();
    expect((screen.getByLabelText("Operational status selector") as HTMLSelectElement).value).toBe("Needs your review");
  });

  it("fails closed when plan target ID does not match current record (strict planTargetId binding)", async () => {
    mockHydrationState = {
      data: {
        invoices: [
          {
            id: "INV-TARGET-A",
            name: "Invoice A",
            status: "Needs your review",
            metadata: {
              amount: "£1,000",
              capability_id: "finance.invoice.approve",
            },
          },
          {
            id: "INV-TARGET-B",
            name: "Invoice B",
            status: "Needs your review",
            metadata: {
              amount: "£2,000",
              capability_id: "finance.invoice.approve",
            },
          },
        ],
        signals: [],
      },
      loading: false,
      error: null,
      status: { state: "live", message: "Ready", isPreview: false },
    };

    vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      const u = String(url);
      if (u.includes("/invoke")) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              status: "pending_approval",
              plan: {
                id: "plan-target-a",
                capabilityId: "finance.invoice.approve",
                provider: "spine",
                risk: "low",
                review: { recordId: "INV-TARGET-A" },
              },
            }),
          json: async () => ({
            status: "pending_approval",
            plan: {
              id: "plan-target-a",
              capabilityId: "finance.invoice.approve",
              provider: "spine",
              risk: "low",
              review: { recordId: "INV-TARGET-A" },
            },
          }),
        } as Response;
      }
      return { ok: false, status: 404, text: async () => "{}", json: async () => ({}) } as Response;
    });

    const view = render(
      <EditableDomainView
        domainId="finance"
        domainLabel="Finance"
        viewId="invoices"
        viewTitle="Invoices"
        viewDescription="Invoice testing"
      />
    );

    // Prepare plan for Invoice A
    fireEvent.click(screen.getByRole("button", { name: /Prepare Plan/i }));
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Approve & Execute Plan" })).toBeTruthy();
    });

    // User switches selection to Invoice B in the background table
    fireEvent.click(screen.getByText("Invoice B"));
    view.rerender(<EditableDomainView domainId="finance" domainLabel="Finance" viewId="invoices" viewTitle="Invoices" viewDescription="Invoice testing" />);

    // Attempting to approve plan-target-a now against Invoice B fails closed
    fireEvent.click(screen.getByRole("button", { name: "Approve & Execute Plan" }));

    await waitFor(() => {
      expect(screen.getByText(/Plan target mismatch.*Consequential action withheld/i)).toBeTruthy();
    });
  });

  it("fails closed when capability is unactivated or unauthorized, never reaching Hermes or provider", async () => {
    mockHydrationState = {
      data: {
        invoices: [
          {
            id: "INV-UNAUTHORIZED-1",
            name: "Restricted Foreign Action",
            status: "Needs your review",
            metadata: {
              capability_id: "unauthorized.foreign.operation",
            },
          },
        ],
        signals: [],
      },
      loading: false,
      error: null,
      status: { state: "live", message: "Ready", isPreview: false },
    };

    const fetchMock = vi.spyOn(globalThis, "fetch");

    render(
      <EditableDomainView
        domainId="finance"
        domainLabel="Finance"
        viewId="invoices"
        viewTitle="Invoices"
        viewDescription="Invoice testing"
      />
    );

    // Attempt to review plan
    fireEvent.click(screen.getByText("Review plan"));

    // Withheld and never sent over the wire
    expect(screen.getByText(/Consequential action withheld/i)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  // ---------------------------------------------------------------------------
  // 5. Truthful Evidence & Zero Fabricated Provenance
  // ---------------------------------------------------------------------------
  it("renders honest evidence modal and never fabricates confidence scores", () => {
    mockHydrationState = {
      data: {
        invoices: [
          {
            id: "INV-PLAIN-1",
            name: "Simple Unsynced Bill",
            status: "Needs your review",
          },
        ],
        signals: [],
      },
      loading: false,
      error: null,
      status: { state: "live", message: "Ready", isPreview: false },
    };

    render(
      <EditableDomainView
        domainId="finance"
        domainLabel="Finance"
        viewId="invoices"
        viewTitle="Invoices"
        viewDescription="Invoice testing"
      />
    );

    // Open evidence modal
    fireEvent.click(screen.getByText("View evidence"));

    // Verify honest message
    expect(screen.getByText("No external lineage recorded")).toBeTruthy();

    // Verify zero fabricated claims
    expect(screen.queryByText(/confidence: 0\.94/i)).toBeNull();
    expect(screen.queryByText(/correlated across 3 source events/i)).toBeNull();
    expect(screen.queryByText(/Hermes execution plane/i)).toBeNull();
  });

  // ---------------------------------------------------------------------------
  // 5. Blank-First Workspace & Structured Context Slots (Milestone M3)
  // ---------------------------------------------------------------------------
  it("keeps unresolved urgent signals visible even without records", () => {
    mockHydrationState.data = { signals: [
      { id: "open", severity: "high", acknowledged: false },
      { id: "done", severity: "critical", acknowledged: true },
    ] };
    render(<EditableDomainView domainId="finance" domainLabel="Finance" viewId="invoices" viewTitle="Invoices" />);
    expect(screen.getByRole("status").textContent).toContain("1 signal needs attention");
    expect(screen.getByRole("link", { name: "Review signals" }).getAttribute("href")).toBe("/workspace/inbox");
    expect(screen.queryByRole("table")).toBeNull();
  });

  it.each(CANONICAL_DOMAIN_SHELL_IDS)("keeps %s empty workspace focused on one local draft action", (domainId) => {
    mockHydrationState = {
      data: null, loading: false, error: null,
      status: { state: "empty", message: "Ready", isPreview: false },
    };
    render(<EditableDomainView domainId={domainId} domainLabel={domainId} viewId="at-risk" viewTitle="At-Risk Accounts" viewDescription="Triage accounts at risk of churn" />);
    expect(screen.getByText("No items in At-Risk Accounts")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Create draft" })).toBeTruthy();
    const context = screen.getByText("Workspace context").closest("details");
    expect(context?.open).toBe(false);
    expect(screen.queryByRole("table")).toBeNull();
    expect(screen.queryByRole("button", { name: /Attach Evidence/i })).toBeNull();
    expect(screen.queryByText("Enforced")).toBeNull();
    expect(screen.queryByText("0 pending proposals")).toBeNull();
    fireEvent.click(screen.getByText("Workspace context"));
    expect(screen.getByTestId("context-slot-goal")).toBeTruthy();
    expect(screen.getByTestId("context-slot-evidence")).toBeTruthy();
    expect(screen.getByTestId("context-slot-control")).toBeTruthy();
  });
  it("scopes drafts to the authorized selected route rather than a donor's hardcoded view", () => {
    mockHydrationState.data = {
      projectionId: "revops", activeViewId: "territories", selectedRecords: [],
      workbench: { tenant_id: "tenant-projection", workspace_id: "ws-projection", profile: { dimensions: { principalId: "verified-principal" } } },
      signals: [],
    };
    const props = { domainId: "sales", domainLabel: "Revenue Operations", viewId: "overview", viewTitle: "Territories", viewDescription: "Territory work" };
    const { rerender } = render(<EditableDomainView {...props} />);
    fireEvent.click(screen.getByText("Create draft"));
    fireEvent.change(screen.getByPlaceholderText(/Enter title\.\.\./i), { target: { value: "Scoped territory draft" } });
    fireEvent.click(screen.getByText("Save Local Draft"));
    expect(localStorage.getItem("iw_draft_v1_tenant-projection_ws-projection_verified-principal_revops_territories")).toContain("Scoped territory draft");
    expect(localStorage.getItem("iw_draft_v1_tenant-corp-a_ws-corp-a_usr-1_sales_overview")).toBeNull();
    mockHydrationState.data = { ...mockHydrationState.data, activeViewId: "quota" };
    rerender(<EditableDomainView {...props} />);
    expect(screen.queryByText("Scoped territory draft")).toBeNull();
  });

  it("does not render unrelated entities when the selected view has an empty collection", () => {
    mockHydrationState.data = { activeViewId: "invoices", selectedRecords: [], contacts: [{ id: "contact-1", name: "Unrelated contact" }], signals: [] };
    render(<EditableDomainView domainId="finance" domainLabel="Finance" viewId="overview" viewTitle="Invoices" viewDescription="Invoice work" />);
    expect(screen.queryByText("Unrelated contact")).toBeNull();
    expect(screen.getByText(/No items in Invoices/i)).toBeTruthy();
  });

  it("shows the URL-selected live record and preserves mode, scope and Work context when selecting another", () => {
    navigation.search = "entityId=inv-b&mode=workbench&scope=team&team=team-a&work=work-1";
    mockHydrationState.data = { selectedRecords: [
      { id: "inv-a", name: "Invoice A", entity_type: "invoice" },
      { id: "inv-b", name: "Invoice B", entity_type: "invoice" },
    ], signals: [] };
    const props = { domainId: "finance", domainLabel: "Finance", viewId: "invoices", viewTitle: "Invoices", viewDescription: "Invoices" };
    const { rerender } = render(<EditableDomainView {...props} />);
    expect(screen.getByRole("heading", { name: "Invoice B" })).toBeTruthy();
    fireEvent.click(screen.getByText("Invoice A"));
    expect(navigation.search).toBe("mode=workbench&scope=team&team=team-a&work=work-1&entity=inv-a");
    // The navigation mock synchronously delivers the new URL; the selected row remains authorized.
    expect(screen.getByRole("heading", { name: "Invoice A" })).toBeTruthy();
    navigation.search = "entity=inv-a&mode=table";
    rerender(<EditableDomainView {...props} />);
    expect(screen.getByRole("heading", { name: "Invoice A" })).toBeTruthy();
  });

  it("never substitutes the first row for a missing canonical selected entity", () => {
    navigation.search = "entity=not-in-slice";
    mockHydrationState.data = { selectedRecords: [{ id: "inv-a", name: "Invoice A" }], signals: [] };
    render(<EditableDomainView domainId="finance" domainLabel="Finance" viewId="invoices" viewTitle="Invoices" viewDescription="Invoices" />);
    expect(screen.queryByRole("heading", { name: "Invoice A" })).toBeNull();
  });

  it("ignores legacy persisted reconciled rows instead of overriding fresh server state", () => {
    store["iw_draft_v1_tenant-corp-a_ws-corp-a_usr-1_finance_invoices"] = JSON.stringify([
      { id: "inv-a", title: "Old approved overlay", status: "Approved", isDraft: false },
    ]);
    mockHydrationState.data = { selectedRecords: [{ id: "inv-a", name: "Current server invoice", status: "Blocked" }], signals: [] };
    render(<EditableDomainView domainId="finance" domainLabel="Finance" viewId="invoices" viewTitle="Invoices" viewDescription="Invoices" />);
    expect(screen.queryByText("Old approved overlay")).toBeNull();
    expect((screen.getByLabelText("Operational status selector") as HTMLSelectElement).value).toBe("Blocked");
  });

});
