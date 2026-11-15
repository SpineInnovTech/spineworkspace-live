"use client";

/**
 * Sales — Territory View (L1-SALES-010)
 *
 * Governed operational surface for territory planning, market segments,
 * and quota distribution. Supports both workbench and table presentation modes.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import { getDomainViewPreset } from "@/components/l1/shared/domain-view-presets";

export function TerritoryView() {
  const preset = getDomainViewPreset("sales", "territory");
  return (
    <EditableDomainView
      domainId="sales"
      domainLabel="Sales"
      viewId="territory"
      viewTitle={preset.viewTitle || "Territory"}
      viewDescription={preset.viewDescription || "Territory segmentation, geographic allocations, and account coverage."}
      kpis={preset.kpis}
      initialRecords={preset.initialRecords}
      heroRecord={preset.heroRecord}
    />
  );
}

export default TerritoryView;
