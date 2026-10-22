import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { MARKETING_POSITIONING } from "./marketing-positioning";
import { PRODUCT_PAGES } from "./page-content";
import { PRODUCT_PAGES_2 } from "./page-content-2";
import { SOLUTION_OVERVIEW } from "./solutions-and-resources";

const homeSource = readFileSync(
  new URL("../components/product-home.tsx", import.meta.url),
  "utf8",
);
const orbitalSource = readFileSync(
  new URL("../components/orbital-hero-banner.tsx", import.meta.url),
  "utf8",
);
const whySource = readFileSync(
  new URL("../app/why/page.tsx", import.meta.url),
  "utf8",
);
const storySource = readFileSync(
  new URL("../app/story/page.tsx", import.meta.url),
  "utf8",
);
const solutionsSource = readFileSync(
  new URL("../app/solutions/page.tsx", import.meta.url),
  "utf8",
);

describe("Marketing Canon Guard: Immutable Brand & Positioning Core", () => {
  it("locks the canonical Category", () => {
    expect(MARKETING_POSITIONING.category).toBe(
      "The Governed Business-Context Workspace",
    );
  });

  it("locks the canonical Hero Headline and Accent", () => {
    expect(MARKETING_POSITIONING.hero.headline).toBe(
      "Humans govern the business.",
    );
    expect(MARKETING_POSITIONING.hero.accent).toBe("AI helps the work.");
  });

  it("locks the canonical Lead paragraph", () => {
    expect(MARKETING_POSITIONING.hero.lead).toBe(
      "SpineWorkspace is where humans and AI share one governed view of the business. Your existing tools keep the record. Your Twin prepares the next step. You decide. The story continues.",
    );
  });

  it("locks the canonical Tagline across positioning constants", () => {
    const canonicalTagline =
      "Source systems stay authoritative. Authority stays with people. Context stays with the work.";
    expect(MARKETING_POSITIONING.tagline).toBe(canonicalTagline);
    expect(MARKETING_POSITIONING.hero.accessNote).toBe(canonicalTagline);
  });

  it("locks the homepage component tree to render canonical hero copy and orbital banner", () => {
    expect(homeSource).toContain(
      "{MARKETING_POSITIONING.category}",
    );
    expect(homeSource).toContain(
      "{MARKETING_POSITIONING.hero.headline} <em>{MARKETING_POSITIONING.hero.accent}</em>",
    );
    expect(homeSource).toContain(
      "{MARKETING_POSITIONING.hero.lead}",
    );
    expect(homeSource).toContain(
      "<OrbitalHeroBanner mode=\"product\" />",
    );
    expect(homeSource).toContain(
      "Humans govern the business. AI helps the work.",
    );
    expect(homeSource).toContain(
      "{MARKETING_POSITIONING.tagline}",
    );

    // Orbital hero banner visual copy assertions
    expect(orbitalSource).toContain("GOVERNED BUSINESS-CONTEXT WORKSPACE");
    expect(orbitalSource).toContain("Humans govern the business.");
    expect(orbitalSource).toContain("AI helps the work.");
    expect(orbitalSource).toContain(
      "Source systems stay authoritative. Authority stays with people.",
    );
    expect(orbitalSource).toContain(
      "SpineWorkspace is where humans and AI share one governed view of the business. Your existing tools keep the record. Your Twin prepares the next step. You decide. The story continues.",
    );
  });
});

describe("Marketing Canon Guard: Canonical Founder Story in /why and /story", () => {
  const CANONICAL_FOUNDER_NARRATIVE = [
    "When I was a MuleSoft Customer Success Manager at Salesforce, I managed four enterprise accounts. Keeping an account healthy meant tracking goals, deployments, usage, support, and a success plan across disconnected systems. We maintained this in Excel and rebuilt the story every week for leadership.",
    "One $8 million renewal was already red when it was handed to me. There was no reliable history of what had happened since the product was bought. I connected Slack, email, the MuleSoft connector, and multiple Salesforce connectors (including Org 62 and Accounts) through Gemini and NotebookLM. That connected context showed the real problem: the customer had never started meaningful usage. With that clarity I took the appropriate measures, and the $8 million account was saved.",
    "The lasting gap was clear. Data could be pulled, but there was still no continuous, shared record of decisions, blockers, and outcomes that stayed with the work. Existing tools remained the systems of record, yet the story of the account did not.",
    "That is why SpineWorkspace exists: so humans and AI can share one governed view of the business, while source systems stay authoritative and people retain the decision. Context and decisions carry forward so the story does not have to be rebuilt.",
  ];

  it("ensures the full $8M Salesforce/MuleSoft narrative exists in /why", () => {
    for (const paragraph of CANONICAL_FOUNDER_NARRATIVE) {
      expect(whySource).toContain(paragraph);
    }
    expect(whySource).toContain("Founder Story");
    expect(whySource).toContain(
      "An $8 million renewal was red with no history. Connecting the authorized systems showed the real blocker. The account was saved. The gap that remained — no continuous shared record of the work — is what Spine is built to close.",
    );
    expect(whySource).toContain(
      "Humans govern. AI helps. Spine preserves continuity.",
    );
  });

  it("ensures the full $8M Salesforce/MuleSoft narrative exists in /story", () => {
    for (const paragraph of CANONICAL_FOUNDER_NARRATIVE) {
      expect(storySource).toContain(paragraph);
    }
    expect(storySource).toContain(
      "The $8 Million Account and the Missing Thread",
    );
    expect(storySource).toContain(
      "An $8 million renewal was red with no history. Connecting the authorized systems showed the real blocker. The account was saved. The gap that remained is what Spine is built to close.",
    );
    expect(storySource).toContain("Origin & Purpose");
    expect(storySource).toContain("Why Spine Workspace exists.");
  });

  it("locks key pull-quotes so founder conviction cannot be weakened or removed", () => {
    const canonicalWhyQuote =
      "An $8 million renewal was red with no history. Connecting the authorized systems showed the real blocker. The account was saved. The gap that remained — no continuous shared record of the work — is what Spine is built to close.";
    const canonicalPurposeQuote =
      "That is why SpineWorkspace exists: so humans and AI can share one governed view of the business, while source systems stay authoritative and people retain the decision. Context and decisions carry forward so the story does not have to be rebuilt.";

    expect(whySource).toContain(canonicalWhyQuote);
    expect(storySource).toContain(canonicalPurposeQuote);
  });
});

describe("Marketing Canon Guard: Subpage Hero Cascade across 10 Core Routes", () => {
  interface RouteHeroSpec {
    route: string;
    eyebrow: string;
    title: string;
    lead: string;
  }

  const CORE_10_ROUTES: RouteHeroSpec[] = [
    {
      route: "/product",
      eyebrow: PRODUCT_PAGES.product.eyebrow ?? "",
      title: PRODUCT_PAGES.product.title,
      lead: PRODUCT_PAGES.product.lead ?? "",
    },
    {
      route: "/product/how-it-works",
      eyebrow: PRODUCT_PAGES["how-it-works"].eyebrow ?? "",
      title: PRODUCT_PAGES["how-it-works"].title,
      lead: PRODUCT_PAGES["how-it-works"].lead ?? "",
    },
    {
      route: "/product/workbench",
      eyebrow: PRODUCT_PAGES.workbench.eyebrow ?? "",
      title: PRODUCT_PAGES.workbench.title,
      lead: PRODUCT_PAGES.workbench.lead ?? "",
    },
    {
      route: "/product/fabric",
      eyebrow: PRODUCT_PAGES.fabric.eyebrow ?? "",
      title: PRODUCT_PAGES.fabric.title,
      lead: PRODUCT_PAGES.fabric.lead ?? "",
    },
    {
      route: "/product/twin",
      eyebrow: PRODUCT_PAGES.twin.eyebrow ?? "",
      title: PRODUCT_PAGES.twin.title,
      lead: PRODUCT_PAGES.twin.lead ?? "",
    },
    {
      route: "/product/network-mcp",
      eyebrow: PRODUCT_PAGES["network-mcp"].eyebrow ?? "",
      title: PRODUCT_PAGES["network-mcp"].title,
      lead: PRODUCT_PAGES["network-mcp"].lead ?? "",
    },
    {
      route: "/product/runtime",
      eyebrow: PRODUCT_PAGES.runtime.eyebrow ?? "",
      title: PRODUCT_PAGES.runtime.title,
      lead: PRODUCT_PAGES.runtime.lead ?? "",
    },
    {
      route: "/product/platform",
      eyebrow: PRODUCT_PAGES_2.platform.eyebrow ?? "",
      title: PRODUCT_PAGES_2.platform.title,
      lead: PRODUCT_PAGES_2.platform.lead ?? "",
    },
    {
      route: "/solutions",
      eyebrow: "Solutions",
      title: SOLUTION_OVERVIEW.title,
      lead: SOLUTION_OVERVIEW.lead,
    },
    {
      route: "/why",
      eyebrow: "The product difference",
      title: "Technology should understand the business it serves.",
      lead: "SpineWorkspace is the workspace where that understanding is shared — by people and AI — and governed.",
    },
  ];

  it("verifies exactly 10 core routes in the primary cascade suite", () => {
    expect(CORE_10_ROUTES).toHaveLength(10);
  });

  it.each(CORE_10_ROUTES)(
    "preserves hero cascade integrity for $route (eyebrow, title, lead)",
    ({ route, eyebrow, title, lead }) => {
      expect(eyebrow, `${route} must have a non-empty eyebrow`).toBeTruthy();
      expect(title, `${route} must have a non-empty title`).toBeTruthy();
      expect(lead, `${route} must have a non-empty lead`).toBeTruthy();

      expect(eyebrow.length).toBeGreaterThanOrEqual(5);
      expect(title.length).toBeGreaterThanOrEqual(10);
      expect(lead.length).toBeGreaterThanOrEqual(20);
    },
  );

  it("locks exact canonical hero copy for all 10 core subpages", () => {
    // 1. /product
    expect(PRODUCT_PAGES.product.eyebrow).toBe("Architecture for connected work");
    expect(PRODUCT_PAGES.product.title).toBe(
      "One architecture for connected business work.",
    );
    expect(PRODUCT_PAGES.product.lead).toBe(
      "Fabric holds the context. Workbench shows the work. Twin prepares. Runtime governs the outcome. Your tools keep the record.",
    );

    // 2. /product/how-it-works
    expect(PRODUCT_PAGES["how-it-works"].eyebrow).toBe("Product flow");
    expect(PRODUCT_PAGES["how-it-works"].title).toBe(
      "From scattered records to a reviewed next step.",
    );
    expect(PRODUCT_PAGES["how-it-works"].lead).toBe(
      "Connect what you are authorized to see. Prepare with your Twin. Review, decide, and keep the outcome.",
    );

    // 3. /product/workbench
    expect(PRODUCT_PAGES.workbench.eyebrow).toBe("The human workspace");
    expect(PRODUCT_PAGES.workbench.title).toBe(
      "The workspace where business context becomes daily work.",
    );
    expect(PRODUCT_PAGES.workbench.lead).toBe(
      "Role-aware dashboards, Canvas, and live views across accounts, tasks, commitments, and approvals. Move between personal and team perspectives with clear boundaries.",
    );

    // 4. /product/fabric
    expect(PRODUCT_PAGES.fabric.eyebrow).toBe(
      "The context that stays with the work",
    );
    expect(PRODUCT_PAGES.fabric.title).toBe(
      "The context that stays with the work.",
    );
    expect(PRODUCT_PAGES.fabric.lead).toBe(
      "Relate authorized records, evidence, goals, and decisions without moving the source of truth. Humans and AI retrieve the same story.",
    );

    // 5. /product/twin
    expect(PRODUCT_PAGES.twin.eyebrow).toBe("The AI counterpart");
    expect(PRODUCT_PAGES.twin.title).toBe(
      "An AI counterpart grounded in the context of your work.",
    );
    expect(PRODUCT_PAGES.twin.lead).toBe(
      "Your Twin investigates, reasons over permitted context, and drafts next steps for human review. It collaborates with you; it never assumes your authority.",
    );

    // 6. /product/network-mcp
    expect(PRODUCT_PAGES["network-mcp"].eyebrow).toBe(
      "Governed context for AI hosts",
    );
    expect(PRODUCT_PAGES["network-mcp"].title).toBe(
      "Bring external AI hosts into governed business context.",
    );
    expect(PRODUCT_PAGES["network-mcp"].lead).toBe(
      "Connect Claude, ChatGPT, Cursor, and custom agents via Model Context Protocol (MCP) to authorized context and capabilities with strict policy gates.",
    );

    // 7. /product/runtime
    expect(PRODUCT_PAGES.runtime.eyebrow).toBe("Governed execution");
    expect(PRODUCT_PAGES.runtime.title).toBe(
      "Separate proposals, approval, execution, and verification.",
    );
    expect(PRODUCT_PAGES.runtime.lead).toBe(
      "Every proposed action resolves deterministically to allowed, approval-required, or blocked. Outcomes are observed and reconciled back to your systems of record.",
    );

    // 8. /product/platform
    expect(PRODUCT_PAGES_2.platform.eyebrow).toBe(
      "The operating control plane",
    );
    expect(PRODUCT_PAGES_2.platform.title).toBe(
      "Give connected work a place to be governed.",
    );
    expect(PRODUCT_PAGES_2.platform.lead).toBe(
      "Fabric holds the context. Workbench shows the work. Twin prepares. Runtime governs the outcome. Your tools keep the record.",
    );

    // 9. /solutions
    expect(SOLUTION_OVERVIEW.title).toBe("Different roles. Same shared context.");
    expect(SOLUTION_OVERVIEW.lead).toBe(
      "Views adapt to the responsibility. Authority and the business story stay governed. Spine Workspace helps each role see the part they own without losing the larger story.",
    );
    expect(solutionsSource).toContain('eyebrow="Solutions"');
    expect(solutionsSource).toContain("title={SOLUTION_OVERVIEW.title}");
    expect(solutionsSource).toContain("lead={SOLUTION_OVERVIEW.lead}");

    // 10. /why
    expect(whySource).toContain('eyebrow: "The product difference"');
    expect(whySource).toContain(
      'title: "Technology should understand the business it serves."',
    );
    expect(whySource).toContain(
      'lead:\n    "SpineWorkspace is the workspace where that understanding is shared — by people and AI — and governed."',
    );
  });

  it("also guards /story page hero integrity as the companion narrative route", () => {
    expect(storySource).toContain('eyebrow: "Origin & Purpose"');
    expect(storySource).toContain('title: "Why Spine Workspace exists."');
    expect(storySource).toContain(
      'lead:\n    "An $8 million renewal was red with no history. Connecting the authorized systems showed the real blocker. The account was saved. The gap that remained is what Spine is built to close."',
    );
  });
});
