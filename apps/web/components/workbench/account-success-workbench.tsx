"use client";

/**
 * Account Success Workbench — Customer Success & Relationship Retention surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (var(--iw-primary), var(--iw-navy), var(--iw-spine), var(--iw-border), rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and health/renewal reviews.
 *
 * ZERO-FIXTURE CANON:
 * Retention KPIs, accounts, and health risks hydrate from authorized Spine projections;
 * no synthetic company names or hardcoded currencies.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI } from "@/components/l1/shared/editable-domain-view";

const CS_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Gross Retention Rate", value: "—", subtext: "Awaiting projection", highlight: true },
  { id: "kpi-2", label: "Net Revenue Retention", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-3", label: "Accounts at Risk", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-4", label: "Upcoming Renewals", value: "—", subtext: "Awaiting projection" },
];

export function AccountSuccessWorkbench() {
  return (
    <EditableDomainView
      domainId="account-success"
      domainLabel="Customer Success"
      viewId="overview"
      viewTitle="Account Success Workbench"
      viewDescription="Customer lifecycle, account health scores, renewal operations, commitments, and relationship value."
      kpis={CS_KPIS}
      initialRecords={[]}
      columns={[
        { key: "id", label: "Account ID", align: "left" },
        { key: "title", label: "Account Name / Milestone", align: "left" },
        { key: "status", label: "Health / Status", align: "left" },
        { key: "category", label: "Tier / Category", align: "left" },
        { key: "owner", label: "CSM", align: "left" },
        { key: "date", label: "Target / Renewal", align: "left" },
      ]}
    />
  );
}

export default AccountSuccessWorkbench;
