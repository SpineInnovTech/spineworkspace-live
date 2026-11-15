import { describe, expect, it } from "vitest";

import { DOMAIN_VIEWS_SSOT } from "@/components/domain-views/domain-views-ssot";
import { getRuntimeDomainView } from "@/components/l1/domain-view-runtime-registry";
import { resolveSpineManifestViewId } from "@/components/domain-views/domain-view-spine-bridge";
import { getProjectionOrNull } from "@/lib/projection-registry/registry";
import { DEPARTMENT_L1_BRIDGES } from "@/components/iw/config/workbench-catalog";
import {
  classifyWorkRow,
  enumerateWorkRowDispositions,
  listRuntimeClosureGaps,
} from "./work-row-runtime-dispositions";
import {
  FOUNDER_SSOT_ONLY_WORK_DOMAINS,
  listDomainWorkViewIds,
  listWorkSidebarModuleKeys,
  parseExpandableViewKey,
} from "./work-surface-index";

describe("Work runtime closure — bizops, personal, HR, Legal", () => {
  it("preserves founder Account Success at 32 SSOT modules", () => {
    expect(FOUNDER_SSOT_ONLY_WORK_DOMAINS.has("account-success")).toBe(true);
    const keys = listWorkSidebarModuleKeys("customer-success", "SAAS_TECH");
    expect(keys).toHaveLength(DOMAIN_VIEWS_SSOT["account-success"].length);
  });

  it("binds all bizops and personal Work rows including route supplements", () => {
    for (const domainId of ["bizops", "personal"] as const) {
      expect(listRuntimeClosureGaps(domainId), domainId).toEqual([]);
      for (const viewId of listDomainWorkViewIds(domainId)) {
        expect(getRuntimeDomainView(domainId, viewId), `${domainId}/${viewId}`).toBeDefined();
        expect(classifyWorkRow(domainId, viewId).kind).toBe("runtime-bound");
      }
    }
  });

  it("aligns HR and Legal department bridges to dedicated routes first", () => {
    expect(DEPARTMENT_L1_BRIDGES.hr.domains[0]).toBe("humanresources");
    expect(DEPARTMENT_L1_BRIDGES.legal.domains[0]).toBe("legal");
    expect(DEPARTMENT_L1_BRIDGES.hr.domains).toContain("bizops");
    expect(DEPARTMENT_L1_BRIDGES.legal.domains).toContain("procurement");
  });

  it("resolves runtime for humanresources and legal route inventories", () => {
    for (const domainId of ["humanresources", "legal"] as const) {
      for (const viewId of listDomainWorkViewIds(domainId)) {
        expect(getRuntimeDomainView(domainId, viewId), `${domainId}/${viewId}`).toBeDefined();
      }
    }
  });

  it("maps HR/Legal Work rows to spine manifest views for canvas context", () => {
    const hrCases = [
      { domainId: "humanresources", viewId: "dashboard", projection: "humanresources" as const },
      { domainId: "legal", viewId: "contracts", projection: "legal" as const },
      { domainId: "bizops", viewId: "dashboard", projection: "businessops" as const },
    ];
    for (const { domainId, viewId, projection } of hrCases) {
      const spineViewId = resolveSpineManifestViewId(domainId, viewId, projection);
      const manifest = getProjectionOrNull(projection);
      const hit =
        manifest?.views.some(
          (v) => v.id === spineViewId || v.path === spineViewId || v.id === viewId
        ) ?? false;
      expect(hit, `${domainId}/${viewId} → ${projection}`).toBe(true);
    }
  });

  it("classifies exposed HR Work inventory without silent placeholders", () => {
    const rows = enumerateWorkRowDispositions("hr", "SAAS_TECH");
    expect(rows.some((r) => r.domainId === "humanresources")).toBe(true);
    const awaiting = rows.filter((r) => r.disposition.kind === "awaiting-implementation");
    expect(awaiting).toEqual([]);
  });

  it("marks unknown modules awaiting-implementation with explicit reason", () => {
    const disposition = classifyWorkRow("bizops", "not-a-real-view-id");
    expect(disposition.kind).toBe("awaiting-implementation");
    expect(disposition.reason).toMatch(/No authorized L1/);
  });

  it("business-operations sidebar keys resolve to runtime-bound bizops modules", () => {
    const keys = listWorkSidebarModuleKeys("business-operations", "SAAS_TECH");
    for (const key of keys) {
      const { domainId, viewId } = parseExpandableViewKey(key);
      expect(domainId).toBe("bizops");
      expect(classifyWorkRow(domainId, viewId).kind).toBe("runtime-bound");
    }
  });
});
