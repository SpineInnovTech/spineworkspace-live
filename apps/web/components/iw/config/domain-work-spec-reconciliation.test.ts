import { describe, expect, it } from "vitest";

import { DOMAIN_VIEWS_SSOT } from "@/components/domain-views/domain-views-ssot";
import { domainRouteManifest } from "@/components/l1/domain-route-manifest";
import { DEPARTMENT_L1_BRIDGES } from "@/components/iw/config/workbench-catalog";
import {
  FOUNDER_SSOT_ONLY_WORK_DOMAINS,
  listDomainWorkViewIds,
  listWorkSidebarModuleKeys,
} from "./work-surface-index";

describe("SpineWorkspace Domain Work spec reconciliation", () => {
  it("preserves founder Account Success as 32 SSOT modules only", () => {
    expect(FOUNDER_SSOT_ONLY_WORK_DOMAINS.has("account-success")).toBe(true);
    expect(listDomainWorkViewIds("account-success")).toEqual(DOMAIN_VIEWS_SSOT["account-success"]);
    const manifestExtras = (domainRouteManifest["account-success"] ?? []).filter(
      (id) => !DOMAIN_VIEWS_SSOT["account-success"].includes(id as (typeof DOMAIN_VIEWS_SSOT)["account-success"][number])
    );
    expect(manifestExtras.length).toBeGreaterThan(0);
    const workKeys = listWorkSidebarModuleKeys("customer-success", "SAAS_TECH");
    expect(workKeys).toHaveLength(32);
    expect(workKeys.every((k) => k.startsWith("account-success:"))).toBe(true);
  });

  it("includes route supplements for bizops Work beyond SSOT", () => {
    const ids = listDomainWorkViewIds("bizops");
    expect(ids.length).toBeGreaterThan(DOMAIN_VIEWS_SSOT.bizops.length);
    expect(ids).toContain("command-center");
    expect(ids).toContain("dashboard");
  });

  it("matches twelve-department bridge map from the spec", () => {
    expect(DEPARTMENT_L1_BRIDGES["customer-success"].domains).toEqual(["account-success"]);
    expect(DEPARTMENT_L1_BRIDGES["business-operations"].domains).toEqual(["bizops"]);
    expect(DEPARTMENT_L1_BRIDGES.sales.domains).toEqual(["salesops", "revops"]);
    expect(DEPARTMENT_L1_BRIDGES.support.domains).toEqual(["service"]);
    expect(DEPARTMENT_L1_BRIDGES.marketing.domains).toEqual(["marketing"]);
    expect(DEPARTMENT_L1_BRIDGES.finance.domains).toEqual(["finance"]);
    expect(DEPARTMENT_L1_BRIDGES.personal.domains).toEqual(["personal"]);
    expect(DEPARTMENT_L1_BRIDGES.hr.domains[0]).toBe("humanresources");
    expect(DEPARTMENT_L1_BRIDGES.legal.domains[0]).toBe("legal");
  });
});
