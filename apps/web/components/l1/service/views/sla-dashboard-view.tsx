"use client";

/**
 * Customer Service & Support — Sla-dashboard View
 *
 * Governed operational surface matching Spine InnovLabs marketing design system tokens
 * (var(--iw-primary), var(--iw-navy), var(--iw-spine)) and UI Bakery-style editable table & decision workflows.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import { getDomainViewPreset } from "@/components/l1/shared/domain-view-presets";

export function ServiceSlaDashboardView() {
  const preset = getDomainViewPreset("service", "sla-dashboard");
  return (
    <EditableDomainView
      domainId="service"
      domainLabel="Customer Service & Support"
      viewId="sla-dashboard"
      viewTitle={preset.viewTitle}
      viewDescription={preset.viewDescription}
      kpis={preset.kpis}
      initialRecords={preset.initialRecords}
      heroRecord={preset.heroRecord}
    />
  );
}

export default ServiceSlaDashboardView;
