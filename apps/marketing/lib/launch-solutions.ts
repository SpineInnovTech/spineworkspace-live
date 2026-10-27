/**
 * Launch Solutions — subdomain-first product entry (founder lock).
 *
 * Content narratives come from the Product Website Content Master (22 Oct 2026)
 * §§10–15. Destinations are `{host}.spineworkspace.com` DomainDoors, not apex
 * `/solutions/{slug}` pages. Apex paths 308 here so bookmarks survive.
 *
 * Hostname is a projection hint after login — One Access remains authoritative.
 */

import { resolveSolutionEntry } from "@spineworkspace/workbench-config";
import { subdomainWorkspaceUrl, solutionWorkspaceUrl } from "./runtime-url-bindings";
import type { SolutionDomain } from "./solution-domain-views";

export type LaunchSolutionId =
  | "account-success"
  | "technical-account-success"
  | "sales"
  | "revops"
  | "marketing"
  | "content"
  | "service"
  | "support"
  | "productengineering"
  | "finance"
  | "humanresources"
  | "legal"
  | "founderops"
  | "operations"
  | "personal"
  | "ops";

export type LaunchSolution = {
  id: LaunchSolutionId;
  /** DNS label for `{host}.spineworkspace.com`. */
  hostLabel: string;
  /** Nav / footer label (Content Master §00). */
  navLabel: string;
  /** Former apex path — kept for 308 + content keys. */
  apexPath: `/solutions/${string}`;
  /** Workbench preview domain id. */
  previewDomain: SolutionDomain;
  /** `/get-started?workflow=` value. */
  workflowParam: string;
  /** Initial focus callout in Content Master. */
  initialFocus: boolean;
  /** Optional historical or alternative aliases. */
  aliases?: readonly string[];
};

/**
 * 13 canonical domain solutions matching the unified architecture.
 */
export const CANONICAL_LAUNCH_SOLUTIONS: readonly LaunchSolution[] = [
  {
    id: "account-success",
    hostLabel: "account-success",
    navLabel: "Account Success",
    apexPath: "/solutions/account-success",
    previewDomain: "account-success",
    workflowParam: "account-success",
    initialFocus: true,
    aliases: ["cs", "accounts", "success"],
  },
  {
    id: "technical-account-success",
    hostLabel: "technical-account-success",
    navLabel: "Technical Account Success",
    apexPath: "/solutions/technical-account-success",
    previewDomain: "technical-account-success",
    workflowParam: "technical-account-success",
    initialFocus: true,
    aliases: ["tam", "technical-success"],
  },
  {
    id: "sales",
    hostLabel: "sales",
    navLabel: "Sales",
    apexPath: "/solutions/sales",
    previewDomain: "sales",
    workflowParam: "sales",
    initialFocus: false,
    aliases: ["revenue"],
  },
  {
    id: "revops",
    hostLabel: "revops",
    navLabel: "RevOps",
    apexPath: "/solutions/revops",
    previewDomain: "revops",
    workflowParam: "revops",
    initialFocus: false,
    aliases: ["revenue-ops"],
  },
  {
    id: "marketing",
    hostLabel: "marketing",
    navLabel: "Marketing",
    apexPath: "/solutions/marketing",
    previewDomain: "marketing",
    workflowParam: "marketing",
    initialFocus: false,
    aliases: ["demand", "growth"],
  },
  {
    id: "content",
    hostLabel: "content",
    navLabel: "Content",
    apexPath: "/solutions/content",
    previewDomain: "content",
    workflowParam: "content",
    initialFocus: false,
    aliases: ["editorial"],
  },
  {
    id: "service",
    hostLabel: "service",
    navLabel: "Services",
    apexPath: "/solutions/service",
    previewDomain: "service",
    workflowParam: "service",
    initialFocus: false,
    aliases: ["services", "delivery", "ps"],
  },
  {
    id: "support",
    hostLabel: "support",
    navLabel: "Support",
    apexPath: "/solutions/support",
    previewDomain: "support",
    workflowParam: "support",
    initialFocus: false,
    aliases: ["customer-support", "helpdesk"],
  },
  {
    id: "productengineering",
    hostLabel: "productengineering",
    navLabel: "Product & Engineering",
    apexPath: "/solutions/productengineering",
    previewDomain: "productengineering",
    workflowParam: "productengineering",
    initialFocus: false,
    aliases: ["engineering", "product", "eng", "product-engineering"],
  },
  {
    id: "finance",
    hostLabel: "finance",
    navLabel: "Finance",
    apexPath: "/solutions/finance",
    previewDomain: "finance",
    workflowParam: "finance",
    initialFocus: false,
    aliases: ["finops", "fpna"],
  },
  {
    id: "humanresources",
    hostLabel: "humanresources",
    navLabel: "Human Resources",
    apexPath: "/solutions/humanresources",
    previewDomain: "humanresources",
    workflowParam: "humanresources",
    initialFocus: false,
    aliases: ["hr", "people", "talent"],
  },
  {
    id: "legal",
    hostLabel: "legal",
    navLabel: "Legal",
    apexPath: "/solutions/legal",
    previewDomain: "legal",
    workflowParam: "legal",
    initialFocus: false,
    aliases: ["contracts", "compliance", "counsel"],
  },
  {
    id: "founderops",
    hostLabel: "founderops",
    navLabel: "Founder & Operations",
    apexPath: "/solutions/founderops",
    previewDomain: "founderops",
    workflowParam: "founderops",
    initialFocus: false,
    aliases: ["founder", "founder-ops", "executive"],
  },
] as const;

/** Business Operations has its own public door and authorized projection. */
const OPERATIONS_ENTRY: LaunchSolution = {
  id: "operations",
  hostLabel: "businessops",
  navLabel: "Business Operations",
  apexPath: "/solutions/operations",
  previewDomain: "operations",
  workflowParam: "operations",
  initialFocus: false,
  aliases: ["businessops", "bizops", "business-operations"],
};

export const LAUNCH_SOLUTIONS: readonly LaunchSolution[] = [
  ...CANONICAL_LAUNCH_SOLUTIONS,
  OPERATIONS_ENTRY,
  { id: "personal", hostLabel: "personal", navLabel: "Personal", apexPath: "/solutions/personal", previewDomain: "personal", workflowParam: "personal", initialFocus: false },
  { id: "ops", hostLabel: "ops", navLabel: "Ops", apexPath: "/solutions/ops", previewDomain: "ops", workflowParam: "ops", initialFocus: false },
] as const;

const BY_HOST = new Map<string, LaunchSolution>();
const BY_APEX = new Map<string, LaunchSolution>();
const BY_ID = new Map<LaunchSolutionId, LaunchSolution>();

// Populate canonical and alias lookups
for (const s of LAUNCH_SOLUTIONS) {
  BY_HOST.set(s.hostLabel, s);
  BY_APEX.set(s.apexPath, s);
  BY_ID.set(s.id, s);
}

// Special alias resolution for hosts
BY_HOST.set("businessops", OPERATIONS_ENTRY);

export function launchSolutionByHost(hostLabel: string): LaunchSolution | null {
  return BY_HOST.get(hostLabel.toLowerCase()) ?? null;
}

export function launchSolutionByApexPath(pathname: string): LaunchSolution | null {
  const bare =
    pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  const direct = BY_APEX.get(bare as LaunchSolution["apexPath"]);
  if (direct) return direct;

  if (bare.startsWith("/solutions/")) {
    const candidate = bare.replace("/solutions/", "");
    const entry = resolveSolutionEntry(candidate);
    if (entry) {
      if (entry.publicSolutionSlug === "operations") return OPERATIONS_ENTRY;
      return BY_ID.get(entry.publicSolutionSlug as LaunchSolutionId) ?? null;
    }
  }

  return null;
}

export function launchSolutionById(id: LaunchSolutionId): LaunchSolution {
  const row = BY_ID.get(id);
  if (!row) throw new Error(`Unknown launch solution: ${id}`);
  return row;
}

/** Absolute public URL for the DomainDoor on this solution's subdomain. */
export function launchSolutionOrigin(solution: LaunchSolution): string {
  return subdomainWorkspaceUrl(solution.hostLabel);
}

/** Environment-aware entry; TEST and previews do not escape to production. */
export function launchSolutionHref(solution: LaunchSolution): string {
  return solutionWorkspaceUrl(solution.hostLabel, solution.apexPath);
}

/** All public solution doors, including the founder hostname inventory. */
export function launchSolutionNavChildren(): { label: string; href: string }[] {
  return LAUNCH_SOLUTIONS.map((s) => ({
    label: s.navLabel,
    href: launchSolutionHref(s),
  }));
}

/**
 * If apex pathname is a launch solution detail page, return the absolute
 * subdomain URL for a permanent redirect. Overview `/solutions` stays on apex.
 */
export function launchSolutionApexRedirect(pathname: string): string | null {
  const match = launchSolutionByApexPath(pathname);
  if (!match) return null;
  return launchSolutionHref(match);
}
