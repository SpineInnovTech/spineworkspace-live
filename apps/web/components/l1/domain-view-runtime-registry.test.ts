import { describe, expect, it, vi } from "vitest";

vi.mock("next/dynamic", () => ({ default: () => () => null }));
import { getRuntimeDomainView, runtimeDomainViewMap } from "./domain-view-runtime-registry";
import { hasRuntimeDomainView } from "./domain-view-runtime-index";
import { SSOT_DOMAIN_VIEW_LOADERS } from "@/components/domain-views/domain-view-ssot-loaders.generated";
import { resolveViewComponent } from "@/components/domain-views/registry";

describe("Registered domain views retain their own implementations", () => {
  it.each(["invoice-approvals", "budgets", "compliance", "payroll", "subscriptions", "tax"])(
    "does not replace Finance %s with a legacy alias",
    (view) => {
      expect(getRuntimeDomainView("finance", view)).toBe(SSOT_DOMAIN_VIEW_LOADERS.finance[view]);
    }
  );
  it.each(["code-reviews", "deployments"])(
    "does not replace Engineering %s with another view",
    (view) => {
      expect(getRuntimeDomainView("productengineering", view)).toBe(
        runtimeDomainViewMap["product-engineering"][view]
      );
    }
  );
  it.each(["sales", "salesops"])("renders %s leads with the lead view rather than Contacts", domain => {
    expect(hasRuntimeDomainView(domain, "leads")).toBe(true);
    expect(getRuntimeDomainView(domain, "leads")).toBe(runtimeDomainViewMap[domain].leads);
    expect(getRuntimeDomainView(domain, "leads")).not.toBe(runtimeDomainViewMap[domain].contacts);
  });
  it("keeps exact Sales Accounts and Customer Success At Risk renderers", () => {
    expect(getRuntimeDomainView("sales", "accounts")).toBe(
      SSOT_DOMAIN_VIEW_LOADERS.salesops.accounts
    );
    expect(getRuntimeDomainView("account-success", "at-risk")).toBe(
      runtimeDomainViewMap["account-success"]["at-risk"]
    );
  });
  it("resolves exact Account Success renewals, risk-matrix, and at-risk views directly", () => {
    expect(getRuntimeDomainView("account-success", "renewals")).toBe(
      runtimeDomainViewMap["account-success"].renewals
    );
    expect(getRuntimeDomainView("account-success", "risk-matrix")).toBe(
      runtimeDomainViewMap["account-success"]["risk-matrix"]
    );
    expect(getRuntimeDomainView("account-success", "at-risk")).toBe(
      runtimeDomainViewMap["account-success"]["at-risk"]
    );
  });
  it("resolves Product Engineering incidents and incident-queue to IncidentQueueView", () => {
    expect(getRuntimeDomainView("product-engineering", "incidents")).toBe(
      runtimeDomainViewMap["product-engineering"].incidents
    );
    expect(getRuntimeDomainView("product-engineering", "incident-queue")).toBe(
      runtimeDomainViewMap["product-engineering"]["incident-queue"]
    );
  });
  it("resolves Product Engineering deployments and code-reviews directly", () => {
    expect(getRuntimeDomainView("product-engineering", "deployments")).toBe(
      runtimeDomainViewMap["product-engineering"].deployments
    );
    expect(getRuntimeDomainView("product-engineering", "code-reviews")).toBe(
      runtimeDomainViewMap["product-engineering"]["code-reviews"]
    );
  });
  it.each([
    ["founderops", "strategy-and-leadership", "founderops", "strategy-leadership"],
    ["operations", "strategy-and-leadership", "bizops", "strategy-leadership"],
    ["finance", "banking-and-cash", "finance", "banking"],
    ["marketing", "product-launches", "marketing", "launches"],
    ["support", "knowledge-base", "service", "knowledge"],
    ["support", "ticket-queue", "service", "tickets"],
  ])(
    "normalizes workbook spelling %s/%s without a dashboard fallback",
    (projection, slug, domain, target) => {
      expect(hasRuntimeDomainView(projection, slug)).toBe(true);
      expect(getRuntimeDomainView(projection, slug)).toBe(
        runtimeDomainViewMap[domain]?.[target] ?? SSOT_DOMAIN_VIEW_LOADERS[domain]?.[target]
      );
    }
  );
  it("shares the registry with compatibility callers and rejects unknown views", () => {
    expect(resolveViewComponent("sales", "pipeline")).toBe(
      getRuntimeDomainView("sales", "pipeline")
    );
    expect(getRuntimeDomainView("sales", "invented-dashboard")).toBeUndefined();
    expect(resolveViewComponent("sales", "invented-dashboard")).toBeNull();
  });
  it("resolves the actual defining exports with verified function identities", async () => {
    const csRenewalsMod = await import("./account-success/renewals-view");
    expect(csRenewalsMod.RenewalsView).toBeDefined();
    expect(typeof csRenewalsMod.RenewalsView).toBe("function");

    const csRiskMatrixMod = await import("./account-success/risk-matrix-view");
    expect(csRiskMatrixMod.RiskMatrixView).toBeDefined();
    expect(typeof csRiskMatrixMod.RiskMatrixView).toBe("function");

    const csAtRiskMod = await import("./account-success/views/at-risk-view");
    expect(csAtRiskMod.CSAtRiskView).toBeDefined();
    expect(typeof csAtRiskMod.CSAtRiskView).toBe("function");

    const peIncidentMod = await import("./product-engineering/views/incident-queue-view");
    expect(peIncidentMod.ProductEngineeringIncidentQueueView).toBeDefined();
    expect(typeof peIncidentMod.ProductEngineeringIncidentQueueView).toBe("function");
    expect(peIncidentMod.default).toBe(peIncidentMod.ProductEngineeringIncidentQueueView);

    const peDeploymentsMod = await import("./product-engineering/views/deployments-view");
    expect(peDeploymentsMod.ProductEngineeringDeploymentsView).toBeDefined();
    expect(typeof peDeploymentsMod.ProductEngineeringDeploymentsView).toBe("function");
    expect(peDeploymentsMod.default).toBe(peDeploymentsMod.ProductEngineeringDeploymentsView);

    const peCodeReviewsMod = await import("./product-engineering/views/code-reviews-view");
    expect(peCodeReviewsMod.ProductEngineeringCodeReviewsView).toBeDefined();
    expect(typeof peCodeReviewsMod.ProductEngineeringCodeReviewsView).toBe("function");
    expect(peCodeReviewsMod.default).toBe(peCodeReviewsMod.ProductEngineeringCodeReviewsView);
  });
});
