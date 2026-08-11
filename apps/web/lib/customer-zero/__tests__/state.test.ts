import { describe, expect, it } from "vitest";
import { customerZeroSeed } from "@/lib/customer-zero/data";
import {
  filterWorkByDomain,
  initialWorkbenchState,
  selectContent,
  workbenchReducer,
} from "@/lib/customer-zero/state";

describe("Customer Zero workbench state", () => {
  it("filters priority work by domain without changing the source snapshot", () => {
    const originalCount = customerZeroSeed.priorityWork.length;

    const marketing = filterWorkByDomain(customerZeroSeed, "Marketing");

    expect(marketing.map((item) => item.title)).toEqual(["Website narrative refresh"]);
    expect(customerZeroSeed.priorityWork).toHaveLength(originalCount);
  });

  it("returns every priority item for the All domain", () => {
    expect(filterWorkByDomain(customerZeroSeed, "All")).toHaveLength(
      customerZeroSeed.priorityWork.length
    );
  });

  it("selects a content artifact by stable id", () => {
    expect(selectContent(customerZeroSeed, "sales-deck-outline")?.title).toBe(
      "Design-partner sales deck"
    );
    expect(selectContent(customerZeroSeed, "missing")).toBeUndefined();
  });

  it("moves between primary views", () => {
    const next = workbenchReducer(initialWorkbenchState, {
      type: "set-view",
      view: "content",
    });

    expect(next.view).toBe("content");
  });

  it("opens an exact approval without hiding the Twin", () => {
    const next = workbenchReducer(initialWorkbenchState, {
      type: "select-approval",
      approvalId: "approval-compliance-v13",
    });

    expect(next.selectedApprovalId).toBe("approval-compliance-v13");
    expect(next.twinOpen).toBe(true);
  });

  it("toggles the contextual Twin pane", () => {
    const next = workbenchReducer(initialWorkbenchState, { type: "toggle-twin" });

    expect(next.twinOpen).toBe(false);
  });
});
