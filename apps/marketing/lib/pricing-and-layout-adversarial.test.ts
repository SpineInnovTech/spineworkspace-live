import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  calculateWorkspaceEstimate,
  calculateDeterministicPricing,
  formatCurrency,
  TIER_CONFIGS,
  PRICING_CONSTANTS,
} from "@spineworkspace/workbench-config";

/**
 * Milestone 1 Adversarial Test Suite:
 * Rigorously verifies:
 * 1. Exact integer-cent precision across User Pro, Team, seat add-ons, stream add-ons, and proposal packs.
 * 2. Deterministic 20% annual discount mathematics.
 * 3. Static and dynamic pricing calculation integrity in SolutionPricingPanel.
 * 4. Layout width constraints (max-w-[1280px] containers) across core chrome and section components.
 */

describe("Milestone 1 Adversarial Challenge: Pricing Precision & 20% Annual Discount Math", () => {
  it("verifies User Pro exact integer-cent pricing ($19.00/mo, $182.40/yr)", () => {
    // Pro Tier monthly
    const proMonthly = calculateWorkspaceEstimate({
      tier: "pro",
      billingInterval: "monthly",
    });
    expect(proMonthly.monthlyEquivalentCents).toBe(1900); // $19.00 = 1900 cents
    expect(proMonthly.totalInvoicedCents).toBe(1900);
    // formatCurrency omits trailing .00 on whole dollar amounts ($19 vs $19.00) unless forceDecimals is set
    expect(proMonthly.display.monthlyEquivalentFormatted).toBe("$19");
    expect(proMonthly.display.totalInvoicedFormatted).toBe("$19/mo");

    // Pro Tier annual (20% discount)
    const proAnnual = calculateWorkspaceEstimate({
      tier: "pro",
      billingInterval: "annual",
    });
    // Base monthly: 1900 * 0.8 = 1520 cents ($15.20)
    expect(proAnnual.monthlyEquivalentCents).toBe(1520);
    // Invoiced: 1520 * 12 = 18240 cents ($182.40)
    expect(proAnnual.totalInvoicedCents).toBe(18240);
    expect(proAnnual.display.monthlyEquivalentFormatted).toBe("$15.20");
    expect(proAnnual.display.totalInvoicedFormatted).toBe("$182.40/yr");

    // Exact annual discount check
    const annualSavingsCents = (1900 * 12) - proAnnual.totalInvoicedCents;
    expect(annualSavingsCents).toBe(22800 - 18240); // 4560 cents ($45.60)
    expect(annualSavingsCents / 22800).toBe(0.2); // Exactly 20.00%
  });

  it("verifies Team base exact integer-cent pricing ($249.00/mo, $2,390.40/yr for 5 seats)", () => {
    // Team Tier monthly
    const teamMonthly = calculateWorkspaceEstimate({
      tier: "team",
      billingInterval: "monthly",
      seats: 5,
    });
    expect(teamMonthly.monthlyEquivalentCents).toBe(24900); // $249.00
    expect(teamMonthly.totalInvoicedCents).toBe(24900);
    expect(teamMonthly.display.monthlyEquivalentFormatted).toBe("$249");
    expect(teamMonthly.display.totalInvoicedFormatted).toBe("$249/mo");

    // Team Tier annual (20% discount)
    const teamAnnual = calculateWorkspaceEstimate({
      tier: "team",
      billingInterval: "annual",
      seats: 5,
    });
    // Base monthly: 24900 * 0.8 = 19920 cents ($199.20)
    expect(teamAnnual.monthlyEquivalentCents).toBe(19920);
    // Invoiced: 19920 * 12 = 239040 cents ($2,390.40)
    expect(teamAnnual.totalInvoicedCents).toBe(239040);
    expect(teamAnnual.display.monthlyEquivalentFormatted).toBe("$199.20");
    expect(teamAnnual.display.totalInvoicedFormatted).toBe("$2,390.40/yr");

    // Exact annual discount check
    const fullAnnualCostCents = 24900 * 12; // 298800 cents ($2,988.00)
    const annualSavingsCents = fullAnnualCostCents - teamAnnual.totalInvoicedCents;
    expect(annualSavingsCents).toBe(298800 - 239040); // 59760 cents ($597.60)
    expect(annualSavingsCents / fullAnnualCostCents).toBe(0.2); // Exactly 20.00%
  });

  it("verifies additional seat add-on pricing ($29.00/mo, $23.20/mo billed annually)", () => {
    const seatMonthlyCents = TIER_CONFIGS.team.additionalSeatMonthlyPriceCents;
    expect(seatMonthlyCents).toBe(2900); // $29.00

    const seatAnnualMonthlyEquivalent = Math.round(seatMonthlyCents * PRICING_CONSTANTS.DISCOUNT_MULTIPLIER);
    expect(seatAnnualMonthlyEquivalent).toBe(2320); // $23.20

    const seatAnnualTotalCents = seatAnnualMonthlyEquivalent * 12;
    expect(seatAnnualTotalCents).toBe(27840); // $278.40/yr

    // Test with 6 seats (1 extra seat)
    const monthly6 = calculateWorkspaceEstimate({
      tier: "team",
      billingInterval: "monthly",
      seats: 6,
    });
    expect(monthly6.seats.additional).toBe(1);
    expect(monthly6.seats.ratePerSeatCents).toBe(2900);
    expect(monthly6.seats.monthlyEquivalentCents).toBe(2900);
    expect(monthly6.monthlyEquivalentCents).toBe(24900 + 2900); // 27800 cents ($278.00)

    const annual6 = calculateWorkspaceEstimate({
      tier: "team",
      billingInterval: "annual",
      seats: 6,
    });
    expect(annual6.seats.additional).toBe(1);
    expect(annual6.seats.ratePerSeatCents).toBe(2320);
    expect(annual6.seats.monthlyEquivalentCents).toBe(2320);
    expect(annual6.monthlyEquivalentCents).toBe(19920 + 2320); // 22240 cents ($222.40)
    expect(annual6.totalInvoicedCents).toBe(22240 * 12); // 266880 cents ($2,668.80)
  });

  it("verifies standard and realtime stream add-on pricing precision", () => {
    // Standard stream add-on: 800c ($8.00/mo) base, 640c ($6.40/mo) annual
    expect(PRICING_CONSTANTS.STREAM_STANDARD_MONTHLY_CENTS).toBe(800);
    expect(Math.round(PRICING_CONSTANTS.STREAM_STANDARD_MONTHLY_CENTS * 0.8)).toBe(640);

    // Realtime stream add-on: 1000c ($10.00/mo) base, 800c ($8.00/mo) annual
    expect(PRICING_CONSTANTS.STREAM_REALTIME_MONTHLY_CENTS).toBe(1000);
    expect(Math.round(PRICING_CONSTANTS.STREAM_REALTIME_MONTHLY_CENTS * 0.8)).toBe(800);

    // Stream upgrade delta: 200c ($2.00/mo) base, 160c ($1.60/mo) annual
    expect(PRICING_CONSTANTS.STREAM_UPGRADE_DELTA_MONTHLY_CENTS).toBe(200);
    expect(Math.round(PRICING_CONSTANTS.STREAM_UPGRADE_DELTA_MONTHLY_CENTS * 0.8)).toBe(160);

    // Test with 15 standard streams (10 included in Team + 5 extra)
    const monthlyStreams = calculateWorkspaceEstimate({
      tier: "team",
      billingInterval: "monthly",
      standardStreams: 15,
    });
    expect(monthlyStreams.streams.excessStandard).toBe(5);
    expect(monthlyStreams.streams.totalCostCents).toBe(5 * 800); // 4000 cents ($40.00)
    expect(monthlyStreams.monthlyEquivalentCents).toBe(24900 + 4000); // 28900 cents ($289.00)

    const annualStreams = calculateWorkspaceEstimate({
      tier: "team",
      billingInterval: "annual",
      standardStreams: 15,
    });
    expect(annualStreams.streams.excessStandard).toBe(5);
    expect(annualStreams.streams.totalCostCents).toBe(5 * 640); // 3200 cents ($32.00)
    expect(annualStreams.monthlyEquivalentCents).toBe(19920 + 3200); // 23120 cents ($231.20)
  });

  it("verifies AI Twin proposal pack add-on pricing precision ($20.00/mo base, $16.00/mo annual)", () => {
    expect(PRICING_CONSTANTS.PROPOSAL_PACK_SIZE).toBe(1000);
    expect(PRICING_CONSTANTS.PROPOSAL_PACK_MONTHLY_CENTS).toBe(2000); // $20.00
    expect(Math.round(PRICING_CONSTANTS.PROPOSAL_PACK_MONTHLY_CENTS * 0.8)).toBe(1600); // $16.00

    // Team includes 1500 proposals. Requesting 3500 proposals = 2 packs of 1000
    const monthlyPacks = calculateWorkspaceEstimate({
      tier: "team",
      billingInterval: "monthly",
      proposals: 3500,
    });
    expect(monthlyPacks.proposals.additionalPacks).toBe(2);
    expect(monthlyPacks.proposals.ratePerPackCents).toBe(2000);
    expect(monthlyPacks.proposals.monthlyEquivalentCents).toBe(4000); // $40.00
    expect(monthlyPacks.monthlyEquivalentCents).toBe(24900 + 4000); // 28900 cents

    const annualPacks = calculateWorkspaceEstimate({
      tier: "team",
      billingInterval: "annual",
      proposals: 3500,
    });
    expect(annualPacks.proposals.additionalPacks).toBe(2);
    expect(annualPacks.proposals.ratePerPackCents).toBe(1600);
    expect(annualPacks.proposals.monthlyEquivalentCents).toBe(3200); // $32.00
    expect(annualPacks.monthlyEquivalentCents).toBe(19920 + 3200); // 23120 cents
  });

  it("verifies Design Partner Cohort Preview pricing ($149.00/mo flat, non-stackable with annual discount)", () => {
    expect(PRICING_CONSTANTS.DESIGN_PARTNER_MONTHLY_CENTS).toBe(14900); // $149.00

    const dpMonthly = calculateWorkspaceEstimate({
      tier: "team",
      billingInterval: "monthly",
      isDesignPartnerPreview: true,
      seats: 5,
      standardStreams: 10,
    });
    expect(dpMonthly.isDesignPartner).toBe(true);
    expect(dpMonthly.baseMonthlyEquivalentCents).toBe(14900);
    expect(dpMonthly.monthlyEquivalentCents).toBe(14900);
    expect(dpMonthly.display.baseFormatted).toBe("$149");

    // Annual interval does NOT double-discount design partner base
    const dpAnnual = calculateWorkspaceEstimate({
      tier: "team",
      billingInterval: "annual",
      isDesignPartnerPreview: true,
      seats: 5,
      standardStreams: 10,
    });
    expect(dpAnnual.isDesignPartner).toBe(true);
    expect(dpAnnual.baseMonthlyEquivalentCents).toBe(14900);
    expect(dpAnnual.display.baseFormatted).toBe("$149");
  });
});

describe("Milestone 1 Adversarial Challenge: Combinatorial Fuzzing & Integer Cents Invariant", () => {
  it("guarantees every input permutation yields strictly integer cents with zero rounding drift", () => {
    const seatOptions = [5, 6, 7, 10, 20, 50];
    const streamOptions = [10, 11, 15, 20, 30];
    const proposalPackOptions = [0, 1, 2, 5, 10];
    const intervals: ("monthly" | "annual")[] = ["monthly", "annual"];
    const dpOptions = [false, true];

    let totalCasesTested = 0;

    for (const seats of seatOptions) {
      for (const streams of streamOptions) {
        for (const packs of proposalPackOptions) {
          for (const interval of intervals) {
            for (const isDp of dpOptions) {
              totalCasesTested++;
              const result = calculateWorkspaceEstimate({
                tier: "team",
                billingInterval: interval,
                seats,
                standardStreams: streams,
                proposals: 1500 + packs * 1000,
                isDesignPartnerPreview: isDp,
              });

              // Strict integer invariants
              expect(Number.isInteger(result.monthlyEquivalentCents)).toBe(true);
              expect(Number.isInteger(result.totalInvoicedCents)).toBe(true);
              expect(Number.isInteger(result.baseMonthlyEquivalentCents)).toBe(true);
              expect(Number.isInteger(result.seats.monthlyEquivalentCents)).toBe(true);
              expect(Number.isInteger(result.streams.totalCostCents)).toBe(true);
              expect(Number.isInteger(result.proposals.monthlyEquivalentCents)).toBe(true);

              // Arithmetic sum invariant
              const sum =
                result.baseMonthlyEquivalentCents +
                result.seats.monthlyEquivalentCents +
                result.streams.totalCostCents +
                result.proposals.monthlyEquivalentCents;
              expect(result.monthlyEquivalentCents).toBe(sum);

              // Total invoiced invariant (annual is 12x monthly equivalent, unless design partner which is monthly)
              if (interval === "annual" && !isDp) {
                expect(result.totalInvoicedCents).toBe(result.monthlyEquivalentCents * 12);
              } else {
                expect(result.totalInvoicedCents).toBe(result.monthlyEquivalentCents);
              }

              // Currency format sanity: matches $X or $X.YY or $X,XXX or $X,XXX.YY
              expect(result.display.monthlyEquivalentFormatted).toMatch(/^\$[0-9]{1,3}(,[0-9]{3})*(\.[0-9]{2})?$/);
            }
          }
        }
      }
    }

    expect(totalCasesTested).toBe(6 * 5 * 5 * 2 * 2); // 600 combinations
  });
});

describe("Milestone 1 Adversarial Challenge: SolutionPricingPanel Implementation Integrity", () => {
  const panelPath = path.resolve(__dirname, "../components/solution-pricing-panel.tsx");
  const panelSource = fs.readFileSync(panelPath, "utf-8");

  it("verifies SolutionPricingPanel contains zero raw inline style layout objects", () => {
    // Assert zero style={{ ... }} in component
    expect(panelSource).not.toMatch(/style=\{\{/);
  });

  it("verifies SolutionPricingPanel imports and uses calculateWorkspaceEstimate", () => {
    expect(panelSource).toContain('import {\n  calculateWorkspaceEstimate,\n} from "@spineworkspace/workbench-config"');
    expect(panelSource).toContain("calculateWorkspaceEstimate({");
  });

  it("verifies SolutionPricingPanel renders verbatim certified pricing tier strings", () => {
    // User Pro prices
    expect(panelSource).toContain('{isAnnual ? "$15.20" : "$19.00"}');
    expect(panelSource).toContain("$182.40/yr invoiced annually");

    // Team prices
    expect(panelSource).toContain('{isAnnual ? "$199.20" : "$249.00"}');
    expect(panelSource).toContain("$2,390.40/yr invoiced annually");

    // Additional seat price text
    expect(panelSource).toContain("+$29.00/month per additional seat ($23.20 billed annually)");
    expect(panelSource).toContain('Additional seats: ${isAnnual && !isDesignPartnerPreview ? "23.20" : "29.00"}/seat/month.');

    // Additional stream price text
    expect(panelSource).toContain('Additional standard streams: ${isAnnual && !isDesignPartnerPreview ? "6.40" : "8.00"}/stream/month.');

    // Additional proposals price text
    expect(panelSource).toContain('Packs of 1,000: ${isAnnual && !isDesignPartnerPreview ? "16.00" : "20.00"}/pack/month.');
  });
});

describe("Milestone 1 Adversarial Challenge: Layout Width Constraints & max-w-[1280px]", () => {
  const componentsDir = path.resolve(__dirname, "../components");

  it("verifies max-w-[1280px] container wrapper in site-header.tsx", () => {
    const headerSource = fs.readFileSync(path.join(componentsDir, "site-header.tsx"), "utf-8");
    expect(headerSource).toContain("max-w-[1280px]");
    expect(headerSource).toMatch(/mx-auto.*max-w-\[1280px\]/);
  });

  it("verifies max-w-[1280px] container wrapper in site-footer.tsx", () => {
    const footerSource = fs.readFileSync(path.join(componentsDir, "site-footer.tsx"), "utf-8");
    expect(footerSource).toContain("max-w-[1280px]");
    expect(footerSource).toMatch(/mx-auto.*max-w-\[1280px\]/);
  });

  it("verifies max-w-[1280px] container wrapper in final-cta.tsx", () => {
    const ctaSource = fs.readFileSync(path.join(componentsDir, "final-cta.tsx"), "utf-8");
    expect(ctaSource).toContain("max-w-[1280px]");
    expect(ctaSource).toMatch(/mx-auto.*max-w-\[1280px\]/);
  });

  it("keeps the visual hero in a centered content container no wider than the site chrome", () => {
    const heroSource = fs.readFileSync(path.join(componentsDir, "marketing/page-hero.tsx"), "utf-8");
    const container = heroSource.match(/mx-auto max-w-\[(\d+)px\]/);
    expect(container).not.toBeNull();
    expect(Number(container![1])).toBeGreaterThan(0);
    expect(Number(container![1])).toBeLessThanOrEqual(1280);
  });

  it("verifies components/page-hero.tsx re-exports marketing/page-hero.tsx", () => {
    const pageHeroForwarder = fs.readFileSync(path.join(componentsDir, "page-hero.tsx"), "utf-8");
    expect(pageHeroForwarder).toContain('export { PageHero, heroGlassClass, type PageHeroProps } from "@/components/marketing/page-hero"');
  });

  it("verifies max-w-[1280px] container wrapper in marketing/section.tsx", () => {
    const sectionSource = fs.readFileSync(path.join(componentsDir, "marketing/section.tsx"), "utf-8");
    expect(sectionSource).toContain("max-w-[1280px]");
    expect(sectionSource).toMatch(/mx-auto.*max-w-\[1280px\]/);
  });

  it("verifies max-w-[1280px] container wrapper in solution-pricing-panel.tsx", () => {
    const pricingPanelSource = fs.readFileSync(path.join(componentsDir, "solution-pricing-panel.tsx"), "utf-8");
    expect(pricingPanelSource).toContain("max-w-[1280px]");
    expect(pricingPanelSource).toMatch(/mx-auto.*max-w-\[1280px\]/);
  });

  it("verifies product-frame.tsx architectural design: full-viewport root shell allowing full-bleed background bands", () => {
    const frameSource = fs.readFileSync(path.join(componentsDir, "product-frame.tsx"), "utf-8");
    // ProductFrame intentionally wraps children in <main id="content" className="flex-1 w-full">
    // so section background bands (dark/white/muted/ice) span edge-to-edge (100vw),
    // while inner section containers enforce max-w-[1280px] mx-auto.
    expect(frameSource).toContain('<main id="content" tabIndex={-1} className="flex-1 w-full">');
    expect(frameSource).toContain("min-h-screen flex flex-col bg-white text-[var(--iw-text-primary)] overflow-x-clip");
    expect(frameSource).toContain("<SiteHeader");
    expect(frameSource).toContain("<SiteFooter");
  });
});
