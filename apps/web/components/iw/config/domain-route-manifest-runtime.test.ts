import { describe, expect, it } from "vitest";

import { DOMAIN_VIEWS_SSOT } from "@/components/domain-views/domain-views-ssot";
import { domainRouteManifest } from "@/components/l1/domain-route-manifest";
import { getRuntimeDomainView } from "@/components/l1/domain-view-runtime-registry";
import { DEPARTMENT_L1_BRIDGES, type DepartmentId } from "@/components/iw/config/workbench-catalog";
import { classifyWorkRow } from "@/components/iw/config/work-row-runtime-dispositions";
import {
  listWorkSidebarModuleKeys,
  parseExpandableViewKey,
} from "@/components/iw/config/work-surface-index";

const ALL_DEPARTMENTS = Object.keys(DEPARTMENT_L1_BRIDGES) as DepartmentId[];

describe("domain route manifest runtime completeness", () => {
  it("resolves runtime for every domain-views SSOT module", () => {
    for (const [domainId, viewIds] of Object.entries(DOMAIN_VIEWS_SSOT)) {
      for (const viewId of viewIds) {
        expect(getRuntimeDomainView(domainId, viewId), `${domainId}/${viewId}`).toBeDefined();
      }
    }
  });

  it("resolves runtime for every declared domain route (manifest + legacy)", () => {
    const missing: string[] = [];
    for (const [domainId, viewIds] of Object.entries(domainRouteManifest)) {
      for (const viewId of viewIds) {
        if (!getRuntimeDomainView(domainId, viewId)) {
          missing.push(`${domainId}/${viewId}`);
        }
      }
    }
    expect(missing, missing.join(", ")).toEqual([]);
  });

  it.each(ALL_DEPARTMENTS)(
    "every exposed Work sidebar row is runtime-bound for %s",
    (departmentId) => {
      for (const key of listWorkSidebarModuleKeys(departmentId, "SAAS_TECH")) {
        const { domainId, viewId } = parseExpandableViewKey(key);
        const disposition = classifyWorkRow(domainId, viewId);
        expect(disposition.kind, key).toBe("runtime-bound");
        expect(getRuntimeDomainView(domainId, viewId), key).toBeDefined();
      }
    }
  );
});
