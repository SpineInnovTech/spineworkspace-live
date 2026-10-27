"use client";

/**
 * Sales — Risks View (L1-SALES-013)
 *
 * Governed operational surface for deal slippage, competitor threats,
 * and red-flag intervention workflows. Supports both workbench and table modes.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import { getDomainViewPreset } from "@/components/l1/shared/domain-view-presets";

export function RisksView() {
  const preset = getDomainViewPreset("sales", "risks");
  return (
    <EditableDomainView
      domainId="sales"
      domainLabel="Sales"
      viewId="risks"
      viewTitle={preset.viewTitle || "Risks"}
      viewDescription={preset.viewDescription || "Deal blockers, competitive threats, and sales pipeline risks."}
      kpis={preset.kpis}
      initialRecords={preset.initialRecords}
      heroRecord={preset.heroRecord}
    />
  );
}

export default RisksView;
