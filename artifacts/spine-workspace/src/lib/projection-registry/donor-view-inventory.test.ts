import { describe, expect, it } from "vitest";
import { getAllProjectionIds, getProjection } from "./registry";

describe("projection donor view inventory", () => {
  it("gives every projection a meaningful operational view set", () => {
    for (const id of getAllProjectionIds()) {
      const manifest = getProjection(id);
      expect(
        manifest.views.length,
        `${id} should have at least eight Work views`
      ).toBeGreaterThanOrEqual(8);
      expect(new Set(manifest.views.map((view) => view.path)).size).toBe(manifest.views.length);
    }
  });

  it("retains deep donor coverage for specialist projections", () => {
    expect(getProjection("account-success").views.length).toBeGreaterThanOrEqual(20);
    expect(getProjection("technical-account-success").views.length).toBeGreaterThanOrEqual(12);
    expect(getProjection("business-intelligence").views.length).toBeGreaterThanOrEqual(10);
    expect(getProjection("book-of-records").views.length).toBeGreaterThanOrEqual(10);
    expect(getProjection("brandstore").views.length).toBeGreaterThanOrEqual(10);
  });
});
