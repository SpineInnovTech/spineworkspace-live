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

vi.mock("@/components/core/hydration/use-hydrate-projection", () => ({
  useHydrateProjection: () => ({
    data: undefined,
    loading: false,
    error: null,
    status: {
      state: "live",
      message: "Ready",
      isPreview: false,
    },
  }),
}));

afterEach(() => cleanup());

describe("All 13 Domain & Shared Workbenches", () => {
  it("SalesWorkbench renders with UI Bakery editable controls and KPI cards", () => {
    const { getAllByText, getByText } = render(<SalesWorkbench />);
    expect(getAllByText(/Sales Workbench/i).length).toBeGreaterThan(0);
    expect(getByText("Active Pipeline")).toBeTruthy();
    expect(getByText("Win Rate")).toBeTruthy();
    expect(getAllByText("Global Enterprise Platform Pilot").length).toBeGreaterThan(0);
    expect(getAllByText(/Needs your review/i).length).toBeGreaterThan(0);
  });

  it("RevOpsWorkbench renders with quota attainment metrics and revenue operations", () => {
    const { getAllByText, getByText } = render(<RevOpsWorkbench />);
    expect(getAllByText(/RevOps Workbench/i).length).toBeGreaterThan(0);
    expect(getByText("Quota Attainment")).toBeTruthy();
    expect(getByText("Forecast Accuracy")).toBeTruthy();
    expect(getAllByText(/Needs your review/i).length).toBeGreaterThan(0);
  });

  it("AccountSuccessWorkbench renders retention KPIs and renewal queue", () => {
    const { getAllByText, getByText } = render(<AccountSuccessWorkbench />);
    expect(getAllByText(/Account Success Workbench/i).length).toBeGreaterThan(0);
    expect(getByText("Gross Retention Rate")).toBeTruthy();
    expect(getByText("Net Revenue Retention")).toBeTruthy();
    expect(getAllByText(/Needs your review/i).length).toBeGreaterThan(0);
  });

  it("FinanceWorkbench renders cash balance, inflows, and invoice approvals", () => {
    const { getAllByText, getByText } = render(<FinanceWorkbench />);
    expect(getAllByText(/Finance Workbench/i).length).toBeGreaterThan(0);
    expect(getByText("Cash Balance")).toBeTruthy();
    expect(getByText("Invoices Pending")).toBeTruthy();
    expect(getAllByText(/Needs your review/i).length).toBeGreaterThan(0);
  });

  it("MarketingWorkbench renders MQLs, pipeline generated, and campaign proposals", () => {
    const { getAllByText, getByText } = render(<MarketingWorkbench />);
    expect(getAllByText(/Marketing Workbench/i).length).toBeGreaterThan(0);
    expect(getByText("Monthly Qualified Leads")).toBeTruthy();
    expect(getByText("Pipeline Generated")).toBeTruthy();
    expect(getAllByText(/Needs your review/i).length).toBeGreaterThan(0);
  });

  it("ProductWorkbench renders roadmap velocity and feature adoption", () => {
    const { getAllByText, getByText } = render(<ProductWorkbench />);
    expect(getAllByText(/Product Workbench/i).length).toBeGreaterThan(0);
    expect(getByText("Active Feature Adoption")).toBeTruthy();
    expect(getByText("Roadmap Velocity")).toBeTruthy();
    expect(getAllByText(/Needs your review/i).length).toBeGreaterThan(0);
  });

  it("EngineeringWorkbench renders CI success rate and deployment controls", () => {
    const { getAllByText, getByText } = render(<EngineeringWorkbench />);
    expect(getAllByText(/Engineering Workbench/i).length).toBeGreaterThan(0);
    expect(getByText("CI Build Success Rate")).toBeTruthy();
    expect(getByText("Deployment Frequency")).toBeTruthy();
    expect(getAllByText(/Needs your review/i).length).toBeGreaterThan(0);
  });

  it("BizOpsWorkbench renders operational health and value streams", () => {
    const { getAllByText, getByText } = render(<BizOpsWorkbench />);
    expect(getAllByText(/BizOps Workbench/i).length).toBeGreaterThan(0);
    expect(getByText("Operational Health Score")).toBeTruthy();
    expect(getByText("Active Value Streams")).toBeTruthy();
    expect(getAllByText(/Needs your review/i).length).toBeGreaterThan(0);
  });

  it("PlatformWorkbench renders connected capabilities and Spine fabric latency", () => {
    const { getAllByText, getByText } = render(<PlatformWorkbench />);
    expect(getAllByText(/Platform Workbench/i).length).toBeGreaterThan(0);
    expect(getByText("Connected Capabilities")).toBeTruthy();
    expect(getByText("Spine Edge Latency")).toBeTruthy();
    expect(getAllByText(/Needs your review/i).length).toBeGreaterThan(0);
  });

  it("AdminWorkbench renders active team members and organization controls", () => {
    const { getAllByText, getByText } = render(<AdminWorkbench />);
    expect(getAllByText(/Admin Workbench/i).length).toBeGreaterThan(0);
    expect(getByText("Active Team Members")).toBeTruthy();
    expect(getByText("Tenant Boundary")).toBeTruthy();
    expect(getAllByText(/Needs your review/i).length).toBeGreaterThan(0);
  });

  it("ProfileWorkbench renders active claims and personal continuity boundary", () => {
    const { getAllByText, getByText } = render(<ProfileWorkbench />);
    expect(getAllByText(/Profile & Preferences/i).length).toBeGreaterThan(0);
    expect(getByText("Active Claims")).toBeTruthy();
    expect(getByText("Continuity Memories")).toBeTruthy();
    expect(getAllByText(/Needs your review/i).length).toBeGreaterThan(0);
  });
});
