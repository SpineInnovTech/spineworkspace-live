import type { StaticPageContent } from "./types";
import { PRICING_PAGE_CONTENT } from "./pricing";

export const STATIC_PAGES: StaticPageContent[] = [
  {
    slug: "home",
    path: "/",
    seo: {
      title: "Spine Workspace | The Self-Organizing Workspace by IntegrateWise",
      description:
        "Spine Workspace assembles the exact context, data, and governed actions you need based on your role and what is happening right now.",
      keywords: [
        "Spine Workspace",
        "Self-Organizing Workspace",
        "governed AI",
        "operational continuity",
        "Adaptive Spine",
        "IntegrateWise",
      ],
    },
    hero: {
      eyebrow: "The Self-Organizing Workspace",
      title: "The workspace that organizes itself around your work.",
      subtitle:
        "Spine Workspace assembles the exact context, data, and governed actions you need based on your role, your domain, and what is happening right now. Not a dashboard. A compiled projection of work.",
      primaryCta: {
        label: "Start Workspace Free",
        href: "https://activation.spineworkspace.com",
      },
      secondaryCta: {
        label: "Explore solutions",
        href: "/solutions",
        variant: "secondary",
      },
    },
    sections: [
      {
        id: "problem",
        title: "Enterprise operations shouldn't fragment across 40 tools",
        body: "Work is split across disconnected SaaS tabs, context decays at every boundary, and AI tools multiply risk when ungoverned. Spine Workspace creates the governed continuity layer across your entire operational lifecycle.",
      },
      {
        id: "how-it-works",
        title: "How Spine Workspace works",
        features: [
          {
            title: "1. Connect",
            description:
              "Link your approved systems once without migration or rip-and-replace. All credentials remain server-side.",
          },
          {
            title: "2. Assemble",
            description:
              "The Adaptive Spine builds canonical operational truth, connecting relationships, timeline events, and evidence.",
          },
          {
            title: "3. Project",
            description:
              "Your workspace compiles around your role, your active entity, and your current intent, updating dynamically as work evolves.",
          },
          {
            title: "4. Reason & Propose",
            description:
              "Twin analyzes the compiled context, synthesizes cross-system evidence, drafts briefs, and proposes next actions.",
          },
          {
            title: "5. Governed Execution",
            description:
              "Every action moves through explicit risk classification, policy gates, and human approvals before external execution.",
          },
          {
            title: "6. Reconcile & Continue",
            description:
              "Outcomes are verified against provider reality, preserving durable organizational memory and continuous context.",
          },
        ],
      },
      {
        id: "why-different",
        title: "Why it feels self-organizing",
        bullets: [
          "The workspace adapts around role, department, domain, work, policy, and capabilities",
          "Twin works from bounded operational context instead of generic prompt memory",
          "Consequential actions stay evidence-backed, permission-aware, and auditable",
          "Operational truth remains honest about freshness, coverage, and uncertainty",
        ],
      },
      {
        id: "domains",
        title: "Solutions for every operational domain",
        body: "Spine Workspace supports revenue, customer, technical, operational, and leadership workflows through domain-specific projections rendered in one shared product.",
        ctas: [
          { label: "View all solutions", href: "/solutions" },
          { label: "See pricing", href: "/pricing", variant: "secondary" },
        ],
      },
    ],
  },

  {
    slug: "platform",
    path: "/platform",
    seo: {
      title: "Operational Continuity Platform | IntegrateWise",
      description:
        "Explore the IntegrateWise platform: Adaptive Spine, Capability Fabric, Governed Execution, and the 12-Step Continuity Loop.",
    },
    hero: {
      eyebrow: "The Operational Continuity Platform",
      title: "Enterprise operations shouldn't fragment across 40 tools.",
      subtitle:
        "IntegrateWise is the Operational Continuity Platform—one governed spine connecting context, execution, and evidence across your entire operational lifecycle.",
      primaryCta: { label: "Explore Spine Workspace", href: "https://spineworkspace.com" },
      secondaryCta: { label: "Explore solutions", href: "/solutions", variant: "secondary" },
    },
    sections: [
      {
        id: "pillars",
        title: "Platform pillars",
        features: [
          {
            title: "Adaptive Spine",
            description:
              "The governed continuity substrate connecting operational truth, knowledge, evidence, memory, and entity relationships.",
          },
          {
            title: "Capability Fabric",
            description:
              "Normalizes what actions are possible across systems and routes them through governed execution paths.",
          },
          {
            title: "Context Compiler",
            description:
              "Compiles unified active context bundles shared simultaneously by Views, Canvas, Twin, and Capabilities.",
          },
          {
            title: "Governance Policy Engine",
            description:
              "Evaluates risk classification, authority, and human approval gates before executing any consequential mutation.",
          },
          {
            title: "The 12-Step Continuity Loop",
            description:
              "Observe → Normalize → Resolve → Persist → Compile Context → Project → Reason → Propose → Govern → Execute → Reconcile → Continue.",
          },
        ],
      },
      {
        id: "trust",
        title: "Trust is architectural",
        body: "IntegrateWise is engineered for environments where it is not enough for AI to be helpful. It must also be bounded, explainable, permission-aware, and operationally trustworthy.",
      },
    ],
  },

  {
    slug: "pricing",
    path: "/pricing",
    seo: PRICING_PAGE_CONTENT.seo,
    hero: PRICING_PAGE_CONTENT.hero,
    sections: [
      {
        id: "model",
        title: "One pricing system, many operational solutions",
        bullets: [...PRICING_PAGE_CONTENT.comparisonNotes],
      },
      {
        id: "plans",
        title: "Choose the right rollout path",
        body: "Start with one domain, expand into cross-functional visibility, and scale to governed multi-system execution as your operational maturity grows.",
      },
    ],
  },

  {
    slug: "login",
    path: "/login",
    seo: {
      title: "Login | Spine Workspace",
      description: "Log in to your Spine Workspace workspace.",
    },
    hero: {
      eyebrow: "Login",
      title: "Welcome back",
      subtitle: "Sign in to continue working from your governed operational workspace.",
      primaryCta: { label: "Sign in", href: "/login" },
      secondaryCta: { label: "Create an account", href: "/signup", variant: "secondary" },
    },
  },

  {
    slug: "signup",
    path: "/signup",
    seo: {
      title: "Sign up | Spine Workspace",
      description: "Start your Spine Workspace workspace.",
    },
    hero: {
      eyebrow: "Sign up",
      title: "Start your Spine Workspace workspace",
      subtitle:
        "Connect your ecosystem once, organize work by domain, and bring governed human–AI collaboration into daily operations.",
      primaryCta: { label: "Create account", href: "/signup" },
      secondaryCta: { label: "Book a demo", href: "/book-demo", variant: "secondary" },
    },
    sections: [
      {
        id: "signup-benefits",
        title: "What you get",
        bullets: [
          "One connected operational workspace",
          "Domain-specific views across business functions",
          "Contextual AI assistance grounded in live work context",
          "Governed action paths with approvals and reconciliation",
        ],
      },
    ],
  },

  {
    slug: "solutions",
    path: "/solutions",
    seo: {
      title: "Solutions | Spine Workspace",
      description:
        "Explore Spine Workspace solutions across revenue, service, operations, product, finance, knowledge, and more.",
    },
    hero: {
      eyebrow: "Solutions",
      title: "Solutions for every operational domain",
      subtitle:
        "From founder visibility and revenue workflows to product execution, support, and organizational memory, Spine Workspace brings governed human–AI work into the functions that run the business.",
      primaryCta: { label: "See pricing", href: "/pricing" },
      secondaryCta: { label: "Book a demo", href: "/book-demo", variant: "secondary" },
    },
  },

  {
    slug: "about",
    path: "/about",
    seo: {
      title: "About | Spine Workspace",
      description:
        "Learn about Spine Workspace and the mission to create a self-organizing workspace for governed human–AI collaboration.",
    },
    hero: {
      eyebrow: "About",
      title: "Built for the future of governed human–AI work",
      subtitle:
        "Spine Workspace exists to help organizations connect context, preserve continuity, and use AI where trust and control still matter.",
      primaryCta: { label: "Explore platform", href: "/platform" },
      secondaryCta: { label: "Contact us", href: "/contact", variant: "secondary" },
    },
  },

  {
    slug: "contact",
    path: "/contact",
    seo: {
      title: "Contact | Spine Workspace",
      description: "Contact the Spine Workspace team.",
    },
    hero: {
      eyebrow: "Contact",
      title: "Talk to the Spine Workspace team",
      subtitle:
        "Whether you are evaluating a rollout, exploring a domain solution, or planning a governed AI operating model, we would love to help.",
      primaryCta: { label: "Book a demo", href: "/book-demo" },
      secondaryCta: { label: "Explore solutions", href: "/solutions", variant: "secondary" },
    },
  },

  {
    slug: "book-demo",
    path: "/book-demo",
    seo: {
      title: "Book a Demo | Spine Workspace",
      description: "Book a demo to see Spine Workspace in action.",
    },
    hero: {
      eyebrow: "Demo",
      title: "See Spine Workspace in action",
      subtitle:
        "Book a walkthrough tailored to your operational domain, governance needs, and rollout goals.",
      primaryCta: { label: "Request demo", href: "/book-demo" },
      secondaryCta: { label: "See pricing", href: "/pricing", variant: "secondary" },
    },
  },

  {
    slug: "security",
    path: "/security",
    seo: {
      title: "Security | Spine Workspace",
      description:
        "Learn how Spine Workspace approaches security, governance, and trust boundaries.",
    },
    hero: {
      eyebrow: "Security",
      title: "Governance, trust, and controlled execution are built in",
      subtitle:
        "Spine Workspace is designed to keep credentials bounded, context governed, and consequential actions auditable and reconciled.",
      primaryCta: { label: "Contact us", href: "/contact" },
      secondaryCta: { label: "Explore platform", href: "/platform", variant: "secondary" },
    },
  },

  {
    slug: "integrations",
    path: "/integrations",
    seo: {
      title: "Integrations | Spine Workspace",
      description:
        "Explore how Spine Workspace connects operational systems and capabilities into one governed workspace.",
    },
    hero: {
      eyebrow: "Integrations",
      title: "Bring your ecosystem into one governed workspace",
      subtitle:
        "Spine Workspace is built to connect across business systems, preserve canonical context, and route capabilities through trusted operational paths.",
      primaryCta: { label: "Book a demo", href: "/book-demo" },
      secondaryCta: { label: "Contact sales", href: "/contact", variant: "secondary" },
    },
  },

  {
    slug: "docs",
    path: "/docs",
    seo: {
      title: "Docs | Spine Workspace",
      description: "Developer and product documentation for Spine Workspace.",
    },
    hero: {
      eyebrow: "Docs",
      title: "Documentation for teams building with Spine Workspace",
      subtitle:
        "Explore platform concepts, integration models, operational workflows, and developer-facing guidance.",
      primaryCta: { label: "Contact us", href: "/contact" },
      secondaryCta: { label: "Explore platform", href: "/platform", variant: "secondary" },
    },
  },
];

export function getStaticPageByPath(path: string) {
  return STATIC_PAGES.find((page) => page.path === path);
}
