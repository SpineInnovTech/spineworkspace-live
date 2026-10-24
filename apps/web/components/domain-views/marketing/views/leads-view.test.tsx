import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/l1/shared/editable-domain-view", () => ({
  EditableDomainView: () => null,
}));

import CanonicalLeads, { LeadsView, MarketingLeadsView } from "./leads-view";
import LegacyLeads, {
  LeadsView as LegacyNamedLeads,
  MarketingLeadsView as LegacyMarketingLeads,
} from "@/components/l1/marketing/views/leads-view";
import { AudiencesView } from "./audiences-view";

describe("Marketing Leads export compatibility", () => {
  it("keeps historical and registered exports bound to one renderer", () => {
    for (const renderer of [
      CanonicalLeads,
      LeadsView,
      LegacyLeads,
      LegacyNamedLeads,
      LegacyMarketingLeads,
      AudiencesView,
    ]) {
      expect(renderer).toBe(MarketingLeadsView);
    }
  });
});
