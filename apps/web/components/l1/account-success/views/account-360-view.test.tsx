// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { SharedWorkbench } from "@spineworkspace/projection-engine";

import type { AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";
import { ProjectionDataProvider } from "@/lib/hooks/use-hydrate-projection";

import { Account360DomainView } from "./account-360-view";

afterEach(() => {
  cleanup();
  delete window.__WORKBENCH_PROJECTION__;
  delete window.__WORKBENCH_QA_MODE__;
});

function payload(): AuthorizedProjectionPayload {
  const workbench = {
    workspace_id: "ws-acme",
    tenant_id: "tenant-acme",
    projection_id: "account-success",
    department: "account-success",
    domain: "customer",
    profile: {
      status: "configured",
      projectionId: "account-success",
      dimensions: {
        tenantId: "tenant-acme",
        workspaceId: "ws-acme",
        principalId: "u1",
        hostname: "account-success.spineworkspace.com",
        roleIds: ["csm"],
        departmentIds: ["account-success"],
        industryId: "saas",
        activeEntityId: "acme-corp",
        activeWorkId: null,
        policySnapshotId: "pol-1",
      },
    },
    entities: {
      account: [
        {
          id: "other",
          entity_type: "account",
          name: "Other Co",
          tenant_id: "tenant-acme",
          metadata: {},
        },
        {
          id: "acme-corp",
          entity_type: "account",
          name: "Acme Corporation",
          tenant_id: "tenant-acme",
          metadata: { industry: "Telecom", owner: "Priya Patel", days_to_renewal: 42 },
        },
      ],
    },
    relationships: [],
    timeline: [],
    signals: [],
    business_kpis: [
      {
        kpi_id: "renewal_readiness",
        name: "Renewal Readiness",
        current_value: 42,
        status: "at_risk",
        explanation: "Renewal is inside the attention window.",
      },
    ],
    tasks: [],
    capabilities: [
      { id: "crm.account.read", status: "available" },
      { id: "finance.invoice.read", status: "available" },
      { id: "support.ticket.read", status: "available" },
      { id: "email.communication.send", status: "available" },
      { id: "work.task.read", status: "available" },
    ],
    governance: [],
    actions: [],
    twinContext: { recent_proposals: [] },
    readiness: { overall_state: "live", buckets: [] },
    composed_at: "2026-10-03T12:00:00.000Z",
  } as unknown as SharedWorkbench;

  return { workbench } as unknown as AuthorizedProjectionPayload;
}

describe("Account360DomainView", () => {
  it("renders the authorized compose, not an injected fixture", () => {
    window.__WORKBENCH_QA_MODE__ = true;
    window.__WORKBENCH_PROJECTION__ = {
      projectionVersion: "v1",
      entities: [{ entityId: "fixture", entityType: "account", displayName: "Fixture Account" }],
      kpis: [{ kpiId: "fixture_kpi", name: "Fixture KPI", value: "0", status: "unknown" }],
      signals: [],
      work: [],
    } as never;

    render(
      <ProjectionDataProvider payload={payload()} projectionId="account-success" isGatewayConfigured>
        <Account360DomainView />
      </ProjectionDataProvider>
    );

    expect(screen.getByRole("heading", { name: "Acme Corporation" })).toBeTruthy();
    expect(screen.getByTestId("kpi-card-renewal_readiness").textContent).toContain(
      "Renewal Readiness"
    );
    expect(screen.getByTestId("kpi-card-renewal_readiness").textContent).toContain(
      "Needs attention"
    );
    expect(screen.queryByText("Fixture Account")).toBeNull();
    expect(screen.queryByTestId("kpi-card-fixture_kpi")).toBeNull();
  });
});
