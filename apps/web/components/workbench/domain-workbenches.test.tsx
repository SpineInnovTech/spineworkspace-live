// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SalesWorkbench } from "./sales-workbench";
import { RevOpsWorkbench } from "./revops-workbench";
import { AccountSuccessWorkbench } from "./account-success-workbench";
import { FinanceWorkbench } from "./finance-workbench";
import { MarketingWorkbench } from "./marketing-workbench";
import { ProductWorkbench } from "./product-workbench";
import { EngineeringWorkbench } from "./engineering-workbench";
import { BizOpsWorkbench } from "./bizops-workbench";
import { PlatformWorkbench } from "./platform-workbench";
import { AdminWorkbench } from "./admin-workbench";
import { ProfileWorkbench } from "./profile-workbench";

// Default mock: live projection with unpopulated/empty entities
let mockProjectionData: any = undefined;

vi.mock("@/components/core/hydration/use-hydrate-projection", () => ({
  useHydrateProjection: () => ({
    data: mockProjectionData,
    loading: false,
    error: null,
    status: {
      state: "live",
      message: "Ready",
      isPreview: false,
    },
  }),
}));

vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: () => ({
    user: {
      userId: "usr-test-1",
      email: "test@spineworkspace.com",
      name: "Test User",
      tenantId: "tenant-test-zero",
      tenantName: "Test Tenant",
      membershipRole: "admin",
      roles: ["admin"],
      workProfile: null,
      accessibleDomains: ["sales", "revops", "finance", "marketing"],
    },
    status: "authenticated",
    clearIdentity: vi.fn(),
    refreshIdentity: vi.fn(),
  }),
}));

afterEach(() => {
  cleanup();
  mockProjectionData = undefined;
});

describe("All 13 Domain & Shared Workbenches (Zero-Fixture Verification)", () => {
  it("SalesWorkbench renders truthful zero state and never renders synthetic deals", () => {
    const view = render(<SalesWorkbench />);
    expect(view.getAllByText(/Sales Workbench/i).length).toBeGreaterThan(0);
    expect(view.getByText("Active Pipeline")).toBeTruthy();
    expect(view.getByText("Win Rate")).toBeTruthy();
    expect(view.getByText(/No items in Sales Workbench/i)).toBeTruthy();

    // Verify zero synthetic business fixtures
    expect(view.container.textContent ?? "").not.toMatch(/Global Enterprise Platform Pilot|Vertex Financial Holdings|£140,000|DEAL-501/);
  });

  it("RevOpsWorkbench renders truthful zero state and never renders synthetic quotas", () => {
    const view = render(<RevOpsWorkbench />);
    expect(view.getAllByText(/RevOps Workbench/i).length).toBeGreaterThan(0);
    expect(view.getByText("Quota Attainment")).toBeTruthy();
    expect(view.getByText("Forecast Accuracy")).toBeTruthy();
    expect(view.getByText(/No items in RevOps Workbench/i)).toBeTruthy();

    expect(view.container.textContent ?? "").not.toMatch(/£1,200,000|£42,500|REV-401/);
  });

  it("AccountSuccessWorkbench renders retention KPI cards and truthful zero state", () => {
    const view = render(<AccountSuccessWorkbench />);
    expect(view.getAllByText(/Account Success Workbench/i).length).toBeGreaterThan(0);
    expect(view.getByText("Gross Retention Rate")).toBeTruthy();
    expect(view.getByText("Net Revenue Retention")).toBeTruthy();
    expect(view.getByText(/No items in Account Success Workbench/i)).toBeTruthy();

    expect(view.container.textContent ?? "").not.toMatch(/£180,000|£320,000|CS-301/);
  });

  it("FinanceWorkbench renders cash balance KPI cards and truthful zero state", () => {
    const view = render(<FinanceWorkbench />);
    expect(view.getAllByText(/Finance Workbench/i).length).toBeGreaterThan(0);
    expect(view.getByText("Cash Balance")).toBeTruthy();
    expect(view.getByText("Invoices Pending")).toBeTruthy();
    expect(view.getByText(/No items in Finance Workbench/i)).toBeTruthy();

    expect(view.container.textContent ?? "").not.toMatch(/£412,800|£94,200|£18,200|FIN-201/);
  });

  it("MarketingWorkbench renders MQL KPI cards and truthful zero state", () => {
    const view = render(<MarketingWorkbench />);
    expect(view.getAllByText(/Marketing Workbench/i).length).toBeGreaterThan(0);
    expect(view.getByText("Monthly Qualified Leads")).toBeTruthy();
    expect(view.getByText("Pipeline Generated")).toBeTruthy();
    expect(view.getByText(/No items in Marketing Workbench/i)).toBeTruthy();

    expect(view.container.textContent ?? "").not.toMatch(/£320,000|£15,000|MKT-101/);
  });

  it("ProductWorkbench renders roadmap velocity cards and truthful zero state", () => {
    const view = render(<ProductWorkbench />);
    expect(view.getAllByText(/Product Workbench/i).length).toBeGreaterThan(0);
    expect(view.getByText("Active Feature Adoption")).toBeTruthy();
    expect(view.getByText("Roadmap Velocity")).toBeTruthy();
    expect(view.getByText(/No items in Product Workbench/i)).toBeTruthy();

    expect(view.container.textContent ?? "").not.toMatch(/PRD-101/);
  });

  it("EngineeringWorkbench renders CI metrics cards and truthful zero state", () => {
    const view = render(<EngineeringWorkbench />);
    expect(view.getAllByText(/Engineering Workbench/i).length).toBeGreaterThan(0);
    expect(view.getByText("CI Build Success Rate")).toBeTruthy();
    expect(view.getByText("Deployment Frequency")).toBeTruthy();
    expect(view.getByText(/No items in Engineering Workbench/i)).toBeTruthy();

    expect(view.container.textContent ?? "").not.toMatch(/ENG-101/);
  });

  it("BizOpsWorkbench renders operational health cards and truthful zero state", () => {
    const view = render(<BizOpsWorkbench />);
    expect(view.getAllByText(/BizOps Workbench/i).length).toBeGreaterThan(0);
    expect(view.getByText("Operational Health Score")).toBeTruthy();
    expect(view.getByText("Active Value Streams")).toBeTruthy();
    expect(view.getByText(/No items in BizOps Workbench/i)).toBeTruthy();

    expect(view.container.textContent ?? "").not.toMatch(/OPS-101/);
  });

  it("PlatformWorkbench renders connected capabilities cards and truthful zero state", () => {
    const view = render(<PlatformWorkbench />);
    expect(view.getAllByText(/Platform Workbench/i).length).toBeGreaterThan(0);
    expect(view.getByText("Connected Capabilities")).toBeTruthy();
    expect(view.getByText("Spine Edge Latency")).toBeTruthy();
    expect(view.getByText(/No items in Platform Workbench/i)).toBeTruthy();

    expect(view.container.textContent ?? "").not.toMatch(/PLT-101/);
  });

  it("AdminWorkbench renders active team members cards and truthful zero state", () => {
    const view = render(<AdminWorkbench />);
    expect(view.getAllByText(/Admin Workbench/i).length).toBeGreaterThan(0);
    expect(view.getByText("Active Team Members")).toBeTruthy();
    expect(view.getByText("Tenant Boundary")).toBeTruthy();
    expect(view.getByText(/No items in Admin Workbench/i)).toBeTruthy();

    expect(view.container.textContent ?? "").not.toMatch(/ADM-101/);
  });

  it("ProfileWorkbench renders active claims cards and truthful zero state", () => {
    const view = render(<ProfileWorkbench />);
    expect(view.getAllByText(/Profile & Preferences/i).length).toBeGreaterThan(0);
    expect(view.getByText("Active Claims")).toBeTruthy();
    expect(view.getByText("Continuity Memories")).toBeTruthy();
    expect(view.getByText(/No items in Profile & Preferences/i)).toBeTruthy();

    expect(view.container.textContent ?? "").not.toMatch(/PRF-101/);
  });

  it("renders live projection entities when populated", () => {
    mockProjectionData = {
      deals: [
        {
          id: "DEAL-LIVE-99",
          name: "Authentic Enterprise Pilot",
          status: "Needs your review",
          owner: "Authentic AE",
          due_date: "2026-11-30",
          amount: "$50,000",
          category: "Enterprise",
          metadata: { description: "Real deal from CRM capability." },
        },
      ],
      signals: [
        {
          id: "sig-1",
          entity_id: "DEAL-LIVE-99",
          title: "Pricing Concession Signal",
          severity: "high",
          description: "Requires commercial sign-off.",
          created_at: "2026-10-14T10:00:00Z",
        },
      ],
      summary: {
        totalEntities: 1,
        activeSignals: 1,
        readinessScore: 95,
      },
    };

    const view = render(<SalesWorkbench />);
    expect(view.getAllByText("Authentic Enterprise Pilot").length).toBeGreaterThan(0);
    expect(view.getAllByText("DEAL-LIVE-99").length).toBeGreaterThan(0);
    expect(view.getAllByText("$50,000").length).toBeGreaterThan(0);
  });
});
