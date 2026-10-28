// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ResolvedWorkView } from "@spineworkspace/workbench-config";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
}));

vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: () => ({ user: { tenantId: "tenant-1", workspaceId: "workspace-1", userId: "user-a" } }),
}));
vi.mock("@/lib/workbench/governed-capability-flow", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/workbench/governed-capability-flow")>();
  const capabilities: never[] = [];
  return { ...actual, useActivatedCapabilities: () => ({ capabilities, loading: false, error: null, refetch: vi.fn() }) };
});

import { CanonicalOperationalView } from "./canonical-operational-view";
import type {
  AuthorizedSignal,
  AuthorizedSpineEntity,
  AuthorizedWorkbenchProvenance,
} from "./domain-view-shell";

const now = new Date("2026-09-16T12:00:00.000Z");
const hourMs = 60 * 60 * 1000;

function entity(overrides: Partial<AuthorizedSpineEntity> = {}): AuthorizedSpineEntity {
  return {
    id: "ent-1",
    entity_type: "renewal",
    name: "Acme Renewal",
    status: "open",
    metadata: {},
    tenant_id: "tenant-1",
    created_at: "2026-09-01T00:00:00.000Z",
    updated_at: "2026-09-15T00:00:00.000Z",
    ...overrides,
  };
}

function signal(overrides: Partial<AuthorizedSignal> = {}): AuthorizedSignal {
  return {
    id: "sig-1",
    type: "renewal_risk",
    severity: "high",
    entity_id: "ent-1",
    entity_type: "renewal",
    title: "Renewal at risk",
    description: "Health declining",
    data: {},
    created_at: "2026-09-15T00:00:00.000Z",
    acknowledged: false,
    ...overrides,
  };
}

function provenance(
  overrides: Partial<AuthorizedWorkbenchProvenance> = {}
): AuthorizedWorkbenchProvenance {
  return {
    spine_read_at: new Date(now.getTime() - 5 * 60_000).toISOString(),
    knowledge_read_at: new Date(now.getTime() - 5 * 60_000).toISOString(),
    signals_read_at: new Date(now.getTime() - 5 * 60_000).toISOString(),
    composed_at: new Date(now.getTime() - 60_000).toISOString(),
    projection_version: "1",
    source_tenants: ["tenant-1"],
    entity_counts: { renewal: 1 },
    signal_counts: { renewal_risk: 1 },
    knowledge_topics: 0,
    compose_duration_ms: 42,
    cache_hits: [],
    cache_misses: [],
    ...overrides,
  };
}

const readiness = {
  department: "account-success",
  overall_score: 62.4,
  overall_state: "seeded" as const,
  buckets: [],
  calculated_at: "2026-09-16T11:55:00.000Z",
};

const tableView: ResolvedWorkView = {
  id: "renewals",
  label: "Renewals",
  path: "renewals",
  kind: "table",
  entity: "renewal",
  description: "Renewal pipeline",
};

afterEach(() => { cleanup(); vi.restoreAllMocks(); });
const pending = (plans: any[] = [], entityId = "ent-1") => ({
  scope: { tenantId: "tenant-1", workspaceId: "workspace-1", principalId: "user-a" },
  activeContext: { viewId: "renewals", entityId }, plans, truncated: false,
});
const savedPlan = (extra: Record<string, unknown> = {}) => ({
  id: "saved-plan", capabilityId: "crm.account.update", provider: "salesforce", risk: "medium",
  status: "pending_approval", canApprove: true, canCancel: true,
  context: { viewId: "renewals", entityId: "ent-1" }, review: { description: "Saved business change" },
  expiresAt: new Date(Date.now() + 60000).toISOString(), ...extra,
});
const mountAction = () => render(<CanonicalOperationalView view={tableView}
  entities={[entity({ metadata: { capability_id: "crm.account.update" } })]} signals={[]}
  provenance={provenance()} now={now} selectedId="ent-1" onSelect={() => {}} />);
const readyReview = async () => {
  await waitFor(() => expect(screen.getByRole("button", { name: "Review plan" }).hasAttribute("disabled")).toBe(false));
  fireEvent.click(screen.getByRole("button", { name: "Review plan" }));
};

describe("CanonicalOperationalView", () => {
  it("renders the real readiness score and state — never a fabricated 100%", () => {
    render(
      <CanonicalOperationalView
        view={{ ...tableView, kind: "dashboard" }}
        entities={[entity()]}
        signals={[]}
        readiness={readiness}
        provenance={provenance()}
        now={now}
        selectedId={null}
        onSelect={() => {}}
      />
    );
    expect(screen.getByText("62%")).toBeTruthy();
    expect(screen.getByText("Seeded")).toBeTruthy();
    expect(screen.queryByText("100%")).toBeNull();
  });

  it("reports readiness as not-reported when the payload omits it", () => {
    render(
      <CanonicalOperationalView
        view={{ ...tableView, kind: "dashboard" }}
        entities={[]}
        signals={[]}
        now={now}
        selectedId={null}
        onSelect={() => {}}
      />
    );
    expect(screen.getByText("Not reported")).toBeTruthy();
  });

  it("flags stale source reads in the freshness strip", () => {
    render(
      <CanonicalOperationalView
        view={tableView}
        entities={[entity()]}
        signals={[]}
        provenance={provenance({
          spine_read_at: new Date(now.getTime() - 3 * hourMs).toISOString(),
        })}
        now={now}
        selectedId={null}
        onSelect={() => {}}
      />
    );
    const strip = screen.getByRole("status", { name: "Source freshness" });
    expect(strip.textContent).toContain("Stale sources");
    expect(strip.textContent).toContain("Spine: 3h ago (stale)");
  });

  it("shows per-entity signal badges in the table kind", () => {
    render(
      <CanonicalOperationalView
        view={tableView}
        entities={[entity(), entity({ id: "ent-2", name: "Beta Renewal" })]}
        signals={[signal(), signal({ id: "sig-2", severity: "medium" })]}
        provenance={provenance()}
        now={now}
        selectedId={null}
        onSelect={() => {}}
      />
    );
    const badge = screen.getByLabelText("2 signals, worst high");
    expect(badge).toBeTruthy();
  });

  it("shows per-entity signal badges in non-table kinds (feed)", () => {
    render(
      <CanonicalOperationalView
        view={{ ...tableView, kind: "feed" }}
        entities={[entity()]}
        signals={[signal()]}
        provenance={provenance()}
        now={now}
        selectedId={null}
        onSelect={() => {}}
      />
    );
    expect(screen.getByLabelText("1 signal, worst high")).toBeTruthy();
  });

  it("renders provenance source and confidence in the source column", () => {
    render(
      <CanonicalOperationalView
        view={tableView}
        entities={[
          entity({
            provenance: {
              source_tool_id: "sf",
              source_tool_name: "Salesforce",
              raw_id: "001ABC",
              synced_at: "2026-09-15T00:00:00.000Z",
              confidence: 0.87,
            },
          }),
        ]}
        signals={[]}
        provenance={provenance()}
        now={now}
        selectedId={null}
        onSelect={() => {}}
      />
    );
    expect(screen.getByText("Salesforce")).toBeTruthy();
    expect(screen.getByText("87% conf")).toBeTruthy();
  });

  it("derives extra table columns from dominant primitive metadata keys", () => {
    render(
      <CanonicalOperationalView
        view={tableView}
        entities={[
          entity({ metadata: { arr: 120000, region: "EMEA" } }),
          entity({ id: "ent-2", name: "Beta", metadata: { arr: 80000, region: "NA" } }),
        ]}
        signals={[]}
        provenance={provenance()}
        now={now}
        selectedId={null}
        onSelect={() => {}}
      />
    );
    expect(screen.getByText("Arr")).toBeTruthy();
    expect(screen.getByText("Region")).toBeTruthy();
    expect(screen.getByText("120,000")).toBeTruthy();
    expect(screen.getByText("EMEA")).toBeTruthy();
  });

  it("groups board columns by observed entity stages", () => {
    render(
      <CanonicalOperationalView
        view={{ ...tableView, kind: "board" }}
        entities={[
          entity({ metadata: { stage: "negotiation" } }),
          entity({ id: "ent-2", name: "Beta", metadata: { stage: "closed-won" } }),
        ]}
        signals={[]}
        provenance={provenance()}
        now={now}
        selectedId={null}
        onSelect={() => {}}
      />
    );
    expect(screen.getByText("Negotiation")).toBeTruthy();
    expect(screen.getByText("Closed Won")).toBeTruthy();
  });

  it("renders the segmented KPI pill bar and Hero Attention card with review actions", () => {
    render(
      <CanonicalOperationalView
        view={tableView}
        entities={[entity({ id: "ent-1", name: "Acme Renewal" })]}
        signals={[signal({ id: "sig-1", severity: "critical", entity_id: "ent-1" })]}
        readiness={readiness}
        provenance={provenance()}
        now={now}
        selectedId="ent-1"
        onSelect={() => {}}
      />
    );
    expect(screen.getByText(/Total Renewals/i)).toBeTruthy();
    expect(screen.getByText("Active In-Flight")).toBeTruthy();
    expect(screen.getByText("Critical Signals")).toBeTruthy();
    expect(screen.getByText("Readiness Index")).toBeTruthy();

    expect(screen.getByText("Review plan")).toBeTruthy();
    expect(screen.getByText("View evidence")).toBeTruthy();
  });

  it("locks Approved status badge and does not permit client selection of Approved or Executed", () => {
    render(
      <CanonicalOperationalView
        view={tableView}
        entities={[
          entity({ id: "ent-app", name: "Approved Contract", status: "approved" }),
          entity({ id: "ent-rev", name: "Review Contract", status: "open" }),
        ]}
        signals={[]}
        readiness={readiness}
        provenance={provenance()}
        now={now}
        selectedId="ent-app"
        onSelect={() => {}}
      />
    );

    // The approved entity renders as locked badge, not an interactive openable button
    expect(screen.getAllByText("Approved").length).toBeGreaterThanOrEqual(1);

    // Open status dropdown for the non-approved item
    const statusPill = screen.getByText("Needs your review");
    fireEvent.click(statusPill);

    // Dropdown MUST NOT offer Approved or Executed
    expect(screen.queryByRole("button", { name: /^Approved$/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /^Executed$/i })).toBeNull();
  });

  it("proposes capability, approves server-issued plan ID, and verifies reconciled closure upon Approve & Execute", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      const u = String(url);
      if (u.includes("/capability-plans?")) return Response.json(pending());
      if (u.includes("/invoke")) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              status: "pending_approval",
              plan: {
                id: "plan-canon-101",
                capabilityId: "crm.account.update",
                provider: "salesforce",
                risk: "medium",
                review: { recordId: "ent-1" },
              },
            }),
          json: async () => ({
            status: "pending_approval",
            plan: {
              id: "plan-canon-101",
              capabilityId: "crm.account.update",
              provider: "salesforce",
              risk: "medium",
              review: { recordId: "ent-1" },
            },
          }),
        } as Response;
      }
      if (u.includes("/capability-plans/plan-canon-101/approve")) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              status: "reconciled",
              reconciled: true,
              planId: "plan-canon-101",
              governed: { reconciliation_id: "REC-CANON-777", reconciliation_state: "reconciled" },
            }),
          json: async () => ({
            status: "reconciled",
            reconciled: true,
            planId: "plan-canon-101",
            governed: { reconciliation_id: "REC-CANON-777", reconciliation_state: "reconciled" },
          }),
        } as Response;
      }
      return { ok: false, status: 404, text: async () => "{}", json: async () => ({}) } as Response;
    });

    render(
      <CanonicalOperationalView
        view={tableView}
        entities={[entity({ id: "ent-1", name: "Acme Renewal", status: "open", metadata: { capability_id: "crm.account.update" } })]}
        signals={[]}
        readiness={readiness}
        provenance={provenance()}
        now={now}
        selectedId="ent-1"
        onSelect={() => {}}
      />
    );

    // Click "Review plan" to prepare plan and open review modal
    await readyReview();

    // Modal opens with server-issued plan and Approve & Execute Plan button
    await waitFor(() => {
      expect(screen.getByText("plan-canon-101")).toBeTruthy();
      expect(screen.getByRole("button", { name: "Approve & Execute Plan" })).toBeTruthy();
    });

    // Click "Approve & Execute Plan"
    fireEvent.click(screen.getByRole("button", { name: "Approve & Execute Plan" }));

    await waitFor(() => {
      expect(screen.getByText(/Reconciled and verified via Hermes execution plane\. Plan: plan-canon-101/i)).toBeTruthy();
      expect(screen.getByText(/Receipt: REC-CANON-777/i)).toBeTruthy();
    });

    // Server plan ID approved, distinct from ent-1
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/v1/workbench/capability-plans/plan-canon-101/approve"),
      expect.anything()
    );
  });

  it("proves canary execution probe via spine.proof.echo without mutating entity status", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      const u = String(url);
      if (u.includes("/capability-plans?")) return Response.json(pending());
      if (u.includes("/invoke")) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              status: "pending_approval",
              plan: {
                id: "plan-canary-canon-1",
                capabilityId: "spine.proof.echo",
                provider: "internal",
                risk: "low",
                review: {},
              },
            }),
          json: async () => ({
            status: "pending_approval",
            plan: {
              id: "plan-canary-canon-1",
              capabilityId: "spine.proof.echo",
              provider: "internal",
              risk: "low",
              review: {},
            },
          }),
        } as Response;
      }
      if (u.includes("/capability-plans/plan-canary-canon-1/approve")) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              status: "reconciled",
              reconciled: true,
              planId: "plan-canary-canon-1",
              governed: { reconciliation_id: "REC-CANARY-777", reconciliation_state: "reconciled" },
            }),
          json: async () => ({
            status: "reconciled",
            reconciled: true,
            planId: "plan-canary-canon-1",
            governed: { reconciliation_id: "REC-CANARY-777", reconciliation_state: "reconciled" },
          }),
        } as Response;
      }
      return { ok: false, status: 404, text: async () => "{}", json: async () => ({}) } as Response;
    });

    render(
      <CanonicalOperationalView
        view={tableView}
        entities={[entity({ id: "ent-1", name: "Acme Renewal", status: "open", metadata: { capability_id: "spine.proof.echo" } })]}
        signals={[]}
        readiness={readiness}
        provenance={provenance()}
        now={now}
        selectedId="ent-1"
        onSelect={() => {}}
      />
    );

    await readyReview();

    await waitFor(() => {
      expect(screen.getByText(/Canary Connectivity Verification/i)).toBeTruthy();
      expect(screen.getByRole("button", { name: "Execute Canary Probe" })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "Execute Canary Probe" }));

    await waitFor(() => {
      expect(screen.getByText(/Canary execution successfully verified and reconciled through Hermes/i)).toBeTruthy();
    });

    // Entity status remains open (not mutated to approved)
    expect(screen.getAllByText("Needs your review").length).toBeGreaterThan(0);
    expect(screen.queryByText("Approved")).toBeNull();
  });

  it("fails closed when entity has no registered capability", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");

    render(
      <CanonicalOperationalView
        view={tableView}
        entities={[entity({ id: "ent-unreg", name: "Unregistered Entity", status: "open" })]}
        signals={[]}
        readiness={readiness}
        provenance={provenance()}
        now={now}
        selectedId="ent-unreg"
        onSelect={() => {}}
      />
    );

    // Click "Review plan" to attempt action
    fireEvent.click(screen.getByText("Review plan"));

    // Honest fail-closed notice is displayed
    expect(
      screen.getByText(/No registered capability available for this entity.*Consequential action withheld/i)
    ).toBeTruthy();

    // No invoke dispatch occurred
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("restores the persisted review on reload without preparing or approving an action", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async () => Response.json(pending([savedPlan()])));
    const first = mountAction(); await readyReview();
    await screen.findByText("Saved business change");
    first.unmount(); mountAction(); await readyReview();
    await screen.findByText("Saved business change");
    expect(fetchMock.mock.calls).toHaveLength(2);
    expect(fetchMock.mock.calls.every(([url, init]) => String(url).includes("/capability-plans?") && init?.method === "GET")).toBe(true);
  });
  it.each(["acknowledged", "lost_response"])("re-reads authority after %s instead of offering approval again", async (outcome) => {
    let submitted = false;
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      if (String(url).includes("/approve")) {
        submitted = true;
        if (outcome === "lost_response") throw new Error("response lost after submit");
        return Response.json({ acknowledged: true, status: "accepted", reconciled: false });
      }
      return Response.json(pending([savedPlan(submitted ? { status: "verification_pending", canApprove: false, canCancel: false } : {})]));
    });
    mountAction(); await readyReview();
    fireEvent.click(await screen.findByRole("button", { name: "Approve & Execute Plan" }));
    await waitFor(() => expect(fetchMock.mock.calls.filter(([url]) => String(url).includes("/capability-plans?")).length).toBe(2));
    const verification = await screen.findByRole("button", { name: "Verification pending" });
    expect(verification.hasAttribute("disabled")).toBe(true);
    expect(screen.queryByRole("button", { name: "Approve & Execute Plan" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Cancel pending action" })).toBeNull();
    if (outcome === "lost_response") expect(screen.getAllByText(/Approval status could not be confirmed/).length).toBeGreaterThan(0);
    expect(fetchMock.mock.calls.filter(([url]) => String(url).includes("/approve"))).toHaveLength(1);
  });
  it("keeps review open with its error when cancellation is not confirmed, and closes only on confirmed cancellation", async () => {
    let cancelled = false, rejectCancel = true;
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      if (String(url).includes("/cancel")) {
        if (rejectCancel) return Response.json({ message: "Cannot cancel" }, { status: 409 });
        cancelled = true; return Response.json({ status: "cancelled", planId: "saved-plan" });
      }
      return Response.json(pending(cancelled ? [] : [savedPlan({ canApprove: false, canCancel: true })]));
    });
    mountAction(); await readyReview();
    fireEvent.click(await screen.findByRole("button", { name: "Cancel pending action" }));
    await screen.findByRole("alert");
    await screen.findByText("Saved business change");
    expect(screen.getByRole("button", { name: "Approve & Execute Plan" }).hasAttribute("disabled")).toBe(true);
    rejectCancel = false;
    fireEvent.click(screen.getByRole("button", { name: "Cancel pending action" }));
    await waitFor(() => expect(screen.queryByText("Saved business change")).toBeNull());
    expect(fetchMock.mock.calls.filter(([url]) => String(url).includes("/approve") || String(url).includes("/invoke"))).toHaveLength(0);
  });
  it("removes saved review data after permission loss on return", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async () => Response.json(pending([savedPlan()])));
    mountAction(); await readyReview(); await screen.findByText("Saved business change");
    fetchMock.mockImplementation(async () => Response.json({ error: "forbidden" }, { status: 403 }));
    window.dispatchEvent(new Event("focus"));
    await waitFor(() => expect(screen.queryByText("Saved business change")).toBeNull());
    expect(await screen.findByRole("button", { name: "Retry saved actions" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Approve & Execute Plan" })).toBeNull();
  });

});
