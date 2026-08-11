import { describe, expect, it } from "vitest";
import { customerZeroSeed } from "@/lib/customer-zero/data";

const REQUIRED_CONTENT_IDS = [
  "canonical-message-house",
  "website-homepage",
  "founder-narrative",
  "sales-one-pager",
  "sales-deck-outline",
  "design-partner-email-sequence",
  "linkedin-launch-series",
  "customer-zero-demo-script",
  "thirty-day-content-calendar",
];

describe("Customer Zero starter content library", () => {
  it("contains every required versioned artifact", () => {
    expect(customerZeroSeed.content.map((item) => item.id)).toEqual(REQUIRED_CONTENT_IDS);
    expect(customerZeroSeed.content.every((item) => /^v\d+\.\d+$/.test(item.version))).toBe(true);
  });

  it("keeps every next action governed", () => {
    expect(customerZeroSeed.content.every((item) => item.nextAction.requiresApproval)).toBe(true);
    expect(
      customerZeroSeed.content.every(
        (item) => item.nextAction.target.length > 0 && item.nextAction.action.length > 0
      )
    ).toBe(true);
  });

  it("includes complete body sections for every artifact", () => {
    expect(
      customerZeroSeed.content.every(
        (item) =>
          item.sections.length >= 2 &&
          item.sections.every((section) => section.heading.length > 0 && section.body.length > 40)
      )
    ).toBe(true);
  });
});
