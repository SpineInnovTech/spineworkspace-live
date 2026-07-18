export type PortfolioItem = {
  title: string;
  kind: "case-study" | "reference" | "integration";
  description: string;
  highlights: string[];
};

export const portfolioContent = {
  badge: "PORTFOLIO",
  headline: "Evidence of execution.",
  subheadline:
    "IntegrateWise runs on IntegrateWise. Reference implementations, live integrations, and the Customer Zero workspace.",
  items: [
    {
      title: "Customer Zero",
      kind: "case-study",
      description:
        "IntegrateWise operates its own business — marketing, docs, support, billing, and engineering — inside the same Workbench it ships to customers.",
      highlights: [
        "One workspace for company operations across every connected tool",
        "Blog, docs, and changelog managed through the founder workbench",
        "Every platform capability proven in production before release",
      ],
    },
    {
      title: "Adaptive Spine",
      kind: "reference",
      description:
        "The canonical operational data model: entities, relationships, timeline, memory, and signals assembled from connected systems into one governed source of truth.",
      highlights: [
        "Field-level provenance for every value",
        "Projection engine composes role-based workbench views",
        "No UI consumes provider payloads directly",
      ],
    },
    {
      title: "Governed Twin",
      kind: "reference",
      description:
        "A silent AI runtime that observes, orients, and prepares work — and executes only through human approval and governance.",
      highlights: [
        "Store → Ask → Assign → Approve interaction grammar",
        "Reviewable execution plans gate every connected action",
        "Signed audit log for every governance decision",
      ],
    },
    {
      title: "Connected ecosystem",
      kind: "integration",
      description:
        "CRM, support, communication, billing, project, and AI-provider connectors brokered through one integration manager with OAuth, sync, and health monitoring.",
      highlights: [
        "One-time authorization to the entire ecosystem",
        "Background sync with schema discovery and normalization",
        "MCP-native tools alongside API and webhook transports",
      ],
    },
    {
      title: "Task Management runtime",
      kind: "reference",
      description:
        "Scheduled work as governed capability executions — not cron jobs. A registry of tasks planned by Hermes and executed through the MCP Pool.",
      highlights: [
        "18 task capabilities with lifecycle tracking",
        "Templates for operational routines from connector health to renewal risk",
        "Every execution leaves a governed audit trail",
      ],
    },
  ] satisfies PortfolioItem[],
};
