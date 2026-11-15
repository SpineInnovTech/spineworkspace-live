/**
 * Runtime disposition for every Work sidebar row (domainId + viewId).
 * Navigation inventory ≠ operational coverage; unresolved rows stay explicit.
 */

import {
  listDomainViewModuleIds,
  listDomainWorkViewIds,
  listWorkSidebarModuleKeys,
  parseExpandableViewKey,
} from "@/components/iw/config/work-surface-index";
import { getRuntimeDomainView } from "@/components/l1/domain-view-runtime-registry";
import {
  DEPARTMENT_L1_BRIDGES,
  type DepartmentId,
  type IndustryId,
} from "@/components/iw/config/workbench-catalog";

export type WorkRowDispositionKind = "runtime-bound" | "platform-owned" | "awaiting-implementation";

export interface WorkRowDisposition {
  kind: WorkRowDispositionKind;
  /** Human-readable; required when not runtime-bound */
  reason?: string;
  binding?: "ssot-module" | "route-supplement" | "l1-projection" | "platform-surface";
}

const PLATFORM_OWNED_KEYS = new Set<string>([
  "platform:integration-manager",
  "platform:capability-manager",
]);

function workKey(domainId: string, viewId: string): string {
  return `${domainId}:${viewId}`;
}

export function classifyWorkRow(domainId: string, viewId: string): WorkRowDisposition {
  const key = workKey(domainId, viewId);
  if (PLATFORM_OWNED_KEYS.has(key)) {
    return {
      kind: "platform-owned",
      reason: "Owned by Platform navigation; not a domain Work surface.",
      binding: "platform-surface",
    };
  }

  const runtime = getRuntimeDomainView(domainId, viewId);
  if (runtime) {
    const ssot = listDomainViewModuleIds(domainId).includes(viewId);
    return {
      kind: "runtime-bound",
      binding: ssot ? "ssot-module" : "route-supplement",
    };
  }

  return {
    kind: "awaiting-implementation",
    reason: `No authorized L1 or domain-views loader for ${domainId}/${viewId}.`,
  };
}

export function workRowUnavailableMessage(disposition: WorkRowDisposition, label: string): string {
  if (disposition.kind === "runtime-bound") return "";
  if (disposition.kind === "platform-owned") {
    return `${label} is configured under Platform, not Domain Work. ${disposition.reason ?? ""}`.trim();
  }
  return `${label} is unavailable. ${disposition.reason ?? "Implementation pending."}`;
}

/** Enumerate exposed Work rows for a role with disposition (founder CS preserved at caller). */
export function enumerateWorkRowDispositions(
  departmentId: DepartmentId,
  industry: IndustryId
): { key: string; domainId: string; viewId: string; disposition: WorkRowDisposition }[] {
  return listWorkSidebarModuleKeys(departmentId, industry).map((key) => {
    const { domainId, viewId } = parseExpandableViewKey(key);
    return { key, domainId, viewId, disposition: classifyWorkRow(domainId, viewId) };
  });
}

/** Domains with Work inventory in DOMAIN_VIEWS_SSOT plus legacy route domains used in bridges. */
export const RUNTIME_CLOSURE_PRIORITY_DOMAINS = [
  ...Object.keys(DEPARTMENT_L1_BRIDGES).flatMap(
    (dept) => DEPARTMENT_L1_BRIDGES[dept as DepartmentId].domains
  ),
  "humanresources",
  "legal",
  "support",
  "founderops",
  "founder",
  "student-teacher",
] as const;

export function listRuntimeClosureGaps(domainId: string): string[] {
  return listDomainWorkViewIds(domainId).filter((viewId) => {
    return classifyWorkRow(domainId, viewId).kind !== "runtime-bound";
  });
}

export function departmentBridgeDomains(departmentId: DepartmentId): readonly string[] {
  return DEPARTMENT_L1_BRIDGES[departmentId].domains;
}
