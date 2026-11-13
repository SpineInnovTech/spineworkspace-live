import { describe, expect, it } from "vitest";

import {
  LAUNCH_SOLUTIONS,
  launchSolutionApexRedirect,
  launchSolutionByHost,
  launchSolutionByApexPath,
  launchSolutionNavChildren,
} from "./launch-solutions";

describe("launch solutions — subdomain DomainDoors", () => {
  it("keeps every advertised public solution alias on its canonical door", () => {
    for (const solution of LAUNCH_SOLUTIONS) {
      for (const alias of solution.aliases ?? []) {
        expect(launchSolutionByApexPath(`/solutions/${alias}`)?.id, alias).toBe(solution.id);
      }
    }
  });
  it("maps Operations to the businessops host", () => {
    expect(launchSolutionByHost("businessops")?.id).toBe("operations");
    expect(launchSolutionByHost("operations")).toBeNull();
  });

  it("308 targets are absolute subdomain origins", () => {
    for (const solution of LAUNCH_SOLUTIONS) {
      const dest = launchSolutionApexRedirect(solution.apexPath);
      expect(dest).toMatch(/^https:\/\/.+\.spineworkspace\.com\/$/);
      expect(dest).toContain(`${solution.hostLabel}.`);
    }
  });

  it("nav children are absolute subdomain doors", () => {
    const children = launchSolutionNavChildren();
    expect(children).toHaveLength(16);
    expect(children.map((c) => c.label)).toEqual([
      "Account Success",
      "Technical Account Success",
      "Sales",
      "RevOps",
      "Marketing",
      "Content",
      "Services",
      "Support",
      "Product & Engineering",
      "Finance",
      "Human Resources",
      "Legal",
      "Founder & Operations",
      "Business Operations",
      "Personal",
      "Ops",
    ]);
    for (const child of children) {
      expect(child.href).toMatch(/^https:\/\/.+\.spineworkspace\.com\/$/);
    }
  });
});
