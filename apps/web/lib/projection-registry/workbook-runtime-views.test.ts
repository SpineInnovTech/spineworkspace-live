import { describe, expect, it } from "vitest";
import { getProjection } from "./registry";
import {
  WORKBOOK_RUNTIME_CONTRACTS,
  hasWorkbookRuntimeView,
  workbookRuntimeViewsForProjection,
} from "./workbook-runtime-views";
import { workbookViewBySourceId } from "@spineworkspace/workbench-config";
import {
  adaptRegistryProjection,
  createExplicitProjectionPolicyOverlay,
} from "../../../../services/gateway/src/projections";
import {
  EXPLICIT_VIEW_POLICY_REFERENCES,
  EXPLICIT_WORKBOOK_VIEW_POLICY_REFERENCES,
} from "../../../../services/gateway/src/projection-view-policy";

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

  it("requires a real explicit Gateway policy for every newly activated view", () => {
    for (const contract of WORKBOOK_RUNTIME_CONTRACTS) {
      const manifest = getProjection(contract.projectionId);
      const view = workbookRuntimeViewsForProjection(contract.projectionId).find(
        (v) => v.workbookSourceId === contract.sourceId
      )!;
      const policy = EXPLICIT_WORKBOOK_VIEW_POLICY_REFERENCES[contract.projectionId]?.[view.id];
      expect(policy, contract.sourceId).toMatch(/^(context_free|active_entity|active_work|elevated)$/);
      const overlay = createExplicitProjectionPolicyOverlay(manifest);
      expect(overlay.views[view.id].requiredPermissions).toContain("work:read");
      expect(overlay.views[view.id].contextRequirement).toBe(
        policy === "active_entity" ? "active_entity" : policy === "active_work" ? "active_work" : "none"
      );
      expect(adaptRegistryProjection(contract.projectionId, {
        [contract.projectionId]: manifest,
      }, EXPLICIT_VIEW_POLICY_REFERENCES)).not.toBeNull();
    }
  });

  it("denies an unreviewed workbook view even for a domain without an existing full ledger", () => {
    const manifest = getProjection("revops");
    const baseline = manifest.views.find((view) => view.workbookSourceId === "PV-REVOPS-014")!;
    const tampered = {
      ...manifest,
      views: [
        ...manifest.views,
        { ...baseline, id: "unreviewed-new-view", path: "unreviewed-new-view", workbookSourceId: "PV-FAKE-001" },
      ],
    };
    expect(adaptRegistryProjection("revops", { revops: tampered })).toBeNull();
  });
});
