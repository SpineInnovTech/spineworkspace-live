import { describe, expect, it } from "vitest";

import { parseWorkRoutePathname } from "./work-route-path";

describe("parseWorkRoutePathname", () => {
  it("returns bare view paths", () => {
    expect(parseWorkRoutePathname("/workspace/work/tickets")).toBe("tickets");
    expect(parseWorkRoutePathname("/workspace/work/pipeline")).toBe("pipeline");
  });

  it("returns view path after a projection label", () => {
    expect(parseWorkRoutePathname("/workspace/work/sales/pipeline")).toBe("pipeline");
  });

  it("returns null outside Work routes", () => {
    expect(parseWorkRoutePathname("/workspace/home")).toBeNull();
    expect(parseWorkRoutePathname("/workspace/work")).toBeNull();
  });
});
