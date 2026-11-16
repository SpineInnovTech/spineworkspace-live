import { SOLUTION_COMPOSITIONS } from "@spineworkspace/workbench-config";
import { describe, expect, it } from "vitest";

import { launchSolutionByApexPath } from "./launch-solutions";
import { SOLUTION_COMPOSITION_PATHS } from "./solution-composition-paths";

describe("solution composition paths", () => {
  it("links each of the seven compositions to an existing solution door it contains", () => {
    expect(Object.keys(SOLUTION_COMPOSITION_PATHS).sort()).toEqual(
      SOLUTION_COMPOSITIONS.map((composition) => composition.id).sort()
    );
    for (const composition of SOLUTION_COMPOSITIONS) {
      const door = launchSolutionByApexPath(SOLUTION_COMPOSITION_PATHS[composition.id]);
      expect(door, composition.id).not.toBeNull();
      expect(composition.entries, composition.id).toContain(door?.id);
    }
  });
});
