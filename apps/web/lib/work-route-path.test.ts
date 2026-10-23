import { describe, expect, it } from "vitest";

import { parseWorkRoutePathname } from "./work-route-path";

describe("parseWorkRoutePathname", () => {
  it("returns bare view paths", () => {
    expect(parseWorkRoutePathname("/work/tickets")).toBe("tickets");
    expect(parseWorkRoutePathname("/work/pipeline")).toBe("pipeline");
  });

  it("returns view path after a projection label", () => {
    expect(parseWorkRoutePathname("/work/domains/sales/pipeline")).toBe("pipeline");
  });

  it("returns null outside Work routes", () => {
    expect(parseWorkRoutePathname("/home")).toBeNull();
    expect(parseWorkRoutePathname("/work")).toBeNull();
  });
});
