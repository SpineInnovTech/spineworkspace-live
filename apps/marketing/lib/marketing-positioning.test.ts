import { describe, expect, it } from "vitest";
import { MARKETING_CAPABILITY_AREAS, MARKETING_POSITIONING } from "./marketing-positioning";

describe("Marketing Positioning", () => {
  it("has correct company name", () => {
    expect(MARKETING_POSITIONING.companyName).toBe("Spine InnovTech");
    expect(MARKETING_POSITIONING.legalEntity).toBe("Spine InnovTech Private Limited");
  });

  it("has correct product name", () => {
    expect(MARKETING_POSITIONING.productName).toBe("Spine Workspace");
  });

  it("has work-centered category", () => {
    expect(MARKETING_POSITIONING.category).toBe("The Governed Business-Context Workspace");
  });

  it("has doctrine tagline and hero positioning", () => {
    expect(MARKETING_POSITIONING.tagline).toBe("Source systems stay authoritative. Authority stays with people. Context stays with the work.");
    expect(MARKETING_POSITIONING.hero.headline).toBe("Humans govern the business.");
    expect(MARKETING_POSITIONING.hero.accent).toBe("AI helps the work.");
    expect(MARKETING_POSITIONING.hero.lead).toBe(
      "SpineWorkspace is where humans and AI share one governed view of the business. Your existing tools keep the record. Your Twin prepares the next step. You decide. The story continues."
    );
  });

  it("has correct access CTA", () => {
    expect(MARKETING_POSITIONING.access.label).toBe("Start Workspace Free");
    expect(MARKETING_POSITIONING.access.href).toContain("app.spineworkspace.com/signup");
    expect(MARKETING_POSITIONING.access.href).toContain("next=%2Fworkspace%2Fmy-work");
  });

  it("summary describes workspace breadth not account-only", () => {
    expect(MARKETING_POSITIONING.summary).toContain("governed workspace");
    expect(MARKETING_POSITIONING.summary).toContain("existing tools keep the record");
    expect(MARKETING_POSITIONING.summary).not.toContain("Not a dashboard");
  });

  it("lists six capability areas for homepage breadth", () => {
    expect(MARKETING_CAPABILITY_AREAS).toHaveLength(6);
    expect(MARKETING_CAPABILITY_AREAS.map((a) => a.title)).toContain("Daily work");
    expect(MARKETING_CAPABILITY_AREAS.map((a) => a.title)).toContain("Your AI Twin");
  });

  it("keeps architectural pillar copy within connection and evidence boundaries", () => {
    expect(MARKETING_POSITIONING.pillars.zeroEngineering.body).toContain("authorized sources");
    expect(MARKETING_POSITIONING.pillars.unifiedAccountGravity.body).toContain("Missing evidence");
    expect(MARKETING_POSITIONING.pillars.oneAuth.headline).toContain("One Auth");
    expect(MARKETING_POSITIONING.pillars.hostConnections.body).toContain("supported, authorized route");
  });
});
