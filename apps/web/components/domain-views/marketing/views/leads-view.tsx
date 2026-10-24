"use client";
import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import { getDomainViewPreset } from "@/components/l1/shared/domain-view-presets";
/** Existing Leads preset and editing renderer, using the authorized selected projection. */
export function MarketingLeadsView() {
  const preset = getDomainViewPreset("marketing", "leads");
  return (
    <EditableDomainView
      domainId="marketing"
      domainLabel="Marketing & Demand Generation"
      viewId="leads"
      {...preset}
    />
  );
}
/** Historical named export retained for Audiences and other compatibility callers. */
export { MarketingLeadsView as LeadsView };
export default MarketingLeadsView;
