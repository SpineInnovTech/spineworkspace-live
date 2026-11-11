// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { RoleWorkbenchSurface } from "./role-workbench-surface";
import type { AuthorizedWorkbenchContext } from "@spineworkspace/contracts";
import type { ProjectionRecord } from "@/components/projections/projection-surfaces";

afterEach(cleanup);

vi.mock("@/components/l1/domain-view-runtime-registry", () => ({
  getRuntimeDomainView: () => () => <div data-testid="l1-domain-view">Mock L1 Domain View</div>,
}));

vi.mock("@/lib/hooks/use-goals-context", () => ({
  useGoalsContext: () => ({ status: "idle" }),
}));

const mockContext: AuthorizedWorkbenchContext = {
  principalId: "usr_alice",
  role: "Account Success Lead",
  department: "Customer Success",
  tenantId: "spineworkspace",
  membershipRoleId: "member",
  domainAccessMode: "single_domain",
  assignedDomains: ["account_success"],
  primaryDomainId: "account_success",
  entitlements: ["role:account_success_lead"],
};

const mockFounderContext: AuthorizedWorkbenchContext = {
  ...mockContext,
  role: "Founder",
  department: "Executive",
  domainAccessMode: "all_domains",
  assignedDomains: ["account_success", "sales", "finance", "bizops", "engineering"],
};

const mockRecords: ProjectionRecord[] = [
  {
    id: "rec_acme_1",
    title: "Acme Corporation",
    metric: "$240,000",
    stage: "Health 94",
    status: "Active Renewal",
    type: "account",
  },
];

describe("RoleWorkbenchSurface - Domain View Porting & Human Surface", () => {
  it("renders the active domain header, KPIs, and live Spine Fabric records", () => {
    render(
      <RoleWorkbenchSurface
        authorizedContext={mockContext}
        currentDomainId="account_success"
        records={mockRecords}
      />
    );

    expect(screen.getByTestId("role-workbench-surface")).toBeTruthy();
    expect(screen.getByText("Account Success")).toBeTruthy();
    expect(screen.getByText("Customer Success · Role-aware view")).toBeTruthy();
    expect(screen.getByText("Acme Corporation")).toBeTruthy();
    expect(screen.getByText("$240,000")).toBeTruthy();
    expect(screen.getByText("Health 94")).toBeTruthy();
  });

  it("dynamically mounts the L1 domain view and lists available subviews", () => {
    render(
      <RoleWorkbenchSurface
        authorizedContext={mockContext}
        currentDomainId="account_success"
        records={mockRecords}
      />
    );

    // L1 Domain view is mounted
    expect(screen.getByTestId("l1-domain-view")).toBeTruthy();
    expect(screen.getByText("Mock L1 Domain View")).toBeTruthy();

    // Available subviews from manifest are rendered
    expect(screen.getByText("Dashboard")).toBeTruthy();
  });

  it("renders OODA buttons for governed human actions", () => {
    render(
      <RoleWorkbenchSurface
        authorizedContext={mockContext}
        currentDomainId="account_success"
        records={mockRecords}
      />
    );

    // Canonical OODA action triggers
    expect(screen.getAllByRole("button", { name: /Store in Spine/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole("button", { name: /Ask Twin/i }).length).toBeGreaterThanOrEqual(1);
  });

  it("allows switching domains when multi-domain authorized (Founder/BizOps)", () => {
    const onChangeDomain = vi.fn();
    render(
      <RoleWorkbenchSurface
        authorizedContext={mockFounderContext}
        currentDomainId="account_success"
        onChangeDomain={onChangeDomain}
        records={mockRecords}
      />
    );

    const switcher = screen.getByLabelText("Switch Domain");
    expect(switcher).toBeTruthy();

    fireEvent.change(switcher, { target: { value: "bizops" } });
    expect(onChangeDomain).toHaveBeenCalledWith("bizops");
  });

  it("uses supplied goalsContext on the ribbon without client refetch", () => {
    render(
      <RoleWorkbenchSurface
        authorizedContext={mockContext}
        currentDomainId="account_success"
        goalsContext={{
          contract_version: "goals-canvas.v1",
          operating_profile_ref: {
            profile_id: "p1",
            version: 1,
            primary_category: "product",
            active_categories: ["product"],
          },
          evaluations: [
            {
              evaluation_id: "ev1",
              goal_id: "g1",
              goal_title: "Passed-through goal",
              result: "on_track",
              progress: 0.6,
              evaluated_at: "2026-10-24T00:00:00.000Z",
            },
          ],
        }}
        goalsAccountId="acct-99"
        records={mockRecords}
      />
    );

    expect(screen.getByText("Passed-through goal")).toBeTruthy();
  });

  it("renders services-specific KPI cards when operating profile category is services", () => {
    render(
      <RoleWorkbenchSurface
        authorizedContext={mockContext}
        currentDomainId="operations"
        goalsContext={{
          contract_version: "goals-canvas.v1",
          operating_profile_ref: {
            profile_id: "opp_services",
            version: 1,
            primary_category: "services",
            active_categories: ["services"],
          },
          evaluations: [],
        }}
        records={[]}
      />
    );

    expect(screen.getByText("On-Time Milestones")).toBeTruthy();
    expect(screen.getByText("92%")).toBeTruthy();
    expect(screen.getByText("Delivery Cycle Time")).toBeTruthy();
    expect(screen.getByText("42d")).toBeTruthy();
    expect(screen.getByText("Billable Utilization")).toBeTruthy();
    expect(screen.getByText("78%")).toBeTruthy();
  });

  it("renders technical reliability and SLO KPI cards in TAS domain (AS ↔ TAS loop)", () => {
    render(
      <RoleWorkbenchSurface
        authorizedContext={mockContext}
        currentDomainId="technical_account_success"
        goalsContext={{
          contract_version: "goals-canvas.v1",
          operating_profile_ref: {
            profile_id: "opp_prod",
            version: 1,
            primary_category: "product",
            active_categories: ["product"],
          },
          evaluations: [],
        }}
        records={[]}
      />
    );

    expect(screen.getByText("Technical Reliability (SLO)")).toBeTruthy();
    expect(screen.getByText("99.94%")).toBeTruthy();
    expect(screen.getByText("Open Tech Blockers")).toBeTruthy();
    expect(screen.getByText("0 critical")).toBeTruthy();
    expect(screen.getByText("SLA Commitment Attainment")).toBeTruthy();
    expect(screen.getByText("Mean Time to Remediate")).toBeTruthy();
  });
});
