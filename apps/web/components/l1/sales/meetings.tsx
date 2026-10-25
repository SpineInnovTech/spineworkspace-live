"use client";

/**
 * Sales — Meetings View (L1-SALES-008)
 *
 * Governed operational surface for customer calls, discovery sessions,
 * and executive briefings. Supports both workbench and table presentation modes.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import { getDomainViewPreset } from "@/components/l1/shared/domain-view-presets";

export function MeetingsView() {
  const preset = getDomainViewPreset("sales", "meetings");
  return (
    <EditableDomainView
      domainId="sales"
      domainLabel="Sales"
      viewId="meetings"
      viewTitle={preset.viewTitle || "Meetings"}
      viewDescription={preset.viewDescription || "Customer meetings, briefings, and discovery sessions."}
      kpis={preset.kpis}
      initialRecords={preset.initialRecords}
      heroRecord={preset.heroRecord}
    />
  );
}

export default MeetingsView;
