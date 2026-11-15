"use client";

/**
 * Revenue Operations — Deals View
 *
 * Governed operational surface matching Spine InnovLabs marketing design system tokens
 * (#0176D3, #032D60, #1BA784) and UI Bakery-style editable table & decision workflows.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import { getDomainViewPreset } from "@/components/l1/shared/domain-view-presets";

export function RevopsDealsView() {
  const preset = getDomainViewPreset("revops", "deals");
  return (
    <EditableDomainView
      domainId="revops"
      domainLabel="Revenue Operations"
      viewId="deals"
      viewTitle={preset.viewTitle}
      viewDescription={preset.viewDescription}
      kpis={preset.kpis}
      initialRecords={preset.initialRecords}
      heroRecord={preset.heroRecord}
    />
  );
}

export default RevopsDealsView;
