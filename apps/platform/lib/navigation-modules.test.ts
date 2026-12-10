import { describe, expect, it } from "vitest";
import {
  CATALOGUED_NAV_GROUPS,
  composePlatformModules,
  CUSTOMER_NAV_GROUPS,
  findDestination,
  PLATFORM_MODULES,
  type NavGroup,
} from "./navigation-catalog";

const destination = (id: string, route: string) => ({
  id, label: id, route, roles: [], surface: "customer-platform" as const, module: "shared" as const, binding: "bound" as const,
});
const group = (id: string, ...destinations: ReturnType<typeof destination>[]): NavGroup => ({
  id, label: id, route: destinations[0]?.route ?? "/", icon: "home", defaultOpen: false, surface: "customer-platform", module: "shared", destinations,
});

describe("Platform Console modules (UX Pilot designs 14–22)", () => {
  it("follows the design's module order, then keeps the ADR modules the designs do not draw", () => {
    expect(CUSTOMER_NAV_GROUPS.map((entry) => entry.label)).toEqual([
      "Overview",
      "Integration Manager",
      "Integration Console",
      "API Management",
      "MCP Management",
      "AI Platform",
      "Activation Manager",
      "Governance",
      "Spine Fabric",
      "Configuration",
      "Operations",
      "Administration",
    ]);
  });

  it("places every catalogued destination exactly once, so no documented view disappears", () => {
    const ids = CUSTOMER_NAV_GROUPS.flatMap((entry) => entry.destinations.map((item) => item.id));
    expect(new Set(ids).size).toBe(ids.length);
    const catalogued = CATALOGUED_NAV_GROUPS.flatMap((entry) => entry.destinations.map((item) => item.id));
    expect([...ids].sort()).toEqual([...catalogued].sort());
  });

  it("moves and relabels destinations without changing their route, roles, binding or lock", () => {
    const hosts = findDestination("/integrate/hosts");
    expect(hosts?.group.label).toBe("AI Platform");
    expect(hosts?.destination.label).toBe("AI hosts");
    const keys = findDestination("/developers/keys")?.destination;
    expect(keys?.label).toBe("API keys");
    expect(keys?.adminOnly).toBe(true);
    expect(keys?.roles).toEqual(["admin", "integrator"]);
    expect(findDestination("/admin/machine-identities")?.group.label).toBe("API Management");
    expect(findDestination("/admin/entitlements")?.group.label).toBe("Activation Manager");
    expect(findDestination("/developers/webhooks")?.group.label).toBe("Integration Manager");
  });

  it("refuses a composition that drops, duplicates or invents a destination", () => {
    const groups = [group("a", destination("one", "/one"), destination("two", "/two"))];
    const spec = { id: "m", label: "M", route: "/one", icon: "home", surface: "customer-platform" as const, module: "shared" as const };
    expect(() => composePlatformModules(groups, [{ ...spec, items: ["one"] }])).toThrow(/not placed in any module: two/);
    expect(() => composePlatformModules(groups, [{ ...spec, items: ["one", "two", "one"] }])).toThrow(/more than one module/);
    expect(() => composePlatformModules(groups, [{ ...spec, items: ["one", "two", "three"] }])).toThrow(/unknown destination "three"/);
    expect(composePlatformModules(groups, [{ ...spec, items: [["one", "First"], "two"] }])[0].destinations.map((item) => item.label)).toEqual(["First", "two"]);
  });

  it("keeps the Platform module ids that other screens and tests rely on", () => {
    expect(PLATFORM_MODULES.map((module) => module.id)).toEqual(expect.arrayContaining(["home", "integrate", "capabilities", "admin", "govern", "context"]));
  });
});
