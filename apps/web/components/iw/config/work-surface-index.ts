/**
 * **Work** sidebar lists one nav row per domain view module under
 * `components/domain-views/<domain>/views/*.tsx` (`DOMAIN_VIEWS_SSOT`).
 *
 * Onboarding department → `DEPARTMENT_L1_BRIDGES.domains` (native or composed).
 * Composed roles merge SSOT modules from every bridged domain (industry-ordered).
 */

import { DOMAIN_VIEWS_SSOT } from "@/components/domain-views/domain-views-ssot";
import { domainRouteManifest } from "@/components/l1/domain-route-manifest";
import { PROJECTION_DOMAIN_VIEW_PACKAGE } from "@/lib/projection-registry/domain-view-donor-paths";
import type { ProjectionId } from "@/lib/projection-registry/types";
import { domainViewDisplayName } from "@/components/domain-views/domain-view-display-names";
import type { NavItem } from "@/components/iw/config/nav";
import {
  DEPARTMENT_L1_BRIDGES,
  type DepartmentId,
  type IndustryId,
} from "@/components/iw/config/workbench-catalog";
import { LayoutDashboard } from "lucide-react";

const INDUSTRY_DOMAIN_PRIORITIES: Partial<Record<IndustryId, string[]>> = {
  SAAS_TECH: ["revops", "salesops", "account-success", "product-engineering", "it-admin"],
  PROFESSIONAL_SERVICES: ["bizops", "service", "finance", "revops"],
  HEALTHCARE: ["service", "account-success", "it-admin", "bizops"],
  EDUCATION: ["service", "personal", "marketing", "bizops"],
  MANUFACTURING: ["bizops", "procurement", "service", "finance"],
  AUTOMOTIVE: ["service", "procurement", "bizops", "revops"],
  RETAIL_COMMERCE: ["marketing", "salesops", "revops", "service", "finance"],
  FINANCIAL_SERVICES: ["finance", "revops", "service", "it-admin"],
  LOGISTICS: ["bizops", "service", "procurement", "it-admin"],
  MEDIA: ["marketing", "revops", "salesops", "product-engineering"],
  PUBLIC_SECTOR: ["service", "bizops", "it-admin", "finance"],
};

/** Onboarding department → canonical Spine projection id. */
export const DEPARTMENT_SPINE_PROJECTION: Record<DepartmentId, ProjectionId> = {
  executive: "founder",
  "customer-success": "account-success",
  sales: "sales",
  support: "support",
  "project-management": "operations",
  marketing: "marketing",
  "business-operations": "businessops",
  technology: "productengineering",
  hr: "humanresources",
  finance: "finance",
  legal: "legal",
  personal: "personal",
};

const MINIMAL_VIEW_PREFERENCE = [
  "cs-today",
  "bizops-today",
  "dashboard",
  "home",
  "operations-center",
  "pipeline",
] as const;

export type UnifiedWorkSurfaceMode = "spine-projection" | "domain-l1";

export interface UnifiedWorkSurface {
  mode: UnifiedWorkSurfaceMode;
  spineProjectionId: ProjectionId;
  /** Primary L1 domain package for this role (industry-ordered). */
  primaryDomainId: string;
  /** View shown first inside the single Work surface. */
  entryViewId: string;
  /** Keys `domainId:viewId` — domain view modules (SSOT) + route supplements, in-surface tabs. */
  expandableViewIds: readonly string[];
}

/** View ids backed by `domain-views/<domain>/views/*.tsx` (SSOT inventory). */
export function listDomainViewModuleIds(domainId: string): readonly string[] {
  return DOMAIN_VIEWS_SSOT[domainId as keyof typeof DOMAIN_VIEWS_SSOT] ?? [];
}

export function getIndustryOrderedDomains(domains: readonly string[], industry: IndustryId): string[] {
  const priorities = INDUSTRY_DOMAIN_PRIORITIES[industry] ?? [];
  const bridgeOrder = new Map(domains.map((domainId, index) => [domainId, index]));
  return [...domains].sort((left, right) => {
    const leftIndex = priorities.indexOf(left);
    const rightIndex = priorities.indexOf(right);
    if (leftIndex !== -1 || rightIndex !== -1) {
      if (leftIndex === -1) return 1;
      if (rightIndex === -1) return -1;
      return leftIndex - rightIndex;
    }
    return (bridgeOrder.get(left) ?? 0) - (bridgeOrder.get(right) ?? 0);
  });
}

export function pickMinimalDomainViewId(domainId: string): string {
  const modules = listDomainViewModuleIds(domainId);
  for (const candidate of MINIMAL_VIEW_PREFERENCE) {
    if (modules.includes(candidate)) return candidate;
  }
  const routes = domainRouteManifest[domainId] ?? [];
  for (const candidate of MINIMAL_VIEW_PREFERENCE) {
    if (routes.includes(candidate)) return candidate;
  }
  return modules[0] ?? routes[0] ?? "dashboard";
}

/** Founder Account Success Work list is SSOT-only (32 modules); do not replace with route-manifest IDs. */
export const FOUNDER_SSOT_ONLY_WORK_DOMAINS = new Set<string>(["account-success"]);

function mergeViewIds(domainId: string): string[] {
  const modules = [...listDomainViewModuleIds(domainId)];
  const manifest = domainRouteManifest[domainId] ?? [];
  const moduleSet = new Set(modules);
  const extras = manifest.filter((id) => !moduleSet.has(id));
  return [...modules, ...extras];
}

/**
 * @deprecated For **sidebar Work topology**, use `composeWorkMenu` from
 * `@spineworkspace/workbench-config` (gateway/profile `workMenu`). This inventory
 * lists every domain-view module that exists — not the effective Work menu after
 * relocations, permissions, or maturation.
 */
/** Work sidebar view ids: SSOT modules, plus route supplements except founder-preserved domains. */
export function listDomainWorkViewIds(domainId: string): readonly string[] {
  if (FOUNDER_SSOT_ONLY_WORK_DOMAINS.has(domainId)) {
    return listDomainViewModuleIds(domainId);
  }
  return mergeViewIds(domainId);
}

/** Domain view modules (SSOT order first) for Work in-surface tabs. */
function collectExpandableViews(domainIds: readonly string[]): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const domainId of domainIds) {
    for (const viewId of mergeViewIds(domainId)) {
      const key = `${domainId}:${viewId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      ordered.push(key);
    }
  }
  return ordered;
}

/** Parse keys from {@link collectExpandableViews}. */
export function parseExpandableViewKey(key: string): { domainId: string; viewId: string } {
  const sep = key.indexOf(":");
  if (sep === -1) return { domainId: key, viewId: "dashboard" };
  return { domainId: key.slice(0, sep), viewId: key.slice(sep + 1) };
}

function projectionPackageAlignsWithDomain(
  spineProjectionId: ProjectionId,
  primaryDomainId: string
): boolean {
  const pkg = PROJECTION_DOMAIN_VIEW_PACKAGE[spineProjectionId];
  if (!pkg) return false;
  if (pkg === primaryDomainId) return true;
  if (spineProjectionId === "sales" && (primaryDomainId === "salesops" || primaryDomainId === "revops")) {
    return true;
  }
  if (spineProjectionId === "support" && primaryDomainId === "service") return true;
  if (spineProjectionId === "service" && primaryDomainId === "service") return true;
  if (spineProjectionId === "businessops" && primaryDomainId === "bizops") return true;
  if (spineProjectionId === "productengineering" && primaryDomainId === "product-engineering") {
    return true;
  }
  if (spineProjectionId === "founder" && (primaryDomainId === "bizops" || primaryDomainId === "revops")) {
    return true;
  }
  if (spineProjectionId === "finance" && primaryDomainId === "finance") return true;
  if (spineProjectionId === "marketing" && primaryDomainId === "marketing") return true;
  if (spineProjectionId === "personal" && primaryDomainId === "personal") return true;
  if (spineProjectionId === "account-success" && primaryDomainId === "account-success") return true;
  if (spineProjectionId === "support" && primaryDomainId === "service") return true;
  if (
    spineProjectionId === "operations" &&
    (primaryDomainId === "bizops" || primaryDomainId === "product-engineering")
  ) {
    return true;
  }
  if (
    spineProjectionId === "humanresources" &&
    (primaryDomainId === "humanresources" || primaryDomainId === "bizops")
  ) {
    return true;
  }
  if (
    spineProjectionId === "legal" &&
    (primaryDomainId === "legal" || primaryDomainId === "procurement" || primaryDomainId === "bizops")
  ) {
    return true;
  }
  return false;
}

/** Resolves primary domain, default entry view, and in-surface tab keys for legacy workbench paths. */
export function resolveUnifiedWorkSurface(
  departmentId: DepartmentId,
  industry: IndustryId
): UnifiedWorkSurface {
  const bridge = DEPARTMENT_L1_BRIDGES[departmentId];
  const spineProjectionId = DEPARTMENT_SPINE_PROJECTION[departmentId];
  const orderedDomains = getIndustryOrderedDomains(bridge.domains, industry);
  const primaryDomainId = orderedDomains[0] ?? bridge.domains[0] ?? "bizops";
  const entryViewId = pickMinimalDomainViewId(primaryDomainId);
  const expandableKeys = collectExpandableViews(orderedDomains);

  const spineAligned =
    bridge.coverage === "composed" ||
    projectionPackageAlignsWithDomain(spineProjectionId, primaryDomainId);

  const mode: UnifiedWorkSurfaceMode = spineAligned ? "spine-projection" : "domain-l1";

  return {
    mode,
    spineProjectionId,
    primaryDomainId,
    entryViewId,
    expandableViewIds: expandableKeys,
  };
}

export function workNavItemId(domainId: string, viewId: string): string {
  return `work:${domainId}:${viewId}`;
}

export function parseWorkNavItemId(
  navId: string
): { domainId: string; viewId: string } | null {
  if (!navId.startsWith("work:")) return null;
  const rest = navId.slice("work:".length);
  const sep = rest.indexOf(":");
  if (sep <= 0) return null;
  return { domainId: rest.slice(0, sep), viewId: rest.slice(sep + 1) };
}

/** Expected Work sidebar module count for a role (SSOT modules across bridged domains). */
export function expectedWorkSidebarModuleCount(
  departmentId: DepartmentId,
  industry: IndustryId
): number {
  return listWorkSidebarModuleKeys(departmentId, industry).length;
}

/** Sidebar Work rows — SSOT modules; route supplements for non–Account Success domains. */
export function listWorkSidebarModuleKeys(
  departmentId: DepartmentId,
  industry: IndustryId
): string[] {
  const bridge = DEPARTMENT_L1_BRIDGES[departmentId];
  const orderedDomains = getIndustryOrderedDomains(bridge.domains, industry);
  const keys: string[] = [];
  const seen = new Set<string>();
  for (const domainId of orderedDomains) {
    for (const viewId of listDomainWorkViewIds(domainId)) {
      const key = `${domainId}:${viewId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      keys.push(key);
    }
  }
  return keys;
}

/**
 * Legacy compatibility: flat domain-view inventory as nav rows (IW workspace-shell).
 * **Not** the product sidebar authority — see `composeWorkMenu` + `ia-sidebar`.
 */
export function buildWorkSidebarNavItems(
  departmentId: DepartmentId,
  industry: IndustryId
): NavItem[] {
  return listWorkSidebarModuleKeys(departmentId, industry).map((key) => {
    const { domainId, viewId } = parseExpandableViewKey(key);
    return {
      id: workNavItemId(domainId, viewId),
      label: domainViewDisplayName(domainId, viewId),
      icon: LayoutDashboard,
    };
  });
}

export function defaultWorkNavItemId(
  departmentId: DepartmentId,
  industry: IndustryId
): string | null {
  const surface = resolveUnifiedWorkSurface(departmentId, industry);
  const key = `${surface.primaryDomainId}:${surface.entryViewId}`;
  const keys = listWorkSidebarModuleKeys(departmentId, industry);
  const pick = keys.includes(key) ? key : keys[0];
  if (!pick) return null;
  const { domainId, viewId } = parseExpandableViewKey(pick);
  return workNavItemId(domainId, viewId);
}
