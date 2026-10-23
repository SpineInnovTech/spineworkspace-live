import { describe, expect, it } from "vitest";

import { PUBLIC_SOLUTIONS } from "./solution-taxonomy";
import {
  assertAuthEntryHref,
  collectAuthEntryLinks,
  solutionPostAuthNext,
  solutionSignInUrl,
  solutionSignUpUrl,
} from "./workspace-entry";

describe("workspace-entry auth URLs", () => {
  it("routes industry solutions to My Work", () => {
    const saas = PUBLIC_SOLUTIONS.find((s) => s.id === "saas")!;
    expect(solutionPostAuthNext(saas)).toBe("/work");
    expect(solutionSignUpUrl("saas")).toContain("next=%2Fwork");
  });

  it("routes customer success to account-success work path", () => {
    const cs = PUBLIC_SOLUTIONS.find((s) => s.id === "customer-success")!;
    expect(solutionPostAuthNext(cs)).toBe("/work/domains/customer-success/dashboard");
    const url = solutionSignInUrl("customer-success");
    expect(url).toContain("entry_domain=account-success");
    expect(url).toContain("customer-success%2Fdashboard");
  });

  it("routes founders to company overview", () => {
    const founders = PUBLIC_SOLUTIONS.find((s) => s.id === "founders")!;
    expect(solutionPostAuthNext(founders)).toBe("/work/domains/executive/company-overview");
    expect(solutionSignUpUrl("founders")).toContain("entry_domain=founderops");
  });

  it("exports app-domain links for every public solution", () => {
    const links = collectAuthEntryLinks();
    expect(links.length).toBeGreaterThanOrEqual(PUBLIC_SOLUTIONS.length * 2);
    for (const { href } of links) {
      assertAuthEntryHref(href);
      expect(href.startsWith("https://app.spineworkspace.com/")).toBe(true);
    }
  });
});
