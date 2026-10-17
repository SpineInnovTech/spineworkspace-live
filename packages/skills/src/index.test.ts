import { describe, expect, it } from "vitest";
import {
  SKILLS,
  WORKFLOW_RECIPES,
  getPackSkills,
  getSkill,
  getWorkflowRecipe,
} from "./index";

describe("@spineworkspace/skills canonical catalog and workflow recipes", () => {
  it("exports all 9 canonical skills", () => {
    expect(Object.keys(SKILLS)).toHaveLength(9);
    expect(getSkill("spine-schema").id).toBe("spine-schema");
    expect(getPackSkills("full")).toHaveLength(9);
  });

  it("exports all 6 narrow workflow recipes mapped to canonical skills", () => {
    expect(Object.keys(WORKFLOW_RECIPES)).toEqual([
      "discovery.runtime-inventory",
      "schema.semantic-drift-review",
      "coworker.context-gathering",
      "autotuner.outcome-evaluation",
      "hermes.verified-handoff",
      "domain.goal-impact-analysis",
    ]);

    for (const recipe of Object.values(WORKFLOW_RECIPES)) {
      expect(recipe.skills.length).toBeGreaterThan(0);
      for (const skillId of recipe.skills) {
        expect(SKILLS[skillId]).toBeDefined();
      }
      expect(recipe.expectedEvidence.length).toBeGreaterThan(0);
    }

    const hermesRecipe = getWorkflowRecipe("hermes.verified-handoff");
    expect(hermesRecipe?.agentRole).toBe("hermes_runtime");
    expect(hermesRecipe?.outputArtifactType).toBe("receipt_record");
  });
});
