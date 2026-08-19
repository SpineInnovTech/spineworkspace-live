export type Brand = "company" | "product";
export type Solution = {
  name: string;
  slug: string;
  headline: string;
  intro: string;
  pain: readonly string[];
  modules: readonly string[];
  capabilities: readonly string[];
  integrations: readonly string[];
  outcomes: readonly string[];
  cta: string;
};
export const solutionHosts: Record<string, string> = {
  sales: "sales",
  marketing: "marketing",
  cs: "customer-success",
  "technical-account-success": "technical-account-success",
  finance: "finance",
  revops: "revops",
};
export const solutions: Record<string, Solution> = {
  sales: {
    name: "Sales",
    slug: "sales",
    headline: "A sales workspace that never loses context between stages.",
    intro:
      "Every account, interaction, and signal assembled into one governed pipeline. The Twin prepares your next move; governance ensures nothing fires without approval.",
    pain: [
      "Context dies between CRM, email, and calls",
      "Pipeline visibility is manual",
      "AI drafts go out ungoverned",
    ],
    modules: [
      "Live pipeline with deal-risk signals",
      "Account 360 timeline",
      "Next-best-action recommendations",
      "Approval queue for high-risk outreach",
      "CRM reconciliation status",
    ],
    capabilities: [
      "account.update",
      "email.send",
      "opportunity.advance",
      "meeting.schedule",
      "forecast.generate",
      "renewal.risk_assess",
    ],
    integrations: ["Salesforce", "HubSpot", "Gmail", "Outlook", "Slack", "Calendly", "Zoom"],
    outcomes: [
      "Up to 60% faster deal preparation*",
      "3x pipeline visibility*",
      "Governed outreach by design",
    ],
    cta: "Start Selling Smarter",
  },
  marketing: {
    name: "Marketing",
    slug: "marketing",
    headline: "Campaign orchestration without the tool sprawl.",
    intro:
      "Every channel, asset, and attribution signal compiled into one marketing workspace. The Twin connects campaign performance to revenue context.",
    pain: [
      "Campaign data lives in too many tools",
      "Creative, distribution, and analytics are disconnected",
      "AI content can go live without governance",
    ],
    modules: [
      "Cross-channel campaign timeline",
      "Attribution connected to revenue",
      "Content pipeline with governance gates",
      "CRM and product audience signals",
      "Twin-generated briefs and summaries",
    ],
    capabilities: [
      "campaign.create",
      "content.publish",
      "audience.segment",
      "attribution.calculate",
      "report.generate",
      "budget.allocate",
    ],
    integrations: [
      "HubSpot",
      "Salesforce",
      "Google Ads",
      "Meta",
      "Mailchimp",
      "Notion",
      "Figma",
      "Slack",
    ],
    outcomes: [
      "Up to 5x faster campaign reporting*",
      "Governed content publishing",
      "Stronger attribution confidence",
    ],
    cta: "Orchestrate Smarter",
  },
  "customer-success": {
    name: "Customer Success",
    slug: "customer-success",
    headline: "Proactive retention. Not reactive firefighting.",
    intro:
      "Every account's health, usage, risk, and renewal timeline assembled into one success workspace. The Twin flags risk before the customer does.",
    pain: [
      "Health signals are scattered",
      "QBR preparation takes days",
      "Renewal risk stays invisible too long",
    ],
    modules: [
      "Account health with contributing signals",
      "Renewal timeline and risk classification",
      "Twin-assembled QBR builder",
      "Governed escalation queue",
      "Reconciled product-usage trends",
    ],
    capabilities: [
      "account.health_assess",
      "renewal.risk_assess",
      "qbr.generate",
      "escalation.create",
      "usage.report",
      "nps.collect",
    ],
    integrations: [
      "Salesforce",
      "Zendesk",
      "Intercom",
      "Slack",
      "Product analytics",
      "Stripe",
      "Gainsight",
    ],
    outcomes: ["Earlier risk detection*", "Faster QBR preparation*", "Lower avoidable churn*"],
    cta: "Save More Renewals",
  },
  "technical-account-success": {
    name: "Technical Account Success",
    slug: "technical-account-success",
    headline: "Every system. Every incident. One governed view.",
    intro:
      "API health, data flows, incident timelines, and blocker queues compiled for technical account teams who need answers, not more dashboards.",
    pain: [
      "Incident context is fragmented",
      "Escalations lack governed paths",
      "Technical health is hard to expose safely",
    ],
    modules: [
      "System and API health",
      "Cross-system incident timeline",
      "Governed blocker escalation",
      "Reconciled deployment status",
      "Twin incident summaries and RCA drafts",
    ],
    capabilities: [
      "incident.escalate",
      "system.health_check",
      "blocker.resolve",
      "deployment.status",
      "rca.generate",
      "sla.report",
    ],
    integrations: ["GitHub", "Jira", "Linear", "PagerDuty", "Datadog", "Slack", "Statuspage"],
    outcomes: ["Faster incident resolution*", "Traceable escalations", "Greater TAM capacity*"],
    cta: "Resolve Faster",
  },
  finance: {
    name: "Finance",
    slug: "finance",
    headline: "Compliance embedded in every transaction flow.",
    intro:
      "Burn rate, runway, invoicing, and revenue recognition governed, reconciled, and audit-ready by design.",
    pain: [
      "Financial data lives in silos",
      "Approvals are ad hoc",
      "Reporting is backward-looking",
    ],
    modules: [
      "Real-time burn and runway",
      "Invoice reconciliation pipeline",
      "Revenue recognition timeline",
      "Risk-classified expenditure approvals",
      "Evidence for every financial action",
    ],
    capabilities: [
      "invoice.create",
      "expense.approve",
      "revenue.recognize",
      "report.generate",
      "budget.allocate",
      "forecast.update",
    ],
    integrations: ["Stripe", "QuickBooks", "NetSuite", "Gusto", "Ramp", "Brex", "Slack"],
    outcomes: ["Faster month-end close*", "Traceable approvals", "Fewer reconciliation surprises"],
    cta: "Govern Your Numbers",
  },
  revops: {
    name: "RevOps",
    slug: "revops",
    headline: "One source of truth for the entire revenue engine.",
    intro:
      "Quota attainment, pipeline health, forecast accuracy, and cross-functional alignment governed and reconciled in real time.",
    pain: [
      "Revenue context fragments across teams",
      "Forecasts age before review",
      "Handoffs lose ownership and evidence",
    ],
    modules: [
      "Canonical revenue operating view",
      "Forecast and pipeline signals",
      "Cross-functional handoff queue",
      "Policy-aware workflow actions",
      "Provider reconciliation status",
    ],
    capabilities: [
      "pipeline.reconcile",
      "forecast.generate",
      "handoff.assign",
      "territory.update",
      "report.generate",
      "workflow.execute",
    ],
    integrations: ["Salesforce", "HubSpot", "Stripe", "Slack", "Gong", "Clari", "Snowflake"],
    outcomes: [
      "Greater forecast confidence*",
      "Faster revenue reviews*",
      "One governed operating picture",
    ],
    cta: "Align Revenue",
  },
};
export const companyPages: Record<string, [string, string, string]> = {
  platform: [
    "Platform",
    "The Operational Continuity Platform",
    "Context. Capability. Governance. Execution. Reconciliation. Continuity. One governed pathway with full evidence.",
  ],
  security: [
    "Security",
    "Trust is architectural.",
    "Governance, audit, and reconciliation are not added features. They are foundations of the platform.",
  ],
  pricing: [
    "Pricing",
    "A platform that grows with your operational surface.",
    "Start with one governed workbench, expand capabilities and connectors, then standardize continuity across the enterprise.",
  ],
  customers: [
    "Customers",
    "Operational continuity, proven in the work.",
    "See how teams reduce context rebuilding, govern AI-assisted execution, and keep outcomes reconciled.",
  ],
  partners: [
    "Partners",
    "Build on one governed spine.",
    "Create connectors, capabilities, and domain workbenches without rebuilding identity, policy, evidence, and reconciliation.",
  ],
  about: [
    "About",
    "We are building the infrastructure for self-organizing work.",
    "IntegrateWise exists so humans and AI can work across connected systems without losing context or control.",
  ],
  contact: [
    "Contact",
    "Bring continuity to your operations.",
    "Talk with our team about your systems, governance model, and first Spine Workspace deployment.",
  ],
};
export const productPages: Record<string, [string, string, string]> = {
  "how-it-works": [
    "How it works",
    "Connect. Assemble. Project.",
    "Spine Workspace connects governed sources, assembles canonical operational context, then projects the right work surface for each role and moment.",
  ],
  features: [
    "Features",
    "One surface, assembled around the work.",
    "Adaptive workbenches, contextual Twin assistance, governed capabilities, evidence, and provider-authoritative reconciliation.",
  ],
  pricing: [
    "Pricing",
    "Start with one workbench. Expand without re-platforming.",
    "Choose the operating surface that fits your team today and add capabilities, connectors, and governance as you grow.",
  ],
  demo: [
    "Demo",
    "See a self-organizing workspace in motion.",
    "Walk through role-aware projection, contextual Twin assistance, approval, execution, and reconciliation in one operating flow.",
  ],
  integrations: [
    "Integrations",
    "Works with what you already use.",
    "Connect existing systems without migration or rip-and-replace. Credentials remain server-side and every capability stays governed.",
  ],
  changelog: [
    "Changelog",
    "The workspace keeps evolving.",
    "Follow new workbench modules, connectors, governed capabilities, and continuity improvements.",
  ],
};
