"use client";

/**
 * Sales — Business Context View (L1-SALES-014)
 *
 * Governed operational surface for company objectives, target quotas,
 * ICP definitions, and sales strategy. Supports both workbench and table modes.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import { getDomainViewPreset } from "@/components/l1/shared/domain-view-presets";

export function BusinessContextView() {
  const preset = getDomainViewPreset("sales", "business-context");
  return (
    <EditableDomainView
      domainId="sales"
      domainLabel="Sales"
      viewId="business-context"
      viewTitle={preset.viewTitle || "Business Context"}
      viewDescription={preset.viewDescription || "Strategic sales context, ICP alignments, and quota models."}
      kpis={preset.kpis}
      initialRecords={preset.initialRecords}
      heroRecord={preset.heroRecord}
    />
  );
}

export default BusinessContextView;
