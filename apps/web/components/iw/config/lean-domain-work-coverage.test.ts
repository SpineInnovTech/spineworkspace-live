import { describe, expect, it } from "vitest";

import {
  listDomainViewModuleIds,
  listWorkSidebarModuleKeys,
  parseExpandableViewKey,
} from "@/components/iw/config/work-surface-index";
import { getRuntimeDomainView } from "@/components/l1/domain-view-runtime-registry";
import { getProjection } from "@/lib/projection-registry/registry";

/** Manifest view id → SSOT Work row id (inverse of spine bridge where needed). */
const MANIFEST_TO_SSOT_VIEW: Record<string, Record<string, string>> = {
  finance: { budget: "budgets" },
  service: {
    sla: "sla-dashboard",
    "sla-tracker": "sla-dashboard",
    csat: "satisfaction",
  },
  marketing: {
    "email-studio": "email-studio",
  },
};

const LEAN_NATIVE_ROLES = [
  { departmentId: "marketing" as const, domainId: "marketing", projectionId: "marketing" },
  { departmentId: "finance" as const, domainId: "finance", projectionId: "finance" },
  { departmentId: "support" as const, domainId: "service", projectionId: "support" },
];

describe("lean domain Work coverage (marketing, finance, support)", () => {
  it.each(LEAN_NATIVE_ROLES)(
    "Work sidebar includes every Spine manifest view for $projectionId",
    ({ departmentId, domainId, projectionId }) => {
      const manifestIds = getProjection(projectionId).views.map((view) => view.id);
      const ssotIds = new Set(listDomainViewModuleIds(domainId));
      const sidebarViewIds = new Set(
        listWorkSidebarModuleKeys(departmentId, "SAAS_TECH").map(
          (key) => parseExpandableViewKey(key).viewId
        )
      );
      const manifestToSsot = MANIFEST_TO_SSOT_VIEW[domainId] ?? {};

      for (const manifestId of manifestIds) {
        const ssotId = manifestToSsot[manifestId] ?? manifestId;
        expect(
          ssotIds.has(ssotId) || sidebarViewIds.has(ssotId),
          `missing Work module for manifest view ${manifestId}`
        ).toBe(true);
      }
    }
  );

  it.each(LEAN_NATIVE_ROLES)(
    "runtime resolves every Work module for $projectionId",
    ({ departmentId, domainId }) => {
      for (const key of listWorkSidebarModuleKeys(departmentId, "SAAS_TECH")) {
        const { domainId: keyDomain, viewId } = parseExpandableViewKey(key);
        expect(keyDomain).toBe(domainId);
        expect(getRuntimeDomainView(keyDomain, viewId)).toBeDefined();
      }
    }
  );
});
