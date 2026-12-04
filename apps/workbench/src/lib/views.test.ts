import { describe, expect, it } from "vitest";

import { allViews, clear, landingView, viewById, viewsFor } from "./views";

describe("role-scoped views", () => {
  it("gives an unauthenticated request nothing", () => {
    expect(viewsFor(null)).toEqual([]);
    expect(viewsFor(undefined)).toEqual([]);
  });

  it("gives a member the work queue but not connections or team", () => {
    expect(viewsFor("member").map((v) => v.id)).toEqual(["onboarding", "work"]);
  });

  it("gives a lead connections, and an admin team", () => {
    expect(viewsFor("lead").map((v) => v.id)).toEqual(["onboarding", "connections", "work"]);
    expect(viewsFor("admin").map((v) => v.id)).toEqual(["onboarding", "connections", "work", "team"]);
    expect(viewsFor("owner")).toHaveLength(allViews().length);
  });

  it("keeps every view reachable by at least one role", () => {
    const reachable = new Set(viewsFor("owner").map((v) => v.id));
    expect(reachable.size).toBe(allViews().length);
  });

  it("compares roles by rank, not by name", () => {
    expect(clear("owner", "admin")).toBe(true);
    expect(clear("admin", "admin")).toBe(true);
    expect(clear("lead", "admin")).toBe(false);
    expect(clear("viewer", "any")).toBe(true);
  });

  it("starts on onboarding until the host is connected", () => {
    expect(landingView("admin", false).id).toBe("onboarding");
    expect(landingView("admin", true).id).toBe("work");
    expect(landingView("viewer", true).id).toBe("onboarding");
  });

  it("does not resolve a view by an id it does not declare", () => {
    expect(viewById("work")).toBeDefined();
    expect(viewById("billing")).toBeUndefined();
  });
});
