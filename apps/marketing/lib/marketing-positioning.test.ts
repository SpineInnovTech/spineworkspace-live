import { describe, it, expect } from "vitest";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

describe("Marketing Positioning", () => {
  it("has correct company name", () => {
    expect(MARKETING_POSITIONING.companyName).toBe("SpineWorkspace");
  });

  it("has correct product name", () => {
    expect(MARKETING_POSITIONING.productName).toBe("SpineWorkspace");
  });

  it("has correct category", () => {
    expect(MARKETING_POSITIONING.category).toBe("The Self-Organizing Workspace");
  });

  it("has correct platform category", () => {
    expect(MARKETING_POSITIONING.platformCategory).toBe("Operational Continuity Platform");
  });

  it("has correct tagline", () => {
    expect(MARKETING_POSITIONING.tagline).toBe("One spine. Every operation. Governed.");
  });

  it("has correct access CTA", () => {
    expect(MARKETING_POSITIONING.access.label).toBe("Start Workspace Free");
    expect(MARKETING_POSITIONING.access.href).toBe("https://activation.spineworkspace.com");
  });

  it("has correct summary", () => {
    expect(MARKETING_POSITIONING.summary).toContain("Not a dashboard");
    expect(MARKETING_POSITIONING.summary).toContain("compiled projection of work");
  });
});
