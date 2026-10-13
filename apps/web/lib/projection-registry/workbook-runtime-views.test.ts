import { describe, expect, it } from "vitest";
import { getProjection } from "./registry";
import {
  WORKBOOK_RUNTIME_CONTRACTS,
  hasWorkbookRuntimeView,
  workbookRuntimeViewsForProjection,
} from "./workbook-runtime-views";
import { workbookViewBySourceId } from "@spineworkspace/workbench-config";
const expected = {
  founder: "company-goals-and-okrs",
  sales: "leads-and-qualification",
  revops: "cross-team-handoffs",
  "account-success": "customer-onboarding",
  support: "case-management",
  marketing: "lead-scoring",
  finance: "accounts-receivable",
  operations: "capacity-planning",
  productengineering: "technical-debt",
  humanresources: "employee-directory",
  legal: "contract-repository",
} as const;

describe("workbook Workbench runtime activation", () => {
  it("activates only 11 deliberately reviewed read projections, each from a real source workbook row", () => {
    expect(WORKBOOK_RUNTIME_CONTRACTS).toHaveLength(11);
    expect(new Set(WORKBOOK_RUNTIME_CONTRACTS.map((x) => x.sourceId)).size).toBe(11);
    for (const contract of WORKBOOK_RUNTIME_CONTRACTS) {
      const source = workbookViewBySourceId(contract.sourceId);
      expect(source).not.toBeNull();
      expect(source?.state).toBe("proposed");
      expect(source?.classification).toBe("planned");
      const actual = getProjection(contract.projectionId).views.find((view) => view.id === source?.slug);
      expect(actual?.label).toBe(source?.label);
      expect(actual?.entity).toBe(contract.entity);
      expect(actual?.kind).toBe(contract.kind);
      expect(actual?.source?.sourceView).toBe(contract.sourceId);
      expect(actual?.workbookSourceId).toBe(contract.sourceId);
      expect(actual?.path).toBe(source?.slug);
      expect(hasWorkbookRuntimeView(contract.projectionId, source?.slug ?? "")).toBe(true);
    }
  });

  it("does not promote the remaining proposals, Product native views, or shared Platform control-plane routes", () => {
    for (const [projectionId, slug] of Object.entries(expected)) {
      expect(hasWorkbookRuntimeView(projectionId, slug)).toBe(true);
    }
    expect(workbookRuntimeViewsForProjection("product")).toHaveLength(0);
    expect(workbookRuntimeViewsForProjection("platform")).toHaveLength(0);
    expect(hasWorkbookRuntimeView("productengineering", "product-roadmap")).toBe(false);
    expect(hasWorkbookRuntimeView("sales", "quotes-and-proposals")).toBe(false);
  });

});
