"use client";

/**
 * Sales — Account Plans View (L1-SALES-011)
 *
 * Governed operational surface for strategic customer account plans,
 * growth targets, and whitespace mapping. Supports both workbench and table modes.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import { getDomainViewPreset } from "@/components/l1/shared/domain-view-presets";

export function AccountPlansView() {
  const preset = getDomainViewPreset("sales", "account-plans");
  return (
    <EditableDomainView
      domainId="sales"
      domainLabel="Sales"
      viewId="account-plans"
      viewTitle={preset.viewTitle || "Account Plans"}
      viewDescription={preset.viewDescription || "Strategic account roadmaps, expansion initiatives, and customer goals."}
      kpis={preset.kpis}
      initialRecords={preset.initialRecords}
      heroRecord={preset.heroRecord}
    />
  );
}

export default AccountPlansView;
