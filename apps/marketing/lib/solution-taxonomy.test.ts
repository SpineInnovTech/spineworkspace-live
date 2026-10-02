import { describe, it, expect } from "vitest";
import {
  PUBLIC_SOLUTIONS,
  SOLUTION_GROUPS,
  getSolutionsByGroup,
  MARKETING_LANDING_HOSTS,
} from "@/lib/solution-taxonomy";

describe("Public Solutions", () => {
  it("has 21 solutions", () => {
    expect(PUBLIC_SOLUTIONS.length).toBe(21);
  });

  it("all have required fields", () => {
    PUBLIC_SOLUTIONS.forEach((solution) => {
      expect(solution.id).toBeDefined();
      expect(solution.name).toBeDefined();
      expect(solution.href).toBeDefined();
      expect(solution.description).toBeDefined();
      expect(solution.icon).toBeDefined();
      expect(solution.group).toBeDefined();
    });
  });

  it("solutions have correct groups", () => {
    const functionSolutions = PUBLIC_SOLUTIONS.filter((s) => s.group === "function");
    const industrySolutions = PUBLIC_SOLUTIONS.filter((s) => s.group === "industry");
    const roleSolutions = PUBLIC_SOLUTIONS.filter((s) => s.group === "role");

    expect(functionSolutions.length).toBe(7);
    expect(industrySolutions.length).toBe(6);
    expect(roleSolutions.length).toBe(8);
  });

  it("getSolutionsByGroup works correctly", () => {
    expect(getSolutionsByGroup("function").length).toBe(7);
    expect(getSolutionsByGroup("industry").length).toBe(6);
    expect(getSolutionsByGroup("role").length).toBe(8);
  });
});

describe("Solution Groups", () => {
  it("has 3 groups", () => {
    expect(SOLUTION_GROUPS.length).toBe(3);
  });

  it("groups have correct labels", () => {
    expect(SOLUTION_GROUPS[0].label).toBe("By Function");
    expect(SOLUTION_GROUPS[1].label).toBe("By Industry");
    expect(SOLUTION_GROUPS[2].label).toBe("By Role");
  });
});

describe("Marketing Landing Hosts", () => {
  it("has 23 landing hosts", () => {
    expect(MARKETING_LANDING_HOSTS.length).toBe(23);
  });

  it("all hosts have valid format", () => {
    MARKETING_LANDING_HOSTS.forEach((host) => {
      expect(host.hostname).toMatch(/^[a-z0-9-]+\.spineworkspace\.com$/);
      expect(host.destination).toMatch(/^\/solutions\/[a-z0-9-]+$/);
    });
  });
});
