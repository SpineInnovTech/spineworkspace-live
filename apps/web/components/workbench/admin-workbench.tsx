"use client";

/**
 * Admin Workbench — Organization Controls, Tenant Settings & Plan/Usage surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (var(--iw-primary), var(--iw-navy), var(--iw-spine), var(--iw-border), rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and governance reviews.
 *
 * ZERO-FIXTURE CANON:
 * Team member allocations, plan usage, and policy records hydrate from authorized Spine projections;
 * no synthetic members or hardcoded plan costs.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI } from "@/components/l1/shared/editable-domain-view";

const ADMIN_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Active Team Members", value: "—", subtext: "Awaiting projection", highlight: true },
  { id: "kpi-2", label: "Plan & Usage Posture", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-3", label: "Security Policies", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-4", label: "Tenant Boundary", value: "—", subtext: "Awaiting projection" },
];

export function AdminWorkbench() {
  return (
    <EditableDomainView
      domainId="it-admin"
      domainLabel="Administration"
      viewId="overview"
      viewTitle="Admin Workbench"
      viewDescription="Organization policy management, workspace administration, team member permissions, plan & usage controls."
      kpis={ADMIN_KPIS}
      initialRecords={[]}
      columns={[
        { key: "id", label: "Policy / Member ID", align: "left" },
        { key: "title", label: "Policy / Member Name", align: "left" },
        { key: "status", label: "Status", align: "left" },
        { key: "category", label: "Area", align: "left" },
        { key: "owner", label: "Admin", align: "left" },
        { key: "date", label: "Effective Date", align: "left" },
      ]}
    />
  );
}

export default AdminWorkbench;
