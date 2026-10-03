import { describe, expect, it } from "vitest";
import {
  ADMINISTRATION_CHILDREN,
  PLATFORM_CHILDREN,
} from "./domain-estate";
import {
  ADMINISTRATION_NAV_ITEMS,
  PLATFORM_NAV_ITEMS,
  assertSidebarNavMatchesGrammar,
} from "./sidebar-nav";

describe("sidebar-nav", () => {
  it("matches platform and administration grammar exactly", () => {
    expect(PLATFORM_NAV_ITEMS.map((i) => i.label)).toEqual([...PLATFORM_CHILDREN]);
    expect(ADMINISTRATION_NAV_ITEMS.map((i) => i.label)).toEqual([
      ...ADMINISTRATION_CHILDREN,
    ]);
    expect(() => assertSidebarNavMatchesGrammar()).not.toThrow();
  });

  it("names Connected Ecosystem — never Connector Marketplace", () => {
    expect(PLATFORM_NAV_ITEMS.some((i) => i.label === "Connected Ecosystem")).toBe(
      true
    );
    expect(
      PLATFORM_NAV_ITEMS.some((i) => i.label.includes("Marketplace"))
    ).toBe(false);
  });

  it("ends administration with Plan & Usage — not Admin/Paywall", () => {
    expect(ADMINISTRATION_NAV_ITEMS.at(-1)?.label).toBe("Plan & Usage");
    expect(ADMINISTRATION_NAV_ITEMS.some((i) => i.id === "admin")).toBe(false);
    expect(ADMINISTRATION_NAV_ITEMS.some((i) => i.id === "paywall")).toBe(false);
  });

  it("maps live apps/platform control-plane paths where they exist", () => {
    const byId = Object.fromEntries(
      PLATFORM_NAV_ITEMS.map((i) => [i.id, i.controlPlanePath])
    );
    expect(byId["integration-manager"]).toBe("/connectors");
    expect(byId["connected-ecosystem"]).toBe("/marketplace");
    expect(byId["mcp-pool"]).toBe("/network/mcp");
    expect(byId["governance"]).toBe("/governance");
  });
});
