"use client";

/**
 * IT & Systems Administration — Policies View
 *
 * Governed operational surface matching Spine InnovLabs marketing design system tokens
 * (#0176D3, #032D60, #1BA784) and UI Bakery-style editable table & decision workflows.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import { getDomainViewPreset } from "@/components/l1/shared/domain-view-presets";

export function ItAdminPoliciesView() {
  const preset = getDomainViewPreset("it-admin", "policies");
  return (
    <EditableDomainView
      domainId="it-admin"
      domainLabel="IT & Systems Administration"
      viewId="policies"
      viewTitle={preset.viewTitle}
      viewDescription={preset.viewDescription}
      kpis={preset.kpis}
      initialRecords={preset.initialRecords}
      heroRecord={preset.heroRecord}
    />
  );
}

export default ItAdminPoliciesView;
