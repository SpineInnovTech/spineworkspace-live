import { describe, expect, it } from "vitest";
import {
  MARKETING_ROUTE_OVERRIDES,
  solutionFromTaxonomy,
} from "./marketing-site-copy";

describe("marketing site copy alignment", () => {
  it("how-it-works is work-first not connect-first", () => {
    const page = MARKETING_ROUTE_OVERRIDES["how-it-works"];
    expect(page.description).not.toMatch(/Connect your tools/i);
    expect(page.description).toMatch(/bench/i);
  });

  it("activation is in-bench not connector shopping", () => {
    const page = MARKETING_ROUTE_OVERRIDES.activation;
    expect(page.description).toMatch(/bench/i);
    expect(page.description).not.toMatch(/Choose your first workbench/i);
  });

  it("integrations is host-first compatibility not marketplace headline", () => {
    const page = MARKETING_ROUTE_OVERRIDES.integrations;
    expect(page.title).toMatch(/connections you already have/i);
    expect(page.eyebrow).toBe("Compatibility");
  });

  it("taxonomy solutions use work lens framing", () => {
    const page = solutionFromTaxonomy("customer-success");
    expect(page).not.toBeNull();
    expect(page?.eyebrow).toMatch(/Work lens/i);
    expect(page?.ctaHref).toContain("app.spineworkspace.com/signup");
  });

  it("customers page drops unverified statistics", () => {
    const page = MARKETING_ROUTE_OVERRIDES.customers;
    expect(page.points.join(" ")).not.toMatch(/%/);
  });
});
