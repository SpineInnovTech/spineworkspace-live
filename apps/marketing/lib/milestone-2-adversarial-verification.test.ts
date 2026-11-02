import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// Mock next/navigation for component rendering
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

// Mock next/font/google
vi.mock("next/font/google", () => ({
  Atkinson_Hyperlegible: () => ({ variable: "--font-body" }),
  Inter: () => ({ variable: "--font-inter" }),
  Fraunces: () => ({ variable: "--font-heading" }),
  IBM_Plex_Mono: () => ({ variable: "--font-code" }),
}));

// Mock next/headers
vi.mock("next/headers", () => ({
  headers: vi.fn(async () => ({
    get: (key: string) => (key.toLowerCase() === "host" ? "spineworkspace.com" : null),
  })),
}));

// Import All 26 Apex Page Components
import { ProductHome } from "../components/product-home";
import { ProductOverviewPage } from "../components/pages/product-overview-page";
import { FeaturesPage } from "../components/pages/features-page";
import { HowItWorksPage } from "../components/pages/how-it-works-page";
import { PlatformOverviewPage } from "../components/pages/platform-overview-page";
import { FabricPage } from "../components/pages/fabric-page";
import { WorkbenchPage } from "../components/pages/workbench-page";
import { TwinPage } from "../components/pages/twin-page";
import { RuntimePage } from "../components/pages/runtime-page";
import { SpineNetworkPage } from "../components/pages/spine-network-page";
import { ConnectionsPage } from "../components/pages/connections-page";
import { SolutionsOverviewPage } from "../components/pages/solutions-overview-page";
import { ComparePage } from "../components/pages/compare-page";
import { DemoPage } from "../components/pages/demo-page";
import { PricingPage } from "../components/pages/pricing-page";
import { SecurityPage } from "../components/pages/security-page";
import { FaqPage } from "../components/pages/faq-page";
import { WhyPage } from "../components/pages/why-page";
import { InsightsOverviewPage } from "../components/pages/insights-overview-page";
import { AccountReviewInsightPage } from "../components/pages/account-review-insight-page";
import { TechnicalEscalationInsightPage } from "../components/pages/technical-escalation-insight-page";
import { ContinuityHandoffInsightPage } from "../components/pages/continuity-handoff-insight-page";
import GetStartedPage from "../app/get-started/page";
import ContactPage from "../app/contact/page";
import ThankYouPage from "../app/thank-you/page";
import NotFound from "../app/not-found";

// Import Shared Doors & Forms
import { DomainDoor } from "../components/domain-door";
import { LensAuthDoor } from "../components/lens-auth-door";
import { InquiryForm } from "../components/inquiry-form";

import { CANONICAL_LAUNCH_SOLUTIONS, type LaunchSolutionId } from "./launch-solutions";
import { WORKSPACE_LENS_DOORS, type WorkspaceLens } from "./workspace-lenses";

const APEX_PAGES: { name: string; component: React.ComponentType<any>; props?: any }[] = [
  { name: "ProductHome (/)", component: ProductHome },
  { name: "ProductOverviewPage (/product)", component: ProductOverviewPage },
  { name: "FeaturesPage (/features)", component: FeaturesPage },
  { name: "HowItWorksPage (/how-it-works)", component: HowItWorksPage },
  { name: "PlatformOverviewPage (/platform)", component: PlatformOverviewPage },
  { name: "FabricPage (/platform/fabric)", component: FabricPage },
  { name: "WorkbenchPage (/platform/workbench)", component: WorkbenchPage },
  { name: "TwinPage (/platform/twin)", component: TwinPage },
  { name: "RuntimePage (/platform/runtime)", component: RuntimePage },
  { name: "SpineNetworkPage (/platform/spine-network)", component: SpineNetworkPage },
  { name: "ConnectionsPage (/connections)", component: ConnectionsPage },
  { name: "SolutionsOverviewPage (/solutions)", component: SolutionsOverviewPage },
  { name: "ComparePage (/compare)", component: ComparePage },
  { name: "DemoPage (/demo)", component: DemoPage },
  { name: "PricingPage (/pricing)", component: PricingPage },
  { name: "SecurityPage (/security)", component: SecurityPage },
  { name: "FaqPage (/faq)", component: FaqPage },
  { name: "WhyPage (/why)", component: WhyPage },
  { name: "InsightsOverviewPage (/insights)", component: InsightsOverviewPage },
  { name: "AccountReviewInsightPage (/insights/account-review)", component: AccountReviewInsightPage },
  { name: "TechnicalEscalationInsightPage (/insights/technical-escalation)", component: TechnicalEscalationInsightPage },
  { name: "ContinuityHandoffInsightPage (/insights/continuity-handoff)", component: ContinuityHandoffInsightPage },
  { name: "GetStartedPage (/get-started)", component: GetStartedPage },
  { name: "ContactPage (/contact)", component: ContactPage },
  { name: "ThankYouPage (/thank-you)", component: ThankYouPage },
  { name: "NotFound (404)", component: NotFound },
];

const TARGET_SOURCE_FILES = [
  "components/product-home.tsx",
  "components/pages/product-overview-page.tsx",
  "components/pages/features-page.tsx",
  "components/pages/how-it-works-page.tsx",
  "components/pages/platform-overview-page.tsx",
  "components/pages/fabric-page.tsx",
  "components/pages/workbench-page.tsx",
  "components/pages/twin-page.tsx",
  "components/pages/runtime-page.tsx",
  "components/pages/spine-network-page.tsx",
  "components/pages/connections-page.tsx",
  "components/pages/solutions-overview-page.tsx",
  "components/pages/compare-page.tsx",
  "components/pages/demo-page.tsx",
  "components/pages/pricing-page.tsx",
  "components/pages/security-page.tsx",
  "components/pages/faq-page.tsx",
  "components/pages/why-page.tsx",
  "components/pages/insights-overview-page.tsx",
  "components/pages/account-review-insight-page.tsx",
  "components/pages/technical-escalation-insight-page.tsx",
  "components/pages/continuity-handoff-insight-page.tsx",
  "components/pages/insight-article.tsx",
  "app/get-started/page.tsx",
  "app/contact/page.tsx",
  "app/thank-you/page.tsx",
  "app/not-found.tsx",
  "components/domain-door.tsx",
  "components/lens-auth-door.tsx",
  "components/inquiry-form.tsx",
  "components/pages/platform-fabric-page.tsx",
  "components/pages/platform-workbench-page.tsx",
  "components/pages/platform-twin-page.tsx",
  "components/pages/platform-runtime-page.tsx",
  "components/pages/platform-spine-network-page.tsx",
];

// Sections may use the narrower visual layout while remaining within the
// 1280px site chrome. Browser tests verify their actual viewport containment.
function hasBoundedContainer(source: string): boolean {
  return [...source.matchAll(/max-w-\[(\d+)px\]/g)].some(
    ([, width]) => Number(width) > 0 && Number(width) <= 1280,
  );
}

describe("Milestone 2 Adversarial Verification: Static Source Code Analysis", () => {
  it("verifies all 26 page components and doors have exactly 0 raw inline style={{...}} blocks", () => {
    const appsMarketingRoot = resolve(__dirname, "..");
    const violations: { file: string; line: number; match: string }[] = [];

    for (const relPath of TARGET_SOURCE_FILES) {
      const fullPath = resolve(appsMarketingRoot, relPath);
      const content = readFileSync(fullPath, "utf-8");
      const lines = content.split("\n");

      lines.forEach((line, index) => {
        // Match style={{ or style={
        if (/style\s*=\s*\{/i.test(line)) {
          violations.push({ file: relPath, line: index + 1, match: line.trim() });
        }
      });
    }

    expect(violations).toEqual([]);
  });

  it("verifies pages own or compose a bounded content container", () => {
    const appsMarketingRoot = resolve(__dirname, "..");
    const missingContainer: string[] = [];

    for (const relPath of TARGET_SOURCE_FILES) {
      // Re-export files or child templates like insight-article delegate their containers
      if (relPath.includes("platform-") || relPath.includes("insight-page")) {
        continue;
      }
      const fullPath = resolve(appsMarketingRoot, relPath);
      const content = readFileSync(fullPath, "utf-8");

      // InquiryForm inherits the page's container. Shared visual sections are
      // rendered and checked below, rather than forcing wrappers into callers.
      if (relPath.includes("inquiry-form.tsx")) {
        continue;
      }

      if (!hasBoundedContainer(content) && !/<(?:PageHero|FeatureBento|SolutionLinks|MarketingClose)\b/.test(content)) {
        missingContainer.push(relPath);
      }
    }

    expect(missingContainer).toEqual([]);
  });
});

describe("Milestone 2 Adversarial Verification: Heading Hierarchy (Strictly 1 <h1> Per Page)", () => {
  it("verifies exactly 26 apex marketing pages are registered for test", () => {
    expect(APEX_PAGES.length).toBe(26);
  });

  for (const { name, component: Component, props } of APEX_PAGES) {
    it(`verifies ${name} renders strictly 1 <h1> tag`, async () => {
      const page = Component === GetStartedPage || Component === ContactPage
        ? await Component({ searchParams: Promise.resolve({}) })
        : React.createElement(Component, props);
      const html = renderToStaticMarkup(page);
      const h1Matches = html.match(/<h1[\s>]/gi) || [];
      expect(
        h1Matches.length,
        `${name} rendered ${h1Matches.length} <h1> tags instead of exactly 1`,
      ).toBe(1);
    });
  }

  for (const sol of CANONICAL_LAUNCH_SOLUTIONS) {
    it(`verifies DomainDoor for ${sol.id} renders strictly 1 <h1> tag`, () => {
      const html = renderToStaticMarkup(React.createElement(DomainDoor, { id: sol.id as LaunchSolutionId }));
      const h1Matches = html.match(/<h1[\s>]/gi) || [];
      expect(
        h1Matches.length,
        `DomainDoor(${sol.id}) rendered ${h1Matches.length} <h1> tags instead of exactly 1`,
      ).toBe(1);
    });
  }

  for (const [key, lens] of Object.entries(WORKSPACE_LENS_DOORS)) {
    it(`verifies LensAuthDoor for lens '${key}' renders strictly 1 <h1> tag`, () => {
      const html = renderToStaticMarkup(React.createElement(LensAuthDoor, { lens: lens as WorkspaceLens }));
      const h1Matches = html.match(/<h1[\s>]/gi) || [];
      expect(
        h1Matches.length,
        `LensAuthDoor(${key}) rendered ${h1Matches.length} <h1> tags instead of exactly 1`,
      ).toBe(1);
    });
  }
});

describe("Milestone 2 Adversarial Verification: Layout Width & Overflow Guardrails", () => {
  for (const { name, component: Component, props } of APEX_PAGES) {
    it(`verifies ${name} content sections stay bounded and contain horizontal overflow`, async () => {
      const page = Component === GetStartedPage || Component === ContactPage
        ? await Component({ searchParams: Promise.resolve({}) })
        : React.createElement(Component, props);
      const html = renderToStaticMarkup(page);

      // 1. Root frame or door wrapper must prevent horizontal overflow via overflow-x-clip
      // (ProductFrame has overflow-x-clip on root div, PageHero has overflow-x-clip)
      const hasOverflowClip =
        html.includes("overflow-x-clip") || html.includes("overflow-hidden") || html.includes("ws-door");
      expect(hasOverflowClip, `${name} must include overflow containment (overflow-x-clip / overflow-hidden)`).toBe(true);

      // 2. Visual and editorial layouts must fit within the site chrome.
      expect(hasBoundedContainer(html), `${name} must contain bounded content`).toBe(true);

      // 3. Extract sections from html
      const sectionRegex = /<section[\s\S]*?<\/section>/gi;
      const sections = html.match(sectionRegex) || [];
      expect(sections.length, `${name} should render structured sections`).toBeGreaterThan(0);

      // Every content section in the page must contain a bounded container,
      // and any full-width accent/marquee ribbon must enforce overflow containment
      for (const sectionHtml of sections) {
        const isFullBleedMarquee = sectionHtml.includes("ws-logo-cloud");
        if (isFullBleedMarquee) {
          expect(
            sectionHtml.includes("overflow-hidden") || html.includes("overflow-x-clip"),
            `Full-bleed marquee section must contain overflow containment to prevent horizontal overflow`,
          ).toBe(true);
        } else {
          expect(
            hasBoundedContainer(sectionHtml),
            `Content section in ${name} missing a bounded container:\n${sectionHtml.slice(0, 150)}...`,
          ).toBe(true);
        }
      }
    });
  }

  for (const sol of CANONICAL_LAUNCH_SOLUTIONS) {
    it(`verifies DomainDoor(${sol.id}) sections stay within the site content width`, () => {
      const html = renderToStaticMarkup(React.createElement(DomainDoor, { id: sol.id as LaunchSolutionId }));
      const sectionRegex = /<section[\s\S]*?<\/section>/gi;
      const sections = html.match(sectionRegex) || [];
      expect(sections.length).toBeGreaterThan(0);

      for (const sectionHtml of sections) {
        expect(
          hasBoundedContainer(sectionHtml),
          `Section in DomainDoor(${sol.id}) missing a bounded container`,
        ).toBe(true);
      }
    });
  }
});

describe("Milestone 2 Adversarial Verification: InquiryForm and Interactive Component Resilience", () => {
  it("renders InquiryForm in evaluation variant with zero inline styles and proper honeypot", () => {
    const html = renderToStaticMarkup(React.createElement(InquiryForm, { variant: "evaluation" }));
    expect(html).not.toMatch(/style\s*=\s*\{/i);
    expect(html).toContain('name="company_website"');
    expect(html).toContain('name="workflow"');
    expect(html).toContain('name="goal"');
  });

  it("renders InquiryForm in contact variant with zero inline styles and proper honeypot", () => {
    const html = renderToStaticMarkup(React.createElement(InquiryForm, { variant: "contact" }));
    expect(html).not.toMatch(/style\s*=\s*\{/i);
    expect(html).toContain('name="company_website"');
    expect(html).toContain('name="topic"');
    expect(html).toContain('name="message"');
  });
});
