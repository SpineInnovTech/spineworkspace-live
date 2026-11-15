"use client";

/**
 * Sales — Stakeholders View (L1-SALES-012)
 *
 * Governed operational surface for buying committees, champion tracking,
 * and executive sponsor alignment. Supports both workbench and table modes.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import { getDomainViewPreset } from "@/components/l1/shared/domain-view-presets";

export function StakeholdersView() {
  const preset = getDomainViewPreset("sales", "stakeholders");
  return (
    <EditableDomainView
      domainId="sales"
      domainLabel="Sales"
      viewId="stakeholders"
      viewTitle={preset.viewTitle || "Stakeholders"}
      viewDescription={preset.viewDescription || "Buying committee mapping, champion identification, and decision-maker coverage."}
      kpis={preset.kpis}
      initialRecords={preset.initialRecords}
      heroRecord={preset.heroRecord}
    />
  );
}

export default StakeholdersView;
