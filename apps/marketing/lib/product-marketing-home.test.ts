import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { SITE_NAV } from "./site-structure";

const home = readFileSync(
  new URL("../components/home/spine-marketing-home.tsx", import.meta.url),
  "utf8"
);
const modes = readFileSync(
  new URL("../components/home/workbench-mode-tabs.tsx", import.meta.url),
  "utf8"
);

describe("SpineWorkspace product marketing homepage", () => {
  const accountHistory = readFileSync(
    new URL("../components/home/account-history.tsx", import.meta.url),
    "utf8"
  );

  it("contains the complete product narrative and governed journey", () => {
    for (const copy of [
      "One shared workspace for humans and AI.",
      "Your business is connected. Its context isn’t.",
      "Context you own. AI you rent. Approval in between.",
      "A workspace built around the work you actually do.",
      "Meet Twin. Your AI counterpart for real work.",
      "The intelligence platform underneath connected business work.",
      "Keep your tools. Connect their capabilities.",
      "One foundation. Different ways of working.",
      "Connect → Understand → Work → Propose → Approve → Verify",
      "Designed for control, not blind automation.",
      "Start with your workspace. Scale with your ecosystem.",
      "Your business context deserves a home.",
    ]) {
      expect(home).toContain(copy);
    }
  });

  it("opens with the account history and answers what Twin does on its own", () => {
    expect(accountHistory).toContain('id="account-history"');
    expect(accountHistory).toContain("Keep the account history when work moves between tools.");
    expect(accountHistory).toContain(
      "Your team can work in its existing applications or in SpineWorkspace. You decide what AI can access, which actions need approval, and who can authorize them."
    );
    expect(accountHistory).toContain("Illustrative example · not customer data");
    const hero = home.indexOf("<MarketingHero />");
    const history = home.indexOf("<AccountHistorySection />");
    expect(hero).toBeGreaterThan(-1);
    expect(history).toBeGreaterThan(hero);
    expect(history).toBeLessThan(home.indexOf("<HomeMarquee />"));
    expect(home).toContain('href="#account-history"');
    expect(home).toContain("What can Twin do on its own?");
    expect(home).toContain(
      "Twin can gather permitted information, summarize what changed, and draft a follow-up."
    );
  });

  it("presents the seven solution compositions and independent Platform use", () => {
    expect(home).toContain("SOLUTION_COMPOSITIONS.map");
    expect(home).toContain("Explore all 13 domain solutions");
    expect(home).toContain("Do we need SpineWorkspace to use the Spine Intelligence Platform?");
  });

  it("uses the design system and authentic sample-labelled product captures", () => {
    expect(home).toContain('from "@spineworkspace/design-system"');
    expect(home).toContain("Illustrative workspace");
    expect(modes).toContain("Actual product capture · sample data");
    expect(modes).toContain("/images/workbench/account-success/dashboard.webp");
    expect(modes).toContain("/images/workbench/canvas/graph-20261015.webp");
    expect(home).not.toContain("customer logo");
    expect(home).not.toContain("SOC 2");
  });

  it("publishes the requested primary navigation", () => {
    expect(SITE_NAV.map(({ label }) => label)).toEqual([
      "Platform",
      "Workspace",
      "Solutions",
      "Marketplace",
      "Developers",
      "Resources",
      "Pricing",
    ]);
  });
});
