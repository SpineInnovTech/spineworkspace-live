import { describe, expect, it } from "vitest";

import { DOMAIN_VIEWS_SSOT } from "@/components/domain-views/domain-views-ssot";
import { getRuntimeDomainView } from "@/components/l1/domain-view-runtime-registry";
import { DEPARTMENT_L1_BRIDGES, type DepartmentId } from "@/components/iw/config/workbench-catalog";
import {
  buildWorkSidebarNavItems,
  defaultWorkNavItemId,
  listDomainViewModuleIds,
  listDomainWorkViewIds,
  listWorkSidebarModuleKeys,
  parseExpandableViewKey,
  pickMinimalDomainViewId,
  resolveUnifiedWorkSurface,
} from "./work-surface-index";

const ALL_DEPARTMENTS = Object.keys(DEPARTMENT_L1_BRIDGES) as DepartmentId[];

function workModuleCountForBridge(departmentId: DepartmentId): number {
  const domains = DEPARTMENT_L1_BRIDGES[departmentId].domains;
  const seen = new Set<string>();
  for (const domainId of domains) {
    for (const viewId of listDomainWorkViewIds(domainId)) {
      seen.add(`${domainId}:${viewId}`);
    }
  }
  return seen.size;
}

describe("resolveUnifiedWorkSurface", () => {
  it("returns one expandable surface for customer success (native L1)", () => {
    const surface = resolveUnifiedWorkSurface("customer-success", "SAAS_TECH");
    expect(surface.primaryDomainId).toBe("account-success");
    expect(surface.entryViewId).toBe("cs-today");
    expect(surface.expandableViewIds.length).toBeGreaterThan(1);
    expect(surface.mode).toBe("spine-projection");
  });

  it("picks minimal dashboard-style entry per domain", () => {
    expect(pickMinimalDomainViewId("finance")).toBe("dashboard");
    expect(pickMinimalDomainViewId("account-success")).toBe("cs-today");
    expect(pickMinimalDomainViewId("bizops")).toBe("bizops-today");
    expect(pickMinimalDomainViewId("personal")).toBe("home");
  });

  it("lists every account-success module in the flat inventory (file order ≠ menu order)", () => {
    const ssot = DOMAIN_VIEWS_SSOT["account-success"];
    expect(listDomainViewModuleIds("account-success")).toEqual(ssot);
    const surface = resolveUnifiedWorkSurface("customer-success", "SAAS_TECH");
    const moduleKeys = surface.expandableViewIds
      .map(parseExpandableViewKey)
      .filter((p) => p.domainId === "account-success")
      .map((p) => p.viewId);
    for (const viewId of ssot) {
      expect(moduleKeys, viewId).toContain(viewId);
    }
    // SSOT module list order is not product entry order — day-1 entry is CS Today.
    expect(pickMinimalDomainViewId("account-success")).toBe("cs-today");
  });

  it("builds legacy flat Work sidebar labels from domain-views modules (not composeWorkMenu)", () => {
    const items = buildWorkSidebarNavItems("customer-success", "SAAS_TECH");
    expect(items).toHaveLength(DOMAIN_VIEWS_SSOT["account-success"].length);
    expect(items.map((i) => i.label)).toContain("Account 360");
    expect(items.map((i) => i.label)).toContain("CS Today");
    expect(items.map((i) => i.label)).toContain("Value Streams");
    expect(listWorkSidebarModuleKeys("customer-success", "SAAS_TECH")).toHaveLength(
      DOMAIN_VIEWS_SSOT["account-success"].length
    );
  });

  it("resolves runtime for every bizops and personal Work row (SSOT + supplements)", () => {
    for (const domainId of ["bizops", "personal"] as const) {
      for (const viewId of listDomainWorkViewIds(domainId)) {
        expect(getRuntimeDomainView(domainId, viewId), `${domainId}/${viewId}`).toBeDefined();
      }
    }
  });

  it("builds bizops Work sidebar for business-operations role", () => {
    const items = buildWorkSidebarNavItems("business-operations", "SAAS_TECH");
    expect(items.length).toBeGreaterThan(DOMAIN_VIEWS_SSOT.bizops.length);
    expect(items.map((i) => i.label)).toContain("BizOps Today");
    expect(items.map((i) => i.label)).toContain("Operations Center");
    expect(items.map((i) => i.label)).toContain("Strategy & Leadership");
    const keys = listWorkSidebarModuleKeys("business-operations", "SAAS_TECH");
    expect(keys.every((k) => k.startsWith("bizops:"))).toBe(true);
  });

  it.each(ALL_DEPARTMENTS)(
    "lists authorized Work modules in sidebar for %s",
    (departmentId) => {
      const industry = "SAAS_TECH" as const;
      const expected = workModuleCountForBridge(departmentId);
      const keys = listWorkSidebarModuleKeys(departmentId, industry);
      expect(keys).toHaveLength(expected);
      expect(buildWorkSidebarNavItems(departmentId, industry)).toHaveLength(expected);
      for (const key of keys) {
        const { domainId, viewId } = parseExpandableViewKey(key);
        expect(DEPARTMENT_L1_BRIDGES[departmentId].domains).toContain(domainId);
        expect(listDomainWorkViewIds(domainId)).toContain(viewId);
      }
      expect(defaultWorkNavItemId(departmentId, industry)).toMatch(/^work:[^:]+:[^:]+$/);
    }
  );

  it.each(ALL_DEPARTMENTS)(
    "resolves runtime for every exposed Work row (%s)",
    (departmentId) => {
      const keys = listWorkSidebarModuleKeys(departmentId, "SAAS_TECH");
      for (const key of keys) {
        const { domainId, viewId } = parseExpandableViewKey(key);
        expect(getRuntimeDomainView(domainId, viewId), key).toBeDefined();
      }
    }
  );

  it("native roles expose a single domain package in Work", () => {
    for (const departmentId of [
      "customer-success",
      "business-operations",
      "marketing",
      "finance",
      "personal",
      "support",
    ] as const) {
      expect(DEPARTMENT_L1_BRIDGES[departmentId].coverage).toBe("native");
      const domains = new Set(
        listWorkSidebarModuleKeys(departmentId, "SAAS_TECH").map(
          (key) => parseExpandableViewKey(key).domainId
        )
      );
      expect(domains.size).toBe(1);
      expect(domains.has(DEPARTMENT_L1_BRIDGES[departmentId].domains[0]!)).toBe(true);
    }
  });

  it("sales Work sidebar merges salesops and revops modules", () => {
    const keys = listWorkSidebarModuleKeys("sales", "SAAS_TECH");
    expect(keys).toHaveLength(workModuleCountForBridge("sales"));
    expect(keys.some((k) => k.startsWith("salesops:"))).toBe(true);
    expect(keys.some((k) => k.startsWith("revops:"))).toBe(true);
  });

  it("technology Work sidebar merges product-engineering and it-admin modules", () => {
    const keys = listWorkSidebarModuleKeys("technology", "SAAS_TECH");
    expect(keys).toHaveLength(workModuleCountForBridge("technology"));
  });
});
