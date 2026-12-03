import { describe, expect, it } from "vitest";
import { MARKETING_POSITIONING } from "./marketing-positioning";

/**
 * Locks the refined content master's positioning (22 Oct 2026). This edition
 * supersedes the earlier "One workbench for people and AI" copy; the brand is
 * one word everywhere.
 */
describe("Marketing Positioning — refined content master", () => {
  it("has correct company name and legal entity", () => {
    expect(MARKETING_POSITIONING.companyName).toBe("Spine InnovTech");
    expect(MARKETING_POSITIONING.legalEntity).toBe("Spine InnovTech Private Limited");
  });

  it("renders the brand as one word", () => {
    expect(MARKETING_POSITIONING.productName).toBe("SpineWorkspace");
    expect(MARKETING_POSITIONING.brand).toBe("SpineWorkspace");
  });

  it("carries the canonical one-liner and closing line", () => {
    expect(MARKETING_POSITIONING.oneLiner).toBe(
      "Spine Intelligence Platform is the governed business-context platform beneath every Workbench: it connects your existing tools, assembles permitted context and exposes it through explicit contracts, while your tools remain the systems of record.",
    );
    expect(MARKETING_POSITIONING.closingLine).toBe(
      "Source systems stay authoritative. Authority stays with people. Context stays with the work.",
    );
    expect(MARKETING_POSITIONING.tagline).toBe(MARKETING_POSITIONING.closingLine);
  });

  it("locks the homepage hero copy verbatim (section 01)", () => {
    expect(MARKETING_POSITIONING.hero.eyebrow).toBe("SPINE INTELLIGENCE PLATFORM");
    expect(MARKETING_POSITIONING.hero.headline).toBe(
      "One platform for governed business context.",
    );
    expect(MARKETING_POSITIONING.hero.accent).toBe("Workbenches built on top of it.");
    expect(MARKETING_POSITIONING.hero.lead).toBe(
      "Spine Intelligence Platform connects your existing tools, assembles permitted context and exposes it through explicit contracts. Human Workbench and thirteen domain Workbenches are the products built on it — adopt one, all, or none and build your own.",
    );
    expect(MARKETING_POSITIONING.hero.body).toBe(
      "Prepare the next step with AI. Review the evidence. Decide what happens next. Carry the decision forward with its context.",
    );
    expect(MARKETING_POSITIONING.hero.supporting).toBe(
      "Source systems stay authoritative. Authority stays with people. Context stays with the work.",
    );
  });

  it("points Get started at standard workspace entry", () => {
    expect(MARKETING_POSITIONING.primaryCta.href).toBe("/get-started");
    expect(MARKETING_POSITIONING.primaryCta.label).toBe("Get started");
    expect(MARKETING_POSITIONING.secondaryContact.href).toBe("/contact");
    expect(MARKETING_POSITIONING.secondaryContact.label).toBe("Contact us");
  });

  it("carries the footer brand statement and shared closing CTA", () => {
    expect(MARKETING_POSITIONING.footerBrandStatement).toBe("Humans govern the business. AI helps the work.");
    expect(MARKETING_POSITIONING.closingCta.heading).toBe(
      "Start with one account and a decision that matters.",
    );
    expect(MARKETING_POSITIONING.closingCta.primary.href).toBe("/get-started");
    expect(MARKETING_POSITIONING.closingCta.secondary.href).toBe("/demo");
  });

  it("carries the social / Open Graph defaults (section 26.H)", () => {
    expect(MARKETING_POSITIONING.social.siteName).toBe("SpineWorkspace");
    expect(MARKETING_POSITIONING.social.title).toBe(
      "One platform for governed business context. Workbenches built on top of it.",
    );
    expect(MARKETING_POSITIONING.social.description).toBe(MARKETING_POSITIONING.oneLiner);
  });

  it("does not position itself as a single source of truth (section 26.B)", () => {
    const text = JSON.stringify(MARKETING_POSITIONING).toLowerCase();
    expect(text).not.toContain("single source of truth");
  });
});
