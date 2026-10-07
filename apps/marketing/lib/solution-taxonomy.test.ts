import { describe, it, expect } from "vitest";
import {
  PUBLIC_SOLUTIONS,
  SOLUTION_GROUPS,
  getSolutionsByGroup,
  MARKETING_LANDING_HOSTS,
} from "./solution-taxonomy";

describe("Public Solutions", () => {
  it("has a stable public solution catalog", () => {
    expect(PUBLIC_SOLUTIONS.length).toBeGreaterThanOrEqual(15);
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

  it("solutions partition into function, industry, and role groups", () => {
    const functionSolutions = PUBLIC_SOLUTIONS.filter((s) => s.group === "function");
    const industrySolutions = PUBLIC_SOLUTIONS.filter((s) => s.group === "industry");
    const roleSolutions = PUBLIC_SOLUTIONS.filter((s) => s.group === "role");

    expect(functionSolutions.length + industrySolutions.length + roleSolutions.length).toBe(
      PUBLIC_SOLUTIONS.length
    );
    expect(functionSolutions.length).toBeGreaterThan(0);
    expect(industrySolutions.length).toBeGreaterThan(0);
    expect(roleSolutions.length).toBeGreaterThan(0);
  });

  it("getSolutionsByGroup matches filtered catalog", () => {
    expect(getSolutionsByGroup("function").length).toBe(
      PUBLIC_SOLUTIONS.filter((s) => s.group === "function").length
    );
    expect(getSolutionsByGroup("industry").length).toBe(
      PUBLIC_SOLUTIONS.filter((s) => s.group === "industry").length
    );
    expect(getSolutionsByGroup("role").length).toBe(
      PUBLIC_SOLUTIONS.filter((s) => s.group === "role").length
    );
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
  it("landing hosts cover most public solutions", () => {
    expect(MARKETING_LANDING_HOSTS.length).toBeGreaterThanOrEqual(15);
    expect(MARKETING_LANDING_HOSTS.length).toBeLessThanOrEqual(PUBLIC_SOLUTIONS.length);
  });

  it("all hosts have valid format", () => {
    MARKETING_LANDING_HOSTS.forEach((host) => {
      expect(host.hostname).toMatch(/^[a-z0-9-]+\.spineworkspace\.com$/);
      expect(host.destination).toMatch(/^\/solutions\/[a-z0-9-]+$/);
    });
  });
});
