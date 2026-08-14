import type { SolutionPageContent } from "./types";

export const SOLUTIONS: SolutionPageContent[] = [
  {
    slug: "founderops",
    path: "/solutions/founderops",
    domainLabel: "Founder Ops",
    shortDescription: "Executive Portfolio, Strategy & Org Health",
    seo: {
      title: "Founder Ops | Spine Workspace",
      description:
        "Executive portfolio, strategy alignment, and org health in one governed operational workspace.",
    },
    hero: {
      eyebrow: "Solutions / Founder Ops",
      title: "See the operating reality of the business in one place",
      subtitle:
        "Unify strategic initiatives, executive priorities, organizational health, and cross-functional risk signals into one governed workspace for founders and leadership teams.",
      primaryCta: { label: "Book a demo", href: "/book-demo" },
      secondaryCta: { label: "See pricing", href: "/pricing", variant: "secondary" },
    },
    audience: ["Founders", "CEOs", "Chiefs of Staff", "Executive teams"],
    challenges: [
      "Fragmented visibility across strategy, execution, and org health",
      "Too much executive time spent reconstructing context from meetings and tools",
      "Difficulty distinguishing urgent noise from material risk",
      "Inconsistent visibility into initiative progress and ownership",
    ],
    features: [
      {
        title: "Executive portfolio visibility",
        description:
          "Track company priorities, initiatives, owners, risks, and dependencies from one operational view.",
      },
      {
        title: "Strategic context assembly",
        description:
          "Bring together updates, decisions, blockers, and signals across functions without manual brief-building.",
      },
      {
        title: "Org health monitoring",
        description:
          "Surface operational friction, execution drift, and unresolved cross-functional issues before they compound.",
      },
      {
        title: "Decision-ready AI assistance",
        description:
          "Prepare summaries, recommendations, and follow-ups from grounded organizational context.",
      },
      {
        title: "Governed action flow",
        description:
          "Turn leadership decisions into approved, traceable operational follow-through.",
      },
    ],
    workflows: [
      "Weekly executive review",
      "Strategic initiative monitoring",
      "Cross-functional blocker review",
      "Leadership handoff and continuity tracking",
    ],
    outcomes: [
      {
        title: "Faster strategic clarity",
        description: "Leaders spend less time gathering status and more time making decisions.",
      },
      {
        title: "Better organizational alignment",
        description: "Teams work from shared priorities and evidence-backed follow-through.",
      },
      {
        title: "Higher accountability",
        description: "Decisions, owners, and resulting actions remain visible and auditable.",
      },
    ],
    pricing: {
      eyebrow: "Recommended plan",
      title: "Best for executive and cross-functional leadership teams",
      description:
        "Founder Ops is typically adopted as a cross-functional leadership surface with governance, continuity, and multi-team visibility.",
      recommendedPlanId: "enterprise",
      startingPriceLabel: "Custom pricing",
      includes: [
        "Executive workspace views",
        "Cross-functional context assembly",
        "Decision and continuity support",
        "Governed approvals and action routing",
      ],
      enterpriseNote:
        "Most Founder Ops deployments start with Enterprise because they span multiple systems, roles, and governance requirements.",
      cta: { label: "Talk to sales", href: "/contact" },
    },
    faqs: [
      {
        question: "Is Founder Ops just a dashboard?",
        answer:
          "No. It is an operational workspace that combines visibility, context, AI-assisted reasoning, and governed follow-through.",
      },
      {
        question: "Can this work across departments?",
        answer:
          "Yes. Founder Ops is designed to unify cross-functional context without splitting work into separate products.",
      },
    ],
  },

  {
    slug: "sales",
    path: "/solutions/sales",
    domainLabel: "Sales",
    shortDescription: "Revenue Pipeline, Deal Velocity",
    seo: {
      title: "Sales | Spine Workspace",
      description:
        "Accelerate revenue pipeline and deal velocity with governed human–AI collaboration grounded in live operational context.",
    },
    hero: {
      eyebrow: "Solutions / Sales",
      title: "Move deals forward with live pipeline context",
      subtitle:
        "Give sales teams one workspace for pipeline visibility, account context, risk signals, next-step recommendations, and governed execution.",
      primaryCta: { label: "Start free", href: "/signup" },
      secondaryCta: { label: "Book a demo", href: "/book-demo", variant: "secondary" },
    },
    audience: ["Sales leaders", "AEs", "SDRs", "Revenue teams"],
    challenges: [
      "Pipeline updates are fragmented across CRM, email, meetings, and spreadsheets",
      "Reps lose momentum when next steps are unclear",
      "Managers struggle to separate true opportunity risk from stale data",
      "Forecasts depend on incomplete or manually assembled context",
    ],
    features: [
      {
        title: "Pipeline visibility",
        description:
          "See open opportunities, stage movement, risk, momentum, and bottlenecks from one revenue workspace.",
      },
      {
        title: "Account and opportunity context",
        description:
          "Assemble related contacts, activities, notes, commitments, and signals around the active deal.",
      },
      {
        title: "Deal velocity support",
        description:
          "Highlight stalled deals, missing steps, weak engagement, and follow-up opportunities.",
      },
      {
        title: "Twin-guided selling",
        description:
          "Prepare meeting briefs, next-step recommendations, and draft follow-ups from governed context.",
      },
      {
        title: "Governed revenue actions",
        description: "Route important updates and approvals through auditable operational flows.",
      },
    ],
    workflows: [
      "Pipeline review",
      "Deal inspection",
      "Forecast preparation",
      "Post-meeting follow-up drafting",
      "Account expansion planning",
    ],
    outcomes: [
      {
        title: "Faster deal progression",
        description: "Reps spend less time searching for context and more time advancing the deal.",
      },
      {
        title: "Stronger forecast confidence",
        description: "Managers work from more complete, fresher pipeline context.",
      },
      {
        title: "Better sales execution",
        description: "AI helps prepare action while approvals and write-backs stay governed.",
      },
    ],
    pricing: {
      eyebrow: "Recommended plan",
      title: "Best for revenue teams and sales managers",
      description:
        "Sales teams usually start with Growth for team workflows, pipeline visibility, and contextual AI support.",
      recommendedPlanId: "growth",
      startingPriceLabel: "$149/user/month",
      includes: [
        "Sales workbench",
        "Opportunity context views",
        "Contextual AI assistance",
        "Governed sales workflows",
      ],
      enterpriseNote:
        "Enterprise adds deeper governance, cross-functional visibility, and custom capability routing.",
      cta: { label: "Start with Sales", href: "/signup" },
    },
    faqs: [
      {
        question: "Does Spine Workspace replace our CRM?",
        answer:
          "No. It works across your existing systems and provides a governed operational layer for context and action.",
      },
      {
        question: "Can sales managers use it for forecasting?",
        answer:
          "Yes. Sales includes forecast-supporting pipeline views, risk signals, and execution visibility.",
      },
    ],
  },

  {
    slug: "account-success",
    path: "/solutions/account-success",
    domainLabel: "Account Success",
    shortDescription: "Whitespace Mapping & Tier Utilization",
    seo: {
      title: "Account Success | Spine Workspace",
      description:
        "Grow and retain accounts with whitespace mapping, tier utilization insight, and governed AI-assisted account operations.",
    },
    hero: {
      eyebrow: "Solutions / Account Success",
      title: "Turn account context into expansion and retention action",
      subtitle:
        "Unify account signals, product utilization, whitespace opportunities, and customer operating context for more effective account success workflows.",
      primaryCta: { label: "Book a demo", href: "/book-demo" },
      secondaryCta: { label: "See pricing", href: "/pricing", variant: "secondary" },
    },
    audience: ["Account managers", "Customer success leaders", "Expansion teams"],
    challenges: [
      "Account insight is spread across CRM, support, product, and communication tools",
      "Whitespace opportunities are hard to identify consistently",
      "Tier utilization is visible in fragments but not in one governed view",
      "Success teams spend too much time preparing for customer conversations",
    ],
    features: [
      {
        title: "Whitespace mapping",
        description:
          "Identify adoption gaps, missing product lines, and expansion opportunities by account and segment.",
      },
      {
        title: "Tier utilization views",
        description:
          "Track account utilization against commercial tier, entitlements, and engagement patterns.",
      },
      {
        title: "Account health context",
        description:
          "Combine renewal timing, support load, product usage, and open commitments around the customer.",
      },
      {
        title: "Success planning support",
        description:
          "Prepare QBRs, expansion plans, and follow-up recommendations from live account context.",
      },
      {
        title: "Governed account actions",
        description:
          "Keep approvals, escalations, and sensitive write-backs traceable and controlled.",
      },
    ],
    workflows: [
      "QBR preparation",
      "Expansion planning",
      "Renewal risk review",
      "Tier utilization monitoring",
    ],
    outcomes: [
      {
        title: "Higher account visibility",
        description:
          "Teams understand where value is realized and where opportunity is being missed.",
      },
      {
        title: "Better expansion readiness",
        description: "Whitespace and usage context become part of daily account work.",
      },
      {
        title: "Stronger customer continuity",
        description: "Key account knowledge remains durable, shareable, and operationally useful.",
      },
    ],
    pricing: {
      title: "Best for growth-oriented account teams",
      description:
        "Account Success is commonly deployed on Growth and expanded into Enterprise for cross-functional customer visibility.",
      recommendedPlanId: "growth",
      startingPriceLabel: "$149/user/month",
      includes: [
        "Account workspace views",
        "Whitespace and utilization context",
        "QBR and renewal preparation support",
        "Governed AI-assisted workflows",
      ],
      enterpriseNote:
        "Enterprise is recommended when account context spans commercial, technical, and service operations.",
      cta: { label: "Talk to sales", href: "/contact" },
    },
    faqs: [
      {
        question: "Can this connect commercial and customer data?",
        answer:
          "Yes. Spine Workspace is designed to unify context across systems while keeping truth and execution governed.",
      },
      {
        question: "Is whitespace mapping manual?",
        answer:
          "No. The workspace can surface whitespace signals from the connected operational context.",
      },
    ],
  },

  {
    slug: "technical-account-success",
    path: "/solutions/technical-account-success",
    domainLabel: "Technical Account Success",
    shortDescription: "API Quotas, Webhook Latency",
    seo: {
      title: "Technical Account Success | Spine Workspace",
      description:
        "Monitor API quotas, webhook latency, and technical account health in one governed workspace.",
    },
    hero: {
      eyebrow: "Solutions / Technical Account Success",
      title: "Give technical success teams a live view of technical account health",
      subtitle:
        "Monitor integrations, quotas, webhook behavior, technical adoption, and customer-facing operational risk from one contextual workspace.",
      primaryCta: { label: "Book a demo", href: "/book-demo" },
      secondaryCta: { label: "Contact sales", href: "/contact", variant: "secondary" },
    },
    audience: ["Technical account managers", "Solutions teams", "Post-sales engineering"],
    challenges: [
      "Technical account issues are scattered across infrastructure, support, and customer records",
      "Teams lack one view of quota pressure, webhook behavior, and adoption health",
      "Technical risk is difficult to communicate clearly to customer-facing stakeholders",
      "Operational context goes stale between escalations and reviews",
    ],
    features: [
      {
        title: "API quota visibility",
        description: "Track quota usage, thresholds, and account-level technical risk signals.",
      },
      {
        title: "Webhook latency monitoring",
        description: "See latency, failures, and integration degradation in customer context.",
      },
      {
        title: "Technical adoption context",
        description:
          "Bring together implementation progress, usage patterns, and operational health.",
      },
      {
        title: "Escalation preparation",
        description:
          "Prepare evidence-backed internal and external communication for technical account issues.",
      },
      {
        title: "Governed technical follow-through",
        description:
          "Maintain approvals and traceability around important customer-impacting actions.",
      },
    ],
    workflows: [
      "Technical account review",
      "Integration health monitoring",
      "Quota risk escalation",
      "Customer-facing technical prep",
    ],
    outcomes: [
      {
        title: "Better technical visibility",
        description: "Teams see issues before they become high-friction escalations.",
      },
      {
        title: "Clearer customer communication",
        description: "Technical account teams work from evidence instead of fragmented anecdotes.",
      },
      {
        title: "More coordinated follow-through",
        description: "Operational and customer-facing teams stay aligned on technical actions.",
      },
    ],
    pricing: {
      title: "Best for technical post-sales teams",
      description:
        "Technical Account Success is typically implemented in Enterprise environments with richer integration depth.",
      recommendedPlanId: "enterprise",
      startingPriceLabel: "Custom pricing",
      includes: [
        "Technical account views",
        "Operational telemetry context",
        "Escalation support",
        "Advanced governance and routing",
      ],
      enterpriseNote:
        "Recommended for organizations where customer technical health depends on multiple operational systems.",
      cta: { label: "Talk to sales", href: "/contact" },
    },
    faqs: [
      {
        question: "Is this just infrastructure monitoring?",
        answer:
          "No. It combines technical telemetry with account, customer, and operational context.",
      },
      {
        question: "Can TAMs use it with CSM teams?",
        answer:
          "Yes. It is designed for shared account context across technical and commercial roles.",
      },
    ],
  },

  {
    slug: "businessops",
    path: "/solutions/businessops",
    domainLabel: "Business Ops",
    shortDescription: "Delivery, Utilization, SLAs",
    seo: {
      title: "Business Ops | Spine Workspace",
      description:
        "Run delivery, utilization, and SLA-sensitive operations from one governed workspace.",
    },
    hero: {
      eyebrow: "Solutions / Business Ops",
      title: "Coordinate delivery, utilization, and operational commitments",
      subtitle:
        "Bring together delivery status, workload visibility, utilization, SLA risk, and operational follow-through into one governed workspace for business operations.",
      primaryCta: { label: "Book a demo", href: "/book-demo" },
      secondaryCta: { label: "See pricing", href: "/pricing", variant: "secondary" },
    },
    audience: ["Business operations leaders", "Delivery managers", "Operations teams"],
    challenges: [
      "Delivery information lives across project tools, support systems, and communication threads",
      "Utilization and capacity decisions depend on slow manual reporting",
      "SLA risk becomes visible too late",
      "Operational follow-through is hard to track across teams",
    ],
    features: [
      {
        title: "Delivery operations view",
        description:
          "See active work, delivery risk, blockers, and owner responsibilities in one place.",
      },
      {
        title: "Utilization insight",
        description: "Monitor team usage, capacity pressure, and work allocation patterns.",
      },
      {
        title: "SLA-aware coordination",
        description:
          "Surface commitments and timing risk before customer or internal deadlines slip.",
      },
      {
        title: "Cross-functional context",
        description:
          "Connect delivery operations to customer, commercial, and support context where needed.",
      },
      {
        title: "Governed operational action",
        description: "Keep execution and follow-up visible, approved, and auditable.",
      },
    ],
    workflows: [
      "Delivery review",
      "Capacity planning",
      "SLA risk escalation",
      "Cross-team operational handoff",
    ],
    outcomes: [
      {
        title: "Better delivery predictability",
        description: "Teams work from fresher operational context and shared execution visibility.",
      },
      {
        title: "Stronger utilization decisions",
        description: "Leaders see pressure and trade-offs sooner.",
      },
      {
        title: "Improved operational accountability",
        description: "Commitments and resulting actions remain visible across the workflow.",
      },
    ],
    pricing: {
      title: "Best for operational teams coordinating real work",
      description:
        "Business Ops usually starts on Growth and scales to Enterprise when cross-functional governance becomes critical.",
      recommendedPlanId: "growth",
      startingPriceLabel: "$149/user/month",
      includes: [
        "Delivery and utilization views",
        "Operational workflow support",
        "Contextual AI assistance",
        "Governed execution paths",
      ],
      enterpriseNote:
        "Enterprise is best for teams spanning customer, finance, support, and platform operations.",
      cta: { label: "Start with Business Ops", href: "/signup" },
    },
    faqs: [
      {
        question: "Can Business Ops span multiple departments?",
        answer:
          "Yes. It is designed to support operational coordination across functions without duplicating systems.",
      },
      {
        question: "Does it support SLA-sensitive workflows?",
        answer: "Yes. SLA visibility and operational risk are first-class use cases.",
      },
    ],
  },

  {
    slug: "finance",
    path: "/solutions/finance",
    domainLabel: "Finance",
    shortDescription: "ARR Waterfall, ASC 606",
    seo: {
      title: "Finance | Spine Workspace",
      description:
        "Bring ARR waterfall, revenue recognition context, and governed finance operations into one workspace.",
    },
    hero: {
      eyebrow: "Solutions / Finance",
      title: "Unify finance operating context without replacing your finance systems",
      subtitle:
        "Connect revenue movements, contract changes, renewal dynamics, and accounting-sensitive operational signals in one governed finance workspace.",
      primaryCta: { label: "Talk to sales", href: "/contact" },
      secondaryCta: { label: "Book a demo", href: "/book-demo", variant: "secondary" },
    },
    audience: ["Finance leaders", "Revenue finance", "Controllers", "FP&A partners"],
    challenges: [
      "ARR movement, contracts, and customer changes are hard to connect operationally",
      "Revenue-impacting context is fragmented across billing, CRM, support, and product systems",
      "Finance teams need stronger evidence and traceability around operational changes",
      "Manual reconciliation slows decision-making and reporting",
    ],
    features: [
      {
        title: "ARR waterfall context",
        description:
          "Track expansion, contraction, churn, and renewal movement alongside the operating events that explain them.",
      },
      {
        title: "Revenue recognition support",
        description:
          "Surface operational facts relevant to accounting treatment and downstream review.",
      },
      {
        title: "Cross-system finance visibility",
        description:
          "Connect contracts, billing events, customer behavior, and account changes into one contextual surface.",
      },
      {
        title: "Evidence-backed workflows",
        description:
          "Prepare finance reviews and action recommendations from linked operational evidence.",
      },
      {
        title: "Governed approvals and auditability",
        description:
          "Support finance-sensitive actions with clear policy, evidence, and execution traceability.",
      },
    ],
    workflows: [
      "Revenue movement review",
      "Renewal and expansion analysis",
      "Finance-operational reconciliation prep",
      "Audit support and evidence review",
    ],
    outcomes: [
      {
        title: "Better finance visibility",
        description:
          "Finance teams understand not just what changed, but why it changed operationally.",
      },
      {
        title: "Stronger auditability",
        description: "Evidence and follow-through remain connected to the operational context.",
      },
      {
        title: "Faster operational-finance alignment",
        description: "Commercial and finance teams work from a more shared picture of reality.",
      },
    ],
    pricing: {
      title: "Best for finance-sensitive, cross-system operating environments",
      description:
        "Finance is usually implemented with Enterprise because of governance, audit, and system complexity requirements.",
      recommendedPlanId: "enterprise",
      startingPriceLabel: "Custom pricing",
      includes: [
        "Finance operational views",
        "Revenue movement context",
        "Evidence-linked workflows",
        "Advanced governance and approvals",
      ],
      enterpriseNote:
        "Enterprise is recommended for revenue recognition, reconciliation-heavy, and audit-sensitive environments.",
      cta: { label: "Talk to sales", href: "/contact" },
    },
    faqs: [
      {
        question: "Does this replace accounting software?",
        answer:
          "No. Spine Workspace connects operational and finance context without replacing systems of record.",
      },
      {
        question: "Is it useful for audit preparation?",
        answer:
          "Yes. Finance workflows benefit from linked provenance, evidence, and governed action history.",
      },
    ],
  },

  {
    slug: "revops",
    path: "/solutions/revops",
    domainLabel: "RevOps",
    shortDescription: "Pipeline, Forecast, Quota",
    seo: {
      title: "RevOps | Spine Workspace",
      description:
        "Align pipeline, forecast, and quota operations with one governed revenue workspace.",
    },
    hero: {
      eyebrow: "Solutions / RevOps",
      title: "Run revenue operations from one contextual control layer",
      subtitle:
        "Unify pipeline health, forecast confidence, quota management, and cross-functional revenue workflows in one governed workspace.",
      primaryCta: { label: "Start free", href: "/signup" },
      secondaryCta: { label: "Book a demo", href: "/book-demo", variant: "secondary" },
    },
    audience: ["RevOps leaders", "Revenue analysts", "Sales operations", "Revenue leadership"],
    challenges: [
      "Revenue truth is split across CRM, spreadsheets, communications, and planning tools",
      "Forecast reliability suffers when context is stale or fragmented",
      "Quota and performance context are difficult to operationalize in one view",
      "RevOps becomes the manual integration layer for revenue teams",
    ],
    features: [
      {
        title: "Pipeline and forecast context",
        description:
          "Track pipeline movement, confidence, risk, and forecast-supporting evidence together.",
      },
      {
        title: "Quota visibility",
        description: "See quota targets, progress, gaps, and territory-relevant operating context.",
      },
      {
        title: "Revenue operations coordination",
        description:
          "Connect sales, finance, and account signals where revenue decisions require shared context.",
      },
      {
        title: "AI-assisted revenue analysis",
        description:
          "Prepare reports, explanations, and next-step proposals from governed operational context.",
      },
      {
        title: "Governed revenue actions",
        description: "Keep operational write-backs, approvals, and execution flows auditable.",
      },
    ],
    workflows: [
      "Forecast review",
      "Quota management",
      "Pipeline risk analysis",
      "Revenue performance review",
    ],
    outcomes: [
      {
        title: "Higher forecast trust",
        description: "Teams operate from fresher, more connected revenue context.",
      },
      {
        title: "Less spreadsheet dependency",
        description: "Revenue operations stop rebuilding the same views manually.",
      },
      {
        title: "Stronger cross-functional coordination",
        description: "Sales, finance, and leadership work from more aligned operational signals.",
      },
    ],
    pricing: {
      title: "Best for revenue operations teams",
      description:
        "RevOps is typically a Growth deployment and expands into Enterprise for broader governance and system depth.",
      recommendedPlanId: "growth",
      startingPriceLabel: "$149/user/month",
      includes: [
        "RevOps workspace views",
        "Forecast and quota context",
        "AI-assisted revenue workflows",
        "Governed operational actions",
      ],
      enterpriseNote:
        "Enterprise is recommended when RevOps spans sales, finance, account success, and technical operations.",
      cta: { label: "Start with RevOps", href: "/signup" },
    },
    faqs: [
      {
        question: "Can RevOps use this without rebuilding the CRM?",
        answer:
          "Yes. Spine Workspace is designed to project governed operational context over the systems you already use.",
      },
      {
        question: "Can it support quota and forecast workflows together?",
        answer: "Yes. The RevOps workspace brings both into one contextual operating layer.",
      },
    ],
  },

  {
    slug: "marketing",
    path: "/solutions/marketing",
    domainLabel: "Marketing",
    shortDescription: "Multi-Touch Attribution",
    seo: {
      title: "Marketing | Spine Workspace",
      description:
        "Connect campaigns, attribution, and funnel context in one governed marketing workspace.",
    },
    hero: {
      eyebrow: "Solutions / Marketing",
      title: "Connect campaigns, pipeline, and attribution",
      subtitle:
        "Bring multi-touch attribution, campaign performance, funnel movement, and downstream revenue context into one governed marketing workspace.",
      primaryCta: { label: "Start free", href: "/signup" },
      secondaryCta: { label: "See pricing", href: "/pricing", variant: "secondary" },
    },
    audience: ["Marketing leaders", "Demand gen teams", "Performance marketers", "Marketing ops"],
    challenges: [
      "Campaign, channel, and funnel data are fragmented across tools",
      "Attribution debates consume time without resolving operational truth",
      "Marketing teams struggle to connect spend, activity, and revenue impact",
      "AI-generated insights often lack grounded pipeline context",
    ],
    features: [
      {
        title: "Multi-touch attribution context",
        description:
          "Connect campaign touches, funnel activity, and revenue outcomes in a governed operational model.",
      },
      {
        title: "Campaign performance visibility",
        description:
          "See what is performing, what is underperforming, and where context is incomplete.",
      },
      {
        title: "Pipeline-linked marketing insight",
        description:
          "Tie marketing activity to downstream sales and revenue signals without manual stitching.",
      },
      {
        title: "AI-assisted reporting",
        description:
          "Prepare summaries, explanations, and recommendations from live marketing context.",
      },
      {
        title: "Governed workflow support",
        description: "Keep operational changes, approvals, and execution traceable where required.",
      },
    ],
    workflows: [
      "Campaign review",
      "Attribution analysis",
      "Funnel performance review",
      "Executive marketing reporting",
    ],
    outcomes: [
      {
        title: "Clearer marketing contribution",
        description:
          "Teams work from more connected evidence about what is driving pipeline and revenue.",
      },
      {
        title: "Faster reporting cycles",
        description: "Less time rebuilding channel and campaign narratives manually.",
      },
      {
        title: "Stronger operational alignment",
        description: "Marketing, sales, and revops share more of the same context.",
      },
    ],
    pricing: {
      title: "Best for marketing teams that need pipeline-connected visibility",
      description:
        "Marketing typically starts on Growth and expands to Enterprise when attribution, governance, and multi-team coordination deepen.",
      recommendedPlanId: "growth",
      startingPriceLabel: "$149/user/month",
      includes: [
        "Marketing performance views",
        "Attribution context",
        "AI-assisted reporting",
        "Governed workflows",
      ],
      enterpriseNote:
        "Enterprise is recommended for advanced attribution, deeper integrations, and cross-functional governance.",
      cta: { label: "Start with Marketing", href: "/signup" },
    },
    faqs: [
      {
        question: "Is this a replacement for ad platforms or analytics tools?",
        answer:
          "No. It provides a governed workspace that connects those systems into a more usable operational layer.",
      },
      {
        question: "Can it help with attribution ambiguity?",
        answer:
          "Yes. The workspace is built to make context, provenance, and uncertainty more visible instead of hiding them.",
      },
    ],
  },

  {
    slug: "content",
    path: "/solutions/content",
    domainLabel: "Content",
    shortDescription: "Content Creation, Publishing",
    seo: {
      title: "Content | Spine Workspace",
      description:
        "Plan, create, review, and publish content in one organized workspace with governed AI assistance.",
    },
    hero: {
      eyebrow: "Solutions / Content",
      title: "Organize the full content workflow in one workspace",
      subtitle:
        "Coordinate planning, drafting, review, approvals, assets, and publishing readiness with context-aware human–AI collaboration.",
      primaryCta: { label: "Start free", href: "/signup" },
      secondaryCta: { label: "Book a demo", href: "/book-demo", variant: "secondary" },
    },
    audience: ["Content teams", "Editorial leads", "Brand and publishing teams"],
    challenges: [
      "Content workflows are spread across docs, chat, calendars, and publishing tools",
      "Review and approval cycles create friction and context loss",
      "AI helps draft, but not from the full governed content context",
      "Teams struggle to maintain publishing continuity across contributors",
    ],
    features: [
      {
        title: "Content planning views",
        description:
          "Track ideas, briefs, status, owners, and deadlines in one workflow-aware workspace.",
      },
      {
        title: "AI-assisted drafting and revision",
        description: "Use contextual AI support for preparation, revision, and content handoffs.",
      },
      {
        title: "Publishing readiness",
        description:
          "Bring together dependencies, assets, approvals, and launch context before publication.",
      },
      {
        title: "Editorial continuity",
        description:
          "Preserve the decision trail and context around content work across contributors.",
      },
      {
        title: "Governed approvals",
        description:
          "Route review and publish-sensitive workflows through clear authority paths where needed.",
      },
    ],
    workflows: [
      "Editorial planning",
      "Draft review",
      "Publishing prep",
      "Content calendar management",
    ],
    outcomes: [
      {
        title: "Faster content throughput",
        description: "Teams spend less time chasing status and reconstructing editorial context.",
      },
      {
        title: "Better review quality",
        description: "Writers and reviewers work from shared briefs, evidence, and decisions.",
      },
      {
        title: "More reliable publishing operations",
        description: "Approval and readiness workflows become visible and repeatable.",
      },
    ],
    pricing: {
      title: "Best for editorial and content teams",
      description:
        "Content teams often begin on Starter or Growth depending on collaboration and workflow complexity.",
      recommendedPlanId: "starter",
      startingPriceLabel: "$49/user/month",
      includes: [
        "Content workflow views",
        "AI-assisted drafting support",
        "Review and approval visibility",
        "Publishing continuity",
      ],
      enterpriseNote:
        "Growth and Enterprise are recommended when content operations span marketing, brand, legal, and product teams.",
      cta: { label: "Start with Content", href: "/signup" },
    },
    faqs: [
      {
        question: "Can this support content approvals?",
        answer:
          "Yes. The workspace supports approval-aware workflows without forcing content teams into disconnected tools.",
      },
      {
        question: "Does AI replace the content team?",
        answer:
          "No. AI helps prepare and organize work, while human judgment and governance remain central.",
      },
    ],
  },

  {
    slug: "service",
    path: "/solutions/service",
    domainLabel: "Service",
    shortDescription: "Customer Service & Support",
    seo: {
      title: "Service | Spine Workspace",
      description:
        "Coordinate customer service and support with one contextual workspace for faster, governed response.",
    },
    hero: {
      eyebrow: "Solutions / Service",
      title: "Give service teams the full context behind every customer issue",
      subtitle:
        "Connect customer records, case history, product signals, communications, and internal follow-through in one service workspace.",
      primaryCta: { label: "Book a demo", href: "/book-demo" },
      secondaryCta: { label: "See pricing", href: "/pricing", variant: "secondary" },
    },
    audience: ["Service leaders", "Customer service teams", "Operations support teams"],
    challenges: [
      "Customer issues span multiple systems and teams",
      "Service agents lose time reconstructing customer history",
      "Escalations lack enough context to move quickly",
      "Operational follow-through is hard to track after the first response",
    ],
    features: [
      {
        title: "Customer issue context",
        description:
          "Bring together service history, communications, product signals, and account context around the case.",
      },
      {
        title: "Queue and priority visibility",
        description:
          "See workload, urgency, and escalation pressure with more operational context.",
      },
      {
        title: "AI-assisted service preparation",
        description:
          "Prepare summaries, handoffs, and recommended next steps from grounded case context.",
      },
      {
        title: "Escalation support",
        description: "Coordinate across teams without losing evidence or continuity.",
      },
      {
        title: "Governed customer-impacting actions",
        description: "Keep important follow-through controlled, auditable, and reconciled.",
      },
    ],
    workflows: [
      "Case handling",
      "Escalation management",
      "Customer history review",
      "Follow-up coordination",
    ],
    outcomes: [
      {
        title: "Faster response readiness",
        description: "Agents spend less time searching and more time resolving.",
      },
      {
        title: "Better escalation quality",
        description: "Cross-team handoffs carry the right context and evidence.",
      },
      {
        title: "Improved continuity",
        description: "Customer context stays usable across cases and owners.",
      },
    ],
    pricing: {
      title: "Best for service organizations handling contextual customer work",
      description:
        "Service is typically a Growth deployment and moves to Enterprise for larger support environments.",
      recommendedPlanId: "growth",
      startingPriceLabel: "$149/user/month",
      includes: [
        "Service workspace views",
        "Case context assembly",
        "AI-assisted summaries and handoffs",
        "Governed escalation workflows",
      ],
      enterpriseNote:
        "Enterprise is recommended when service workflows involve multiple systems, teams, and approval-sensitive actions.",
      cta: { label: "Start with Service", href: "/signup" },
    },
    faqs: [
      {
        question: "How is this different from a help desk?",
        answer:
          "It is not a replacement help desk. It is a governed operational layer that helps service teams work across systems with better context.",
      },
      {
        question: "Can it support escalations?",
        answer: "Yes. Escalation support is one of the core service use cases.",
      },
    ],
  },

  {
    slug: "productengineering",
    path: "/solutions/productengineering",
    domainLabel: "Product & Engineering",
    shortDescription: "DORA Metrics, Roadmap, Features",
    seo: {
      title: "Product & Engineering | Spine Workspace",
      description:
        "Connect DORA metrics, roadmap context, features, and delivery signals for product and engineering teams.",
    },
    hero: {
      eyebrow: "Solutions / Product & Engineering",
      title: "Connect roadmap, delivery, and operational reality",
      subtitle:
        "Unify product plans, engineering execution, delivery metrics, and cross-functional signals in one governed workspace for product and engineering teams.",
      primaryCta: { label: "Book a demo", href: "/book-demo" },
      secondaryCta: { label: "See pricing", href: "/pricing", variant: "secondary" },
    },
    audience: ["Product leaders", "Engineering leaders", "PMs", "Engineering managers"],
    challenges: [
      "Roadmap and delivery reality often diverge across systems",
      "DORA metrics exist without enough product or business context",
      "Feature work is hard to connect to operational outcomes",
      "Cross-functional planning and execution create context fragmentation",
    ],
    features: [
      {
        title: "Roadmap and feature context",
        description:
          "Track priorities, dependencies, delivery status, and business context in one workspace.",
      },
      {
        title: "DORA-aware operational visibility",
        description: "See delivery performance with surrounding operational and planning context.",
      },
      {
        title: "Cross-functional product coordination",
        description:
          "Bring product, engineering, support, and customer signals together where work overlaps.",
      },
      {
        title: "AI-assisted planning and review",
        description:
          "Prepare summaries, issue analysis, and decision support from grounded execution context.",
      },
      {
        title: "Governed execution follow-through",
        description: "Make consequential operational actions traceable and evidence-backed.",
      },
    ],
    workflows: [
      "Roadmap review",
      "Release readiness",
      "Incident and delivery analysis",
      "Feature prioritization support",
    ],
    outcomes: [
      {
        title: "Clearer product execution",
        description: "Teams see how roadmap, delivery, and operational reality connect.",
      },
      {
        title: "Better decision support",
        description: "AI can help interpret delivery signals without inventing operational truth.",
      },
      {
        title: "More aligned cross-functional planning",
        description:
          "Teams coordinate around shared work context rather than disconnected status reports.",
      },
    ],
    pricing: {
      title: "Best for product and engineering teams coordinating execution",
      description:
        "Product & Engineering often starts on Growth and expands into Enterprise for larger operating environments.",
      recommendedPlanId: "growth",
      startingPriceLabel: "$149/user/month",
      includes: [
        "Roadmap and delivery views",
        "DORA-linked context",
        "AI-assisted analysis",
        "Governed cross-functional workflows",
      ],
      enterpriseNote:
        "Enterprise is recommended when execution spans product, engineering, support, and customer teams.",
      cta: { label: "Talk to sales", href: "/contact" },
    },
    faqs: [
      {
        question: "Can this replace our project tools?",
        answer:
          "No. It works across the tools you already use and assembles governed operational context over them.",
      },
      {
        question: "Is it only for engineering metrics?",
        answer: "No. It combines metrics with roadmap, feature, and cross-functional work context.",
      },
    ],
  },

  {
    slug: "personal",
    path: "/solutions/personal",
    domainLabel: "Personal Workspace",
    shortDescription: "Tasks, Notes, Calendar",
    seo: {
      title: "Personal Workspace | Spine Workspace",
      description:
        "Bring tasks, notes, and calendar context into one personal workspace connected to team operations.",
    },
    hero: {
      eyebrow: "Solutions / Personal Workspace",
      title: "Organize personal work in the same context as team operations",
      subtitle:
        "Track tasks, notes, and time-sensitive work in one personal workspace that stays connected to broader organizational context.",
      primaryCta: { label: "Start free", href: "/signup" },
      secondaryCta: { label: "See pricing", href: "/pricing", variant: "secondary" },
    },
    audience: ["Individual contributors", "Managers", "Operators", "Knowledge workers"],
    challenges: [
      "Personal tasks and notes drift away from operational systems",
      "Important context is lost between meetings, messages, and personal planning",
      "AI can help with productivity, but not from the right organizational context",
      "Personal work is disconnected from team commitments and active priorities",
    ],
    features: [
      {
        title: "Task and note continuity",
        description:
          "Keep personal work organized alongside the operational context it relates to.",
      },
      {
        title: "Calendar-aware work context",
        description: "Use time-sensitive awareness to prioritize follow-through and preparation.",
      },
      {
        title: "Contextual AI assistance",
        description:
          "Ask for summaries, prep, and next steps from bounded personal and work context.",
      },
      {
        title: "Connected personal-to-team work",
        description: "Move from private planning into governed team action when appropriate.",
      },
      {
        title: "Durable continuity",
        description: "Reduce the need to constantly reconstruct what matters and why.",
      },
    ],
    workflows: [
      "Daily planning",
      "Meeting preparation",
      "Task follow-up",
      "Personal knowledge capture",
    ],
    outcomes: [
      {
        title: "Better personal organization",
        description: "Important work stays connected to its surrounding operational context.",
      },
      {
        title: "Less context loss",
        description: "Notes and tasks remain more durable and actionable over time.",
      },
      {
        title: "More useful AI assistance",
        description: "AI can help from real work context instead of generic prompt history alone.",
      },
    ],
    pricing: {
      title: "Best for individuals and small teams",
      description:
        "Personal Workspace is the easiest place to start when you want contextual productivity connected to larger work.",
      recommendedPlanId: "starter",
      startingPriceLabel: "$49/user/month",
      includes: [
        "Personal tasks and notes",
        "Calendar-connected organization",
        "Contextual AI support",
        "Governed upgrade path into team workflows",
      ],
      enterpriseNote:
        "Growth is ideal when personal workflows need to connect more deeply into shared operational work.",
      cta: { label: "Start your workspace", href: "/signup" },
    },
    faqs: [
      {
        question: "Is this just a personal task manager?",
        answer:
          "No. It is a contextual personal workspace that stays connected to the organization's operational environment.",
      },
      {
        question: "Can personal context stay private?",
        answer:
          "Yes. Personal work can remain bounded while still supporting governed transitions into shared workflows where appropriate.",
      },
    ],
  },

  {
    slug: "humanresources",
    path: "/solutions/humanresources",
    domainLabel: "Human Resources",
    shortDescription: "Employees, Payroll, Benefits",
    seo: {
      title: "Human Resources | Spine Workspace",
      description:
        "Coordinate employee, payroll, and benefits operations from one governed HR workspace.",
    },
    hero: {
      eyebrow: "Solutions / Human Resources",
      title: "Bring employee operations into one governed workspace",
      subtitle:
        "Connect employee records, payroll-sensitive workflows, benefits context, approvals, and operational follow-through without compromising governance.",
      primaryCta: { label: "Talk to sales", href: "/contact" },
      secondaryCta: { label: "Book a demo", href: "/book-demo", variant: "secondary" },
    },
    audience: ["HR leaders", "People ops", "HR operations teams"],
    challenges: [
      "HR workflows involve sensitive records, approvals, and multiple systems",
      "Employee context is difficult to manage consistently across tools",
      "Payroll and benefits operations require stronger operational traceability",
      "AI cannot be useful without bounded context and strict governance",
    ],
    features: [
      {
        title: "Employee operational context",
        description:
          "Bring together relevant people operations records and workflow state in one governed view.",
      },
      {
        title: "Payroll and benefits coordination",
        description:
          "Support sensitive operational follow-through with policy-aware workflow visibility.",
      },
      {
        title: "Approval-aware HR operations",
        description: "Make consequential actions traceable and role-sensitive.",
      },
      {
        title: "AI-assisted preparation",
        description:
          "Prepare summaries and next-step guidance from bounded, permission-aware context.",
      },
      {
        title: "Continuity across people workflows",
        description:
          "Reduce HR handoff loss across onboarding, lifecycle, and administrative processes.",
      },
    ],
    workflows: [
      "Employee lifecycle coordination",
      "Benefits operations",
      "Approval-sensitive HR actions",
      "People ops continuity support",
    ],
    outcomes: [
      {
        title: "Stronger operational control",
        description: "Sensitive people workflows remain governed and visible.",
      },
      {
        title: "Better continuity",
        description: "HR teams maintain context across employee lifecycle events.",
      },
      {
        title: "More usable AI assistance",
        description: "AI can help prepare work without bypassing privacy and authority boundaries.",
      },
    ],
    pricing: {
      title: "Best for governance-sensitive people operations",
      description:
        "Human Resources is generally an Enterprise solution because of sensitivity, permissions, and workflow controls.",
      recommendedPlanId: "enterprise",
      startingPriceLabel: "Custom pricing",
      includes: [
        "HR workspace views",
        "Approval-aware workflows",
        "Sensitive context controls",
        "Audit-friendly operational support",
      ],
      enterpriseNote:
        "Enterprise is recommended for payroll-sensitive, compliance-sensitive, and multi-system people operations.",
      cta: { label: "Talk to sales", href: "/contact" },
    },
    faqs: [
      {
        question: "Can AI see all HR data automatically?",
        answer:
          "No. Spine Workspace is designed around permission-aware, bounded context rather than unrestricted data exposure.",
      },
      {
        question: "Is this useful for benefits and payroll workflows?",
        answer:
          "Yes. It is especially useful where sensitive workflows require better continuity and governance.",
      },
    ],
  },

  {
    slug: "legal",
    path: "/solutions/legal",
    domainLabel: "Legal",
    shortDescription: "Contracts, Compliance",
    seo: {
      title: "Legal | Spine Workspace",
      description:
        "Organize contracts, compliance workflows, and governed legal operations in one contextual workspace.",
    },
    hero: {
      eyebrow: "Solutions / Legal",
      title: "Keep contracts and compliance work grounded in operational context",
      subtitle:
        "Connect contracts, obligations, approvals, and compliance-sensitive workflows in a governed workspace designed for legal and operational trust.",
      primaryCta: { label: "Talk to sales", href: "/contact" },
      secondaryCta: { label: "Book a demo", href: "/book-demo", variant: "secondary" },
    },
    audience: ["Legal teams", "Compliance leaders", "Commercial legal", "Risk teams"],
    challenges: [
      "Contract context is scattered across legal, sales, finance, and operations tools",
      "Obligations are hard to track consistently after signature",
      "Compliance-sensitive workflows need stronger visibility and evidence",
      "AI assistance is risky without clear authority and provenance boundaries",
    ],
    features: [
      {
        title: "Contract lifecycle context",
        description:
          "Track contract status, obligations, changes, and operational dependencies in one workspace.",
      },
      {
        title: "Compliance workflow support",
        description: "Coordinate sensitive review and follow-through with policy-aware visibility.",
      },
      {
        title: "Evidence-linked legal operations",
        description:
          "Keep important recommendations and actions connected to source context and provenance.",
      },
      {
        title: "AI-assisted preparation",
        description:
          "Support review preparation, obligation summaries, and workflow coordination from grounded context.",
      },
      {
        title: "Governed execution",
        description: "Maintain approval discipline and traceability where legal authority matters.",
      },
    ],
    workflows: [
      "Contract review coordination",
      "Obligation tracking",
      "Compliance follow-up",
      "Cross-functional legal handoff",
    ],
    outcomes: [
      {
        title: "Better contract visibility",
        description: "Teams understand legal work in relation to operational reality.",
      },
      {
        title: "Stronger compliance posture",
        description: "Sensitive actions remain evidence-backed and auditable.",
      },
      {
        title: "Lower coordination friction",
        description: "Legal teams spend less time rebuilding context manually.",
      },
    ],
    pricing: {
      title: "Best for contract- and compliance-sensitive organizations",
      description:
        "Legal is typically an Enterprise deployment because of governance, approvals, and record sensitivity.",
      recommendedPlanId: "enterprise",
      startingPriceLabel: "Custom pricing",
      includes: [
        "Legal workspace views",
        "Contract and obligation context",
        "Approval-aware operations",
        "Audit and evidence support",
      ],
      enterpriseNote:
        "Enterprise is recommended whenever legal workflows cross multiple operational systems and approval boundaries.",
      cta: { label: "Talk to sales", href: "/contact" },
    },
    faqs: [
      {
        question: "Does this replace CLM software?",
        answer:
          "No. It provides a governed operational layer over the tools and contract systems you already use.",
      },
      {
        question: "Can it help with compliance coordination?",
        answer: "Yes. Compliance workflows are a core use case for governed contextual work.",
      },
    ],
  },

  {
    slug: "support",
    path: "/solutions/support",
    domainLabel: "Support",
    shortDescription: "Ticket Triage, SLA",
    seo: {
      title: "Support | Spine Workspace",
      description:
        "Improve ticket triage, SLA visibility, and support coordination with one contextual workspace.",
    },
    hero: {
      eyebrow: "Solutions / Support",
      title: "Triaging tickets is easier when the workspace understands the full situation",
      subtitle:
        "Bring ticket state, customer context, SLA pressure, related incidents, and recommended next steps into one support workspace.",
      primaryCta: { label: "Start free", href: "/signup" },
      secondaryCta: { label: "Book a demo", href: "/book-demo", variant: "secondary" },
    },
    audience: ["Support leaders", "Support agents", "Support operations"],
    challenges: [
      "Ticket queues hide important differences in urgency and business impact",
      "SLA pressure is often visible too late",
      "Agents lack enough context to route and escalate quickly",
      "Case triage depends heavily on manual interpretation",
    ],
    features: [
      {
        title: "Ticket triage context",
        description:
          "Combine ticket content, account signals, prior issues, and urgency indicators in one support view.",
      },
      {
        title: "SLA visibility",
        description:
          "Track time sensitivity and escalation pressure with clear operational context.",
      },
      {
        title: "AI-assisted case preparation",
        description:
          "Prepare summaries, routing guidance, and escalation recommendations from evidence-backed context.",
      },
      {
        title: "Queue prioritization",
        description:
          "Help teams decide what needs action first without flattening all work into one queue.",
      },
      {
        title: "Governed escalation workflows",
        description: "Maintain approval and traceability where higher-risk actions are involved.",
      },
    ],
    workflows: ["Ticket triage", "Escalation routing", "SLA monitoring", "Support queue review"],
    outcomes: [
      {
        title: "Faster triage",
        description: "Agents get to the right next step sooner.",
      },
      {
        title: "Better SLA adherence",
        description: "Support teams see timing pressure and blockers earlier.",
      },
      {
        title: "Stronger escalation quality",
        description: "Escalations carry context instead of just urgency.",
      },
    ],
    pricing: {
      title: "Best for queue-based support teams",
      description:
        "Support can start on Starter for smaller teams and move to Growth for broader support operations.",
      recommendedPlanId: "starter",
      startingPriceLabel: "$49/user/month",
      includes: [
        "Support queue views",
        "Case context assembly",
        "AI-assisted triage support",
        "SLA-aware prioritization",
      ],
      enterpriseNote:
        "Growth and Enterprise are recommended for large support environments and deeper operational coordination.",
      cta: { label: "Start with Support", href: "/signup" },
    },
    faqs: [
      {
        question: "How is this different from our support tool?",
        answer:
          "It is a contextual layer that helps your support team work across systems and signals more effectively.",
      },
      {
        question: "Can it help with SLA triage?",
        answer: "Yes. SLA visibility and case prioritization are central support use cases.",
      },
    ],
  },

  {
    slug: "ops",
    path: "/solutions/ops",
    domainLabel: "Ops",
    shortDescription: "Compute, Egress, Rightsizing",
    seo: {
      title: "Ops | Spine Workspace",
      description:
        "Coordinate compute, egress, and rightsizing operations from one governed infrastructure workspace.",
    },
    hero: {
      eyebrow: "Solutions / Ops",
      title: "See infrastructure operations in business context",
      subtitle:
        "Connect compute usage, egress cost, capacity pressure, rightsizing opportunities, and operational follow-through in one governed ops workspace.",
      primaryCta: { label: "Talk to sales", href: "/contact" },
      secondaryCta: { label: "Book a demo", href: "/book-demo", variant: "secondary" },
    },
    audience: [
      "Infrastructure teams",
      "Cloud operations",
      "Platform ops",
      "Technical operations leaders",
    ],
    challenges: [
      "Infrastructure usage and cost signals are disconnected from operational priorities",
      "Rightsizing opportunities are visible but hard to operationalize consistently",
      "Ops teams juggle monitoring, cost, and change workflows across multiple tools",
      "Business stakeholders often lack clear context for technical trade-offs",
    ],
    features: [
      {
        title: "Compute and egress visibility",
        description:
          "Bring infrastructure usage and cost-sensitive signals into a contextual operational view.",
      },
      {
        title: "Rightsizing opportunities",
        description:
          "Surface inefficiencies and optimization potential with clearer operational framing.",
      },
      {
        title: "Ops follow-through",
        description:
          "Track investigation, approvals, and resulting action across technical operational work.",
      },
      {
        title: "AI-assisted operational analysis",
        description: "Prepare summaries and action recommendations from grounded ops context.",
      },
      {
        title: "Governed technical execution",
        description:
          "Support controlled operational changes and visible reconciliation back into the workspace.",
      },
    ],
    workflows: [
      "Cost review",
      "Capacity optimization",
      "Infrastructure health triage",
      "Rightsizing planning",
    ],
    outcomes: [
      {
        title: "Better infrastructure visibility",
        description: "Technical operations are easier to interpret in relation to business impact.",
      },
      {
        title: "More actionable optimization",
        description: "Rightsizing opportunities become part of governed operational work.",
      },
      {
        title: "Stronger execution traceability",
        description: "Important ops actions stay visible from proposal through outcome.",
      },
    ],
    pricing: {
      title: "Best for infrastructure and technical operations teams",
      description:
        "Ops is typically an Enterprise deployment because of execution sensitivity and infrastructure complexity.",
      recommendedPlanId: "enterprise",
      startingPriceLabel: "Custom pricing",
      includes: [
        "Infrastructure operations views",
        "Optimization and rightsizing context",
        "AI-assisted analysis",
        "Governed execution workflows",
      ],
      enterpriseNote:
        "Recommended for teams that need policy-aware operational changes and cross-system infrastructure context.",
      cta: { label: "Talk to sales", href: "/contact" },
    },
    faqs: [
      {
        question: "Is this a monitoring product?",
        answer:
          "No. It is an operational workspace that helps teams work from monitoring and infrastructure context more effectively.",
      },
      {
        question: "Can it support optimization workflows?",
        answer: "Yes. Rightsizing and resource decision support are key use cases.",
      },
    ],
  },

  {
    slug: "brandstore",
    path: "/solutions/brandstore",
    domainLabel: "Brand Store",
    shortDescription: "Brand Asset Compliance",
    seo: {
      title: "Brand Store | Spine Workspace",
      description:
        "Organize brand assets, compliance, and approval workflows in one governed brand workspace.",
    },
    hero: {
      eyebrow: "Solutions / Brand Store",
      title: "Keep brand assets and brand usage operationally governed",
      subtitle:
        "Coordinate assets, approvals, usage rules, and brand compliance across teams with one contextual workspace.",
      primaryCta: { label: "Start free", href: "/signup" },
      secondaryCta: { label: "Book a demo", href: "/book-demo", variant: "secondary" },
    },
    audience: ["Brand teams", "Marketing ops", "Creative operations"],
    challenges: [
      "Assets are spread across systems with weak visibility into approved usage",
      "Brand compliance breaks down across distributed teams and workflows",
      "Reviews and approvals are inconsistent or hard to track",
      "Teams lack one governed place to connect assets, rules, and execution",
    ],
    features: [
      {
        title: "Asset visibility",
        description: "Keep brand materials, versions, and usage context easier to find and manage.",
      },
      {
        title: "Brand compliance workflows",
        description: "Support operational review and enforcement of approved usage patterns.",
      },
      {
        title: "Approval-aware collaboration",
        description: "Track review and approval state around sensitive brand assets and changes.",
      },
      {
        title: "AI-assisted organization",
        description:
          "Use contextual AI help for summaries, search, and preparation within governed boundaries.",
      },
      {
        title: "Cross-team brand continuity",
        description:
          "Reduce context loss between creative, marketing, and operations stakeholders.",
      },
    ],
    workflows: [
      "Asset review",
      "Brand compliance checks",
      "Creative approval coordination",
      "Cross-team handoff",
    ],
    outcomes: [
      {
        title: "Stronger brand consistency",
        description:
          "Teams work from clearer operational visibility into approved assets and usage.",
      },
      {
        title: "Faster asset workflows",
        description: "Less time is lost chasing approval and version context.",
      },
      {
        title: "Better governance",
        description: "Brand-sensitive changes stay visible and controlled.",
      },
    ],
    pricing: {
      title: "Best for brand and creative operations teams",
      description:
        "Brand Store often starts on Starter or Growth and expands where governance and review complexity increase.",
      recommendedPlanId: "starter",
      startingPriceLabel: "$49/user/month",
      includes: [
        "Brand asset views",
        "Compliance and approval visibility",
        "AI-assisted organization support",
        "Workflow continuity",
      ],
      enterpriseNote:
        "Growth and Enterprise are recommended when brand governance spans many teams and operational systems.",
      cta: { label: "Start with Brand Store", href: "/signup" },
    },
    faqs: [
      {
        question: "Is this a DAM replacement?",
        answer: "No. It is a governed operational layer for brand workflows and asset context.",
      },
      {
        question: "Can it support brand approvals?",
        answer: "Yes. Approval-aware brand workflows are a core part of the solution.",
      },
    ],
  },

  {
    slug: "orgmemory",
    path: "/solutions/orgmemory",
    domainLabel: "Org Memory",
    shortDescription: "Continuity Records & Knowledge",
    seo: {
      title: "Org Memory | Spine Workspace",
      description:
        "Turn continuity records, decisions, and knowledge into a governed organizational memory layer teams and AI can use.",
    },
    hero: {
      eyebrow: "Solutions / Org Memory",
      title: "Make organizational memory operationally useful",
      subtitle:
        "Capture continuity records, decisions, evidence-linked knowledge, and durable context in one governed memory layer for teams and AI.",
      primaryCta: { label: "Book a demo", href: "/book-demo" },
      secondaryCta: { label: "See pricing", href: "/pricing", variant: "secondary" },
    },
    audience: ["Operations leaders", "Knowledge teams", "Founders", "Cross-functional teams"],
    challenges: [
      "Important decisions and context disappear into chats, meetings, and disconnected docs",
      "Teams repeatedly re-explain the same operational reality",
      "AI can only be as useful as the continuity it can access",
      "Knowledge systems rarely stay connected to real work",
    ],
    features: [
      {
        title: "Continuity records",
        description:
          "Preserve key operational context, decisions, and handoffs in a governed structure.",
      },
      {
        title: "Evidence-linked knowledge",
        description:
          "Connect institutional memory to real entities, events, documents, and outcomes.",
      },
      {
        title: "Reusable context for AI and teams",
        description:
          "Make durable organizational memory usable for preparation, reasoning, and coordination.",
      },
      {
        title: "Governed promotion paths",
        description:
          "Keep the boundary clear between observation, interpretation, and approved shared memory.",
      },
      {
        title: "Cross-time continuity",
        description: "Reduce organizational amnesia across people, functions, and work cycles.",
      },
    ],
    workflows: [
      "Decision capture",
      "Handoff continuity",
      "Knowledge promotion and review",
      "Operational memory retrieval",
    ],
    outcomes: [
      {
        title: "Less organizational amnesia",
        description: "Critical context stops disappearing when ownership changes or time passes.",
      },
      {
        title: "Better AI grounding",
        description:
          "AI can reason from stronger organizational continuity instead of isolated chat history.",
      },
      {
        title: "Stronger operational learning",
        description: "Teams can reuse prior decisions, evidence, and outcomes more effectively.",
      },
    ],
    pricing: {
      title: "Best for organizations building durable operational continuity",
      description:
        "Org Memory is often deployed with Growth or Enterprise depending on governance and scope requirements.",
      recommendedPlanId: "growth",
      startingPriceLabel: "$149/user/month",
      includes: [
        "Continuity records",
        "Knowledge and memory workflows",
        "AI-grounding support",
        "Governed promotion controls",
      ],
      enterpriseNote:
        "Enterprise is recommended when memory governance, approvals, and cross-functional retrieval are critical.",
      cta: { label: "Talk to sales", href: "/contact" },
    },
    faqs: [
      {
        question: "Is this just a knowledge base?",
        answer:
          "No. It is a governed continuity layer connected to operational work, evidence, and outcomes.",
      },
      {
        question: "Can AI use organizational memory safely?",
        answer:
          "Yes. Spine Workspace is built to distinguish durable shared context from drafts, proposals, and unapproved interpretation.",
      },
    ],
  },
];

export const SOLUTION_SLUGS = SOLUTIONS.map((solution) => solution.slug);
export const SOLUTION_PATHS = SOLUTIONS.map((solution) => solution.path);

export function getSolutionBySlug(slug: string) {
  return SOLUTIONS.find((solution) => solution.slug === slug);
}
