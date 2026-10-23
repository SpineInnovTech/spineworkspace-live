"use client";

/**
 * Product & Engineering — Incident-queue View
 *
 * Governed operational surface matching Spine InnovLabs marketing design system tokens
 * (#0176D3, #032D60, #1BA784) and UI Bakery-style editable table & decision workflows.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import { getDomainViewPreset } from "@/components/l1/shared/domain-view-presets";

export function ProductEngineeringIncidentQueueView() {
  const preset = getDomainViewPreset("product-engineering", "incident-queue");
  return (
    <EditableDomainView
      domainId="product-engineering"
      domainLabel="Product & Engineering"
      viewId="incident-queue"
      viewTitle={preset.viewTitle}
      viewDescription={preset.viewDescription}
      kpis={preset.kpis}
      initialRecords={preset.initialRecords}
      heroRecord={preset.heroRecord}
    />
  );
}

export default ProductEngineeringIncidentQueueView;
