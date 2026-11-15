import { describe, expect, it } from "vitest";
import {
  WORKBOOK_CATALOG_VIEWS,
  WORKBOOK_CATALOG_TOTALS,
  WORKBOOK_DOMAIN_PROJECTIONS,
  workbookViewBySourceId,
  workbookViewBySlug,
  workbookViewsForProjection,
} from "@spineworkspace/workbench-config";
import { getWorkbookViewRegistryStatus } from "./registry";

describe("Excel Workbench view contracts", () => {
  it("preserves every workbook row and its exact source identifier", () => {
    expect(WORKBOOK_CATALOG_VIEWS).toHaveLength(411);
    expect(new Set(WORKBOOK_CATALOG_VIEWS.map((v) => v.sourceId)).size).toBe(411);
    expect(WORKBOOK_CATALOG_VIEWS.filter((v) => v.state === "shared")).toHaveLength(13);
    expect(WORKBOOK_CATALOG_VIEWS.filter((v) => v.state === "existing")).toHaveLength(151);
    expect(WORKBOOK_CATALOG_VIEWS.filter((v) => v.state === "proposed")).toHaveLength(247);
    expect(WORKBOOK_CATALOG_TOTALS).toEqual({ all: 411, shared: 13, existing: 151, proposed: 247 });
    expect(new Set(WORKBOOK_CATALOG_VIEWS.map((v) => v.domainId)).size).toBe(13);
  });

  it("returns exact view labels without turning labels into provider bindings", () => {
    expect(workbookViewBySourceId("PV-SALES-001")?.label).toBe("Leads & Qualification");
    expect(workbookViewBySlug("customer_success", "customer-onboarding")?.label).toBe("Customer Onboarding");
    expect(workbookViewBySourceId("PV-EXECUTIVE-001")?.label).toBe("Organization 360");
    expect(WORKBOOK_CATALOG_VIEWS.some((v) => /salesforce\.account\.update@3/.test(v.slug))).toBe(false);
  });

  it("maps executive, customer success, engineering and people into existing projections", () => {
    expect(WORKBOOK_DOMAIN_PROJECTIONS.executive).toBe("founder");
    expect(WORKBOOK_DOMAIN_PROJECTIONS.customer_success).toBe("account-success");
    expect(WORKBOOK_DOMAIN_PROJECTIONS.engineering).toBe("productengineering");
    expect(WORKBOOK_DOMAIN_PROJECTIONS.people).toBe("humanresources");
    expect(workbookViewsForProjection("account-success").some((v) => v.label === "Renewal Forecasting")).toBe(true);
  });

  it("does not place Platform/Admin proposals into a Work projection", () => {
    expect(WORKBOOK_DOMAIN_PROJECTIONS.platform).toBeNull();
    expect(WORKBOOK_CATALOG_VIEWS.filter((v) => v.domainId === "platform" && v.state === "proposed")).toHaveLength(24);
    expect(workbookViewsForProjection("platform")).toHaveLength(0);
  });

  it("keeps the 24 product L1 proposals blocked pending the product-route decision", () => {
    const product = WORKBOOK_CATALOG_VIEWS.filter(
      (v) => v.domainId === "product" && v.state === "proposed"
    );
    expect(product).toHaveLength(24);
    expect(product.every((v) => v.classification === "blocked")).toBe(true);
  });

  it("does not count a catalog-only view as a verified, authorized runtime view", () => {
    const rows = getWorkbookViewRegistryStatus("founder");
    const organization = rows.find((r) => r.catalogView.sourceId === "PV-EXECUTIVE-001");
    expect(organization).toBeDefined();
    expect(organization?.status).toBe("catalog-only");
    expect(organization?.manifestViewId).toBeNull();
    expect(rows.some((row) => row.status === "shared-shell")).toBe(true);
    expect(rows.every((row) => row.status !== ("authorized" as string))).toBe(true);
  });
});
