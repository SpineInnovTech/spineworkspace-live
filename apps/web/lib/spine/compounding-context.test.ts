import { describe, expect, it } from "vitest";
import {
  assertSpineAnchoredTwinAction,
  extractSpineAnchors,
  hasSpineAnchor,
} from "@/lib/spine/compounding-context";

describe("compounding-context", () => {
  it("detects anchors from context", () => {
    const anchor = extractSpineAnchors("tenant-a", {
      context: { work_id: "w-1" },
    });
    expect(hasSpineAnchor(anchor)).toBe(true);
  });

  it("requires anchor for ask", () => {
    const anchor = extractSpineAnchors("tenant-a", {});
    const result = assertSpineAnchoredTwinAction("ask", anchor);
    expect(result.ok).toBe(false);
  });

  it("allows ask when entity_id present", () => {
    const anchor = extractSpineAnchors("tenant-a", { entity_id: "ent-1" });
    expect(assertSpineAnchoredTwinAction("ask", anchor).ok).toBe(true);
  });
});
