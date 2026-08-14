import type { StaticPageContent } from "./types";
import { PRICING_PAGE_CONTENT } from "./pricing";

export const STATIC_PAGES: StaticPageContent[] = [
  {
    slug: "home",
    path: "/",
    seo: {
      title: "Spine Workspace | The Self-Organizing Workspace for Human–AI Work",
      description:
        "Spine Workspace is the self-organizing workspace where humans and AI work from the same governed operational context.",
      keywords: [
        "Spine Workspace",
        "governed AI",
        "operational workspace",
        "human AI collaboration",
        "continuity platform",
      ],
    },
    hero: {
      eyebrow: "Spine Workspace",
      title: "The self-organizing workspace for human–AI collaborative work",
      subtitle:
        "Connect your ecosystem once, organize work around live operational context, and move from recommendation to governed action without losing control.",
      primaryCta: {
        label: "Explore solutions",
        href: "/solutions",
      },
      secondaryCta: {
        label: "Book a demo",
        href: "/book-demo",
        variant: "secondary",
      },
    },
    sections: [
      {
        id: "problem",
        title: "Most organizations are still making people the integration layer",
        body: "Work is split across systems, context decays between handoffs, and AI can help with language without truly participating in governed operational work. Spine Workspace creates the continuity layer between your systems and your AI.",
      },
      {
        id: "how-it-works",
        title: "How Spine Workspace works",
        features: [
          {
            title: "One Access",
            description:
              "Connect the tenant ecosystem once and establish the foundation for governed visibility and action.",
          },
          {
            title: "Adaptive Spine",
            description:
              "Normalize operational entities, relationships, evidence, freshness, and provenance into a canonical context layer.",
          },
          {
            title: "Capability Fabric",
            description:
              "Expose the right capabilities through governed routes instead of scattering logic across disconnected tools.",
          },
          {
            title: "Continuity Platform",
            description:
              "Preserve relevant context across time, people, systems, and AI interactions.",
          },
          {
            title: "Governed execution",
            description:
              "Move from proposal to approval to action to reconciliation with clear auditability and operational trust.",
          },
        ],
      },
      {
        id: "why-different",
        title: "Why it feels self-organizing",
        bullets: [
          "The workspace adapts around role, department, domain, work, policy, and capabilities",
          "AI works from bounded operational context instead of generic prompt memory",
          "Consequential actions stay evidence-backed, permission-aware, and auditable",
          "Operational truth remains honest about freshness, coverage, and uncertainty",
        ],
      },
      {
        id: "domains",
        title: "Solutions for every operational domain",
        body: "Spine Workspace supports revenue, customer, product, operational, knowledge, and leadership workflows through domain-specific projections rendered in one shared product.",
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
      title: "Platform | Spine Workspace",
      description:
        "Explore the Spine Workspace platform: One Access, Adaptive Spine, Capability Fabric, Continuity Platform, and governed execution.",
    },
    hero: {
      eyebrow: "Platform",
      title: "A governed operational platform for real human–AI work",
      subtitle:
        "Spine Workspace combines continuity, canonical context, capability routing, and approved execution into one operational system.",
      primaryCta: { label: "Book a demo", href: "/book-demo" },
      secondaryCta: { label: "Explore solutions", href: "/solutions", variant: "secondary" },
    },
    sections: [
      {
        id: "pillars",
        title: "Platform pillars",
        features: [
          {
            title: "One Access",
            description:
              "Connect the tenant ecosystem once and establish authoritative operational context.",
          },
          {
            title: "Adaptive Spine",
            description:
              "Model canonical entities, evidence, relationships, freshness, and provenance.",
          },
          {
            title: "Capability Fabric",
            description:
              "Normalize what actions are possible and route them through governed execution paths.",
          },
          {
            title: "Continuity Platform",
            description:
              "Preserve and transfer relevant context across systems, time, people, and AI agents.",
          },
          {
            title: "Spine Workspace Loop",
            description:
              "Observe → Orient → Decide → Govern → Act → Reconcile → Learn → Reorganize.",
          },
        ],
      },
      {
        id: "trust",
        title: "Why governance matters",
        body: "Spine Workspace is designed for environments where it is not enough for AI to be useful. It must also be bounded, explainable, permission-aware, and operationally trustworthy.",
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
