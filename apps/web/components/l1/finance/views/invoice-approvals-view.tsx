"use client";

/**
 * Finance & Billing — Invoice-approvals View
 *
 * Governed operational surface matching Spine InnovLabs marketing design system tokens
 * (var(--iw-primary), var(--iw-navy), var(--iw-spine)) and UI Bakery-style editable table & decision workflows.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import { getDomainViewPreset } from "@/components/l1/shared/domain-view-presets";

export function FinanceInvoiceApprovalsView() {
  const preset = getDomainViewPreset("finance", "invoice-approvals");
  return (
    <EditableDomainView
      domainId="finance"
      domainLabel="Finance & Billing"
      viewId="invoice-approvals"
      viewTitle={preset.viewTitle}
      viewDescription={preset.viewDescription}
      kpis={preset.kpis}
      initialRecords={preset.initialRecords}
      heroRecord={preset.heroRecord}
    />
  );
}

export default FinanceInvoiceApprovalsView;
