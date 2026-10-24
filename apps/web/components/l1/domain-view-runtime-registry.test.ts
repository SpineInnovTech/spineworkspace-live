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
        SSOT_DOMAIN_VIEW_LOADERS["product-engineering"][view]
      );
    }
  );
  it("keeps exact Sales Accounts and Customer Success At Risk renderers", () => {
    expect(getRuntimeDomainView("sales", "accounts")).toBe(
      SSOT_DOMAIN_VIEW_LOADERS.salesops.accounts
    );
    expect(getRuntimeDomainView("account-success", "at-risk")).toBe(
      SSOT_DOMAIN_VIEW_LOADERS["account-success"]["at-risk"]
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
});
