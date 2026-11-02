"use client";

/**
 * IT & Systems Administration — Dashboard View
 *
 * Governed operational surface matching Spine InnovLabs marketing design system tokens
 * (var(--iw-primary), var(--iw-navy), var(--iw-spine)) and UI Bakery-style editable table & decision workflows.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import { getDomainViewPreset } from "@/components/l1/shared/domain-view-presets";

export function ItAdminDashboardView() {
  const preset = getDomainViewPreset("it-admin", "dashboard");
  return (
    <EditableDomainView
      domainId="it-admin"
      domainLabel="IT & Systems Administration"
      viewId="dashboard"
      viewTitle={preset.viewTitle}
      viewDescription={preset.viewDescription}
      kpis={preset.kpis}
      initialRecords={preset.initialRecords}
      heroRecord={preset.heroRecord}
    />
  );
}

export default ItAdminDashboardView;
