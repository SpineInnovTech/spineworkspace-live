import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

import { FABRIC_AREAS, FABRIC_MODULES, findModule } from "./modules";

const registry = parse(readFileSync(fileURLToPath(new URL("../../../../config/screens/fab.yaml", import.meta.url)), "utf8")) as {
  groups: { name: string; screens: string[]; routes?: string[] }[];
};

describe("Spine Fabric modules", () => {
  it("are exactly the Master Screen Registry's Spine Fabric groups, with the same screens", () => {
    // Navigation orders modules by area; the registry keeps the inventory order. Membership must match.
    expect(FABRIC_MODULES.map((m) => m.name).sort()).toEqual(registry.groups.map((g) => g.name).sort());
    for (const group of registry.groups) {
      const module = FABRIC_MODULES.find((m) => m.name === group.name)!;
      expect(module.screens, group.name).toEqual(group.screens);
      expect(module.consoleRoutes, group.name).toEqual(group.routes ?? []);
    }
  });

  it("has one route per module and every area in use", () => {
    expect(FABRIC_MODULES).toHaveLength(28);
    expect(new Set(FABRIC_MODULES.map((m) => m.slug)).size).toBe(28);
    expect(new Set(FABRIC_MODULES.map((m) => m.area))).toEqual(new Set(FABRIC_AREAS));
    expect(findModule("continuity")?.name).toBe("Continuity");
    expect(findModule("")).toBeNull();
    expect(findModule("unknown")).toBeNull();
  });
});
