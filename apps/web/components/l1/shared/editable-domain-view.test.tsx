// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import React from "react";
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

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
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
    fireEvent.click(screen.getByText(/New Invoice/i));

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
    expect(screen.getByText(/Tenant: tenant-corp-b/i)).toBeTruthy();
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

    // Click "Approve & Execute"
    const approveBtn = screen.getByRole("button", { name: /Approve & Execute/i });
    fireEvent.click(approveBtn);

    await waitFor(() => {
      // Must display honest failure message
      expect(
        screen.getByText(/Govern execution rejected|Hermes execution plane unreachable|Governance\/Hermes execution plane unreachable/i)
      ).toBeTruthy();
    });

    // Record MUST NOT be marked as Approved
    expect(screen.queryByText("Receipt:")).toBeNull();
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/v1/workbench/capabilities/spine.proof.echo/invoke"),
      expect.anything()
    );
  });

  it("proposes plan, approves distinct server-issued plan ID, and verifies reconciled closure", async () => {
    mockHydrationState = {
      data: {
        invoices: [
          {
            id: "INV-ATTN-2",
            name: "Approved Annual Contract",
            status: "Needs your review",
            metadata: { amount: "£5,000", owner: "Finance Lead", capability_id: "spine.proof.echo" },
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
          text: async () => JSON.stringify({ status: "pending_approval", plan: { id: "plan-gov-999" } }),
          json: async () => ({ status: "pending_approval", plan: { id: "plan-gov-999" } }),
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

    // Click "Approve & Execute"
    const approveBtn = screen.getByRole("button", { name: /Approve & Execute/i });
    fireEvent.click(approveBtn);

    await waitFor(() => {
      expect(screen.getByText(/Reconciled and verified via Hermes execution plane\. Plan: plan-gov-999/i)).toBeTruthy();
      expect(screen.getByText("Receipt: REC-GOV-987654")).toBeTruthy();
    });

    // Verify step 2 approved plan-gov-999, NOT record ID INV-ATTN-2
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/v1/workbench/capability-plans/plan-gov-999/approve"),
      expect.anything()
    );
  });

  it("does not mark record Approved when execution is only acknowledged but not reconciled", async () => {
    mockHydrationState = {
      data: {
        invoices: [
          {
            id: "INV-ATTN-3",
            name: "Pending Sync Invoice",
            status: "Needs your review",
            metadata: { amount: "£1,200", owner: "Finance Lead", capability_id: "spine.proof.echo" },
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
          text: async () => JSON.stringify({ status: "pending_approval", plan: { id: "plan-ack-456" } }),
          json: async () => ({ status: "pending_approval", plan: { id: "plan-ack-456" } }),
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

    const approveBtn = screen.getByRole("button", { name: /Approve & Execute/i });
    fireEvent.click(approveBtn);

    await waitFor(() => {
      expect(screen.getByText(/acknowledged by execution plane — verification pending readback reconciliation/i)).toBeTruthy();
    });

    // Record MUST NOT be marked Approved
    expect(screen.queryByText("Receipt: plan-ack-456")).toBeNull();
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

    // Click "Review plan" to open modal
    fireEvent.click(screen.getByText("Review plan"));

    // Modal indicates no capability registered
    expect(screen.getByText(/None registered \(Action withheld\)/i)).toBeTruthy();

    // All Approve & Execute buttons (hero card and review modal) are disabled
    const approveBtns = screen.getAllByRole("button", { name: /Approve & Execute/i });
    expect(approveBtns.length).toBeGreaterThan(0);
    approveBtns.forEach((btn) => {
      expect((btn as HTMLButtonElement).disabled).toBe(true);
    });

    // No invoke dispatch occurred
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
});
