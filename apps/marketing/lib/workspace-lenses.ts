import {
  estateProjectionIdForLabel,
  resolveSolutionEntry,
  safeWorkspacePath,
  SOLUTION_COMPOSITIONS,
} from "@spineworkspace/workbench-config";
import { appAuthUrl, SITE_LINKS } from "./site-links";
import { SOLUTION_COMPOSITION_PATHS } from "./solution-composition-paths";
export { appAuthUrl, oneAccessAuthUrl } from "./site-links";

import {
  AUTH_ORIGIN,
  SPINE_INNOVLABS_CANONICAL_URL,
  SPINE_INNOVLABS_SITE,
  SPINE_INNOVTECH_CANONICAL_URL,
  SPINE_INNOVTECH_SITE,
  SPINE_WORKSPACE_APEX,
  SPINE_WORKSPACE_APP,
} from "./runtime-url-bindings";

export {
  AUTH_ORIGIN,
  SPINE_INNOVLABS_CANONICAL_URL,
  SPINE_INNOVLABS_SITE,
  SPINE_INNOVTECH_CANONICAL_URL,
  SPINE_INNOVTECH_SITE,
  SPINE_WORKSPACE_APEX,
  SPINE_WORKSPACE_APP,
};

/** Public lens doors on `*.spineworkspace.com` — sign-in entry only, not separate products. */
export type WorkspaceLens = {
  /** First DNS label (stable host). */
  hostLabel: string;
  /** Display name for the work lens. */
  title: string;
  workLine: string;
  body: string;
  example?: { label: string; sources: string };
  /** Canonical projection hint after auth (non-authoritative). */
  projectionId: string;
};

const LENS_ROWS: Omit<WorkspaceLens, "projectionId">[] = [
  {
    hostLabel: "account-success",
    title: "Account Success",
    workLine: "The renewal, with the issue still attached.",
    body:
      "You will see tasks, queues, and approvals for the accounts you cover. Support, billing, and product evidence appear when they are connected. A missing source stays missing.",
    example: { label: "Illustrative: renewal approaching, ticket open, invoice late.", sources: "Support, Billing, Product" },
  },
  {
    hostLabel: "technical-account-success",
    title: "Technical Account Success",
    workLine: "The customer’s technical risk, beside the account it belongs to.",
    body:
      "You will see adoption gaps, open defects, and the renewal they touch, when those sources are linked. An unlinked incident stays unlinked.",
    example: { label: "Ingestion warning on an account with a renewal in view.", sources: "Product, Issues" },
  },
  {
    hostLabel: "businessops",
    title: "Business Operations",
    workLine: "The handoff, the blocked step, and the evidence for both.",
    body:
      "You will see queues, owners, and waiting-on state. Cross-team work stays labeled with its source. This lens does not invent a company-wide score.",
    example: { label: "A handoff waiting on acceptance.", sources: "Work, Billing" },
  },
  {
    hostLabel: "finance",
    title: "Finance",
    workLine: "What is unpaid, on what terms, without a made-up health score.",
    body:
      "You will see invoices, terms, and the work attached to them. Billing evidence stays billing evidence.",
    example: { label: "An invoice past due.", sources: "Billing, Contract" },
  },
  {
    hostLabel: "sales",
    title: "Sales",
    workLine: "The commitment that stopped, with the reason still visible.",
    body:
      "You will see the deal, the buyer, and the forecast labeled as forecast. A silent champion is a gap, not a score.",
    example: { label: "An expansion in review.", sources: "CRM, Forecast" },
  },
  {
    hostLabel: "revops",
    title: "Revenue Operations",
    workLine: "Funnel velocity, quota attainment, and the operational truth behind the forecast.",
    body:
      "You will see conversion funnels, quota allocations, and CRM hygiene signals linked to actual revenue events. Forecast drift is measured from evidence, not intuition.",
    example: { label: "Funnel leakage between opportunity stage 3 and contract generation.", sources: "CRM, Billing, Pipeline" },
  },
  {
    hostLabel: "marketing",
    title: "Marketing",
    workLine: "The campaign, and the accounts it is supposed to reach.",
    body:
      "You will see campaigns and the accounts you are allowed to see. Support or sales context appears only when it is connected and permitted.",
    example: { label: "A campaign touching accounts with open issues.", sources: "Campaign, Support" },
  },
  {
    hostLabel: "content",
    title: "Content",
    workLine: "The draft, and the account or campaign it serves.",
    body:
      "A draft is not a published outcome. You will see content work and the evidence it is linked to. Unlinked work stays unlinked.",
    example: { label: "A brief waiting on the account story.", sources: "Documents, CRM" },
  },
  {
    hostLabel: "service",
    title: "Services",
    workLine: "The client commitment, and the delivery evidence beside it.",
    body:
      "You will see client work, the next commitment, and the sources that support it. Delivery status is not invented from a template.",
    example: { label: "A client handoff waiting on acceptance.", sources: "Work, Documents" },
  },
  {
    hostLabel: "productengineering",
    title: "Product & Engineering",
    workLine: "The request that has not shipped, beside the account that asked.",
    body:
      "You will see defects, traces, and customer impact only when they are linked. Impact that is not linked is shown as not linked.",
    example: { label: "An open defect and a customer request.", sources: "Issues, Product" },
  },
  {
    hostLabel: "personal",
    title: "Personal",
    workLine: "Your work. Your context. Not the company’s by default.",
    body:
      "Personal context stays yours. It becomes shared organizational context only through governance. This door does not open company records you are not a member of.",
    example: { label: "A personal task with a note that has not been shared.", sources: "Personal" },
  },
  {
    hostLabel: "humanresources",
    title: "Human Resources",
    workLine: "The people work that is in scope, with the evidence that belongs to it.",
    body:
      "You will see HR work you are allowed to see. Other lenses’ customer records are not part of this door. Sensitive people data is not illustrated with fake employee metrics.",
    example: { label: "An approval waiting on a people process.", sources: "HR" },
  },
  {
    hostLabel: "legal",
    title: "Legal",
    workLine: "The review, the terms, and the work that cannot move until they are accepted.",
    body:
      "You will see legal review items and the evidence attached to them. A commercial number is not a legal conclusion.",
    example: { label: "Terms in review on an expansion.", sources: "Contract, CRM" },
  },
  {
    hostLabel: "support",
    title: "Support",
    workLine: "The issue, and the account it puts at risk.",
    body:
      "You will see the queue, the ticket, and the account link when it exists. A missing account link stays missing.",
    example: { label: "A priority ticket with a renewal nearby.", sources: "Support, CRM" },
  },
  {
    hostLabel: "founderops",
    title: "Founder Operations",
    workLine: "What needs a decision today.",
    body:
      "You will see cross-team work, open authority, and unresolved conflict that you are allowed to see. Not a fabricated command center. A figure appears only when the evidence is owned.",
    example: { label: "A renewal, an unpaid invoice, and an open decision.", sources: "Account, Billing, Calendar" },
  },
  {
    hostLabel: "ops",
    title: "Ops",
    workLine: "The incident, its owner, and the next mitigation step.",
    body: "Review incident severity, acknowledgements and mitigation history in your Ops workbench.",
    example: { label: "An incident awaiting acknowledgement.", sources: "Incidents" },
  },
];

function projectionForHostLabel(hostLabel: string): string {
  const mapped = estateProjectionIdForLabel(hostLabel);
  return mapped ?? hostLabel;
}

export const WORKSPACE_LENS_DOORS: readonly WorkspaceLens[] = LENS_ROWS.map((row) => ({
  ...row,
  projectionId: projectionForHostLabel(row.hostLabel),
}));

const byHostLabel = new Map(WORKSPACE_LENS_DOORS.map((l) => [l.hostLabel, l]));

export const LENS_HOST_LABELS = new Set(WORKSPACE_LENS_DOORS.map((l) => l.hostLabel));

/**
 * Solution composition hosts (ADR-2026-11-16-06) that are not doors themselves,
 * mapped to the door their solution card already links to. A composition host keeps
 * its own label for the authentication hand-off, which the Solution Entry Contract
 * resolves, so sign-in carries the composition entry; only the page content is shared.
 */
const COMPOSITION_DOOR_BY_LABEL: ReadonlyMap<string, string> = new Map(
  SOLUTION_COMPOSITIONS.filter((composition) => !LENS_HOST_LABELS.has(composition.hostLabel)).flatMap(
    (composition) => {
      const slug = SOLUTION_COMPOSITION_PATHS[composition.id].replace(/^\/solutions\//, "");
      const target = resolveSolutionEntry(slug)?.publicSolutionSlug;
      const door = WORKSPACE_LENS_DOORS.find(
        (lens) => resolveSolutionEntry(lens.hostLabel)?.publicSolutionSlug === target
      );
      return door ? [[composition.hostLabel, door.hostLabel] as const] : [];
    }
  )
);

/** Composition hosts this app serves in addition to the lens doors. */
export const COMPOSITION_HOST_LABELS: ReadonlySet<string> = new Set(COMPOSITION_DOOR_BY_LABEL.keys());

/** True for every public door label: the lens doors and the solution composition hosts. */
export function isDoorHostLabel(label: string): boolean {
  return LENS_HOST_LABELS.has(label) || COMPOSITION_DOOR_BY_LABEL.has(label);
}

export function lensDoorHost(hostname: string): string | null {
  const bare = hostname.split(":")[0]?.toLowerCase() ?? "";
  const parts = bare.split(".");
  if (parts.length < 3) return null;
  const label = parts[0];
  if (!label || label === "www") return null;
  return isDoorHostLabel(label) ? label : null;
}

export function getLensFromHost(hostname: string): WorkspaceLens | null {
  const label = lensDoorHost(hostname);
  if (!label) return null;
  return byHostLabel.get(label) ?? byHostLabel.get(COMPOSITION_DOOR_BY_LABEL.get(label) ?? "") ?? null;
}

export function lensOrigin(hostLabel: string): string {
  return `https://${hostLabel}.spineworkspace.com`;
}

/** Post-auth path (relative) after auth — hints only; One Access is authoritative. */
const LENS_DEDICATED_WORK_ENTRY: Readonly<Partial<Record<string, string>>> = {
  personal: "/workspace/personal/notes",
  "account-success": "/workspace/work/account-success/dashboard",
  "technical-account-success": "/workspace/work/technical-account-success/dashboard",
  founderops: "/workspace/work/founderops/company-overview",
};

export function lensPostAuthNextPath(hostLabel: string): string {
  const entry = resolveSolutionEntry(hostLabel);
  // A composition host such as `executive` uses the dedicated entry of the solution it resolves to.
  const dedicated =
    LENS_DEDICATED_WORK_ENTRY[hostLabel] ??
    (entry ? LENS_DEDICATED_WORK_ENTRY[entry.publicSolutionSlug] : undefined);
  if (dedicated) return dedicated;
  if (!entry) return "/workspace/my-work";
  return `/workspace/work/${entry.operationalProjection}/${entry.defaultView}`;
}

/** Post-auth entry: same tenant, lens selected in the app shell (host is non-authoritative hint). */
export function lensAuthReturnUrl(hostLabel: string): string {
  return `${SITE_LINKS.app}${lensPostAuthNextPath(hostLabel)}`;
}

export function lensSignInUrl(hostLabel: string, requestedNext?: string | null): string {
  return appAuthUrl("login", {
    next: safeWorkspacePath(requestedNext) ?? lensPostAuthNextPath(hostLabel),
    entryDomain: isDoorHostLabel(hostLabel) ? hostLabel : null,
  });
}

export function lensSignUpUrl(hostLabel: string, requestedNext?: string | null): string {
  return appAuthUrl("signup", {
    next: safeWorkspacePath(requestedNext) ?? lensPostAuthNextPath(hostLabel),
    entryDomain: isDoorHostLabel(hostLabel) ? hostLabel : null,
  });
}
