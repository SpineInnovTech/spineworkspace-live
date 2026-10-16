import { describe, expect, it } from "vitest";
import { MARKETING_CAPABILITY_AREAS, MARKETING_POSITIONING } from "./marketing-positioning";

describe("Marketing Positioning", () => {
  it("has correct company name", () => {
    expect(MARKETING_POSITIONING.companyName).toBe("Spine InnovTech");
    expect(MARKETING_POSITIONING.legalEntity).toBe("Spine InnovTech Private Limited");
  });

  it("has correct product name", () => {
    expect(MARKETING_POSITIONING.productName).toBe("SpineWorkspace");
  });

  it("has work-centered category", () => {
    expect(MARKETING_POSITIONING.category).toBe("The connected workspace for people and AI");
  });

  it("has doctrine tagline", () => {
    expect(MARKETING_POSITIONING.tagline).toBe("Context you own. AI you rent. Approval in between.");
  });

  it("has correct access CTA", () => {
    expect(MARKETING_POSITIONING.access.label).toBe("Start Workspace Free");
    expect(MARKETING_POSITIONING.access.href).toContain("app.spineworkspace.com/signup");
    expect(MARKETING_POSITIONING.access.href).toContain("next=%2Fworkspace%2Fmy-work");
  });

  it("summary describes workspace breadth not account-only", () => {
    expect(MARKETING_POSITIONING.summary).toContain("AI Twin");
    expect(MARKETING_POSITIONING.summary).not.toContain("Not a dashboard");
  });

  it("lists six capability areas for homepage breadth", () => {
    expect(MARKETING_CAPABILITY_AREAS).toHaveLength(6);
    expect(MARKETING_CAPABILITY_AREAS.map((a) => a.title)).toContain("Daily work");
    expect(MARKETING_CAPABILITY_AREAS.map((a) => a.title)).toContain("Your AI Twin");
  });

  it("articulates the four foundational architectural pillars", () => {
    expect(MARKETING_POSITIONING.pillars.zeroEngineering.headline).toContain("Ready on Day 1");
    expect(MARKETING_POSITIONING.pillars.unifiedAccountGravity.headline).toContain("No Account Information Held Separate");
    expect(MARKETING_POSITIONING.pillars.oneAuth.headline).toContain("One Auth");
    expect(MARKETING_POSITIONING.pillars.hostConnections.headline).toContain("Connect Once, Continue Forever");
  });
});
