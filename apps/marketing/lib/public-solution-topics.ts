type SolutionTopic = {
  name: string;
  headline: string;
  intro: string;
  sections: readonly { title: string; body: string }[];
  contact: { label: string; href: string };
  related: { label: string; href: string };
};

// Public technology and outcome pages from Make's publicMoreCopy.
// These are not industry/domain doors and must never select an auth scope.
export const SOLUTION_TOPICS = {
  "business-intelligence": {
    name: "Business Intelligence",
    headline: "From business data to decision-ready intelligence.",
    intro: "Bring spreadsheets, databases, and operational applications together to understand business performance. Build interactive analytics experiences with meaningful metrics, traceable source information, and relevant business context.",
    sections: [
      { title: "Start with the information you already have.", body: "Identify, clean and model information from sources such as spreadsheets, CRM and billing. Define how each metric should be calculated, trace it to evidence and keep unresolved disagreements visible." },
      { title: "Understand what drives your business.", body: "Explore sales pipeline movement, revenue patterns, customer retention, product adoption and operational exceptions using measures relevant to your business." },
      { title: "Choose the interface that works for you.", body: "Scope the analytical experience around Power BI, Tableau, a custom dashboard or an available Spine-powered experience. Spine Workspace is not a compulsory analytics interface." },
    ],
    contact: { label: "Discuss your analytics project", href: "/contact?topic=architecture" },
    related: { label: "Explore Spine Fabric", href: "/platform/spine-fabric" },
  },
  "enterprise-integration": {
    name: "Enterprise Integration",
    headline: "Make your existing systems work together.",
    intro: "Connect applications, data sources, and business processes without requiring a new system of record. Establish a foundation for connected business intelligence alongside your existing enterprise technology.",
    sections: [
      { title: "Integration around your operations.", body: "Start with the applications, APIs, databases and event sources you already use. Establish supported routes, synchronization, mappings and transformations around the information your work needs." },
      { title: "From data movement to business meaning.", body: "Map source information to entities and relationships. Use Spine Workspace to inspect authorized connections, or consume supported capabilities through your own tools." },
    ],
    contact: { label: "Discuss your integration project", href: "/contact?topic=connections" },
    related: { label: "Explore Integration Manager", href: "/platform/integration" },
  },
  "enterprise-ai": {
    name: "Enterprise AI",
    headline: "Give AI the business context it needs to be useful.",
    intro: "Enable AI-assisted decisions and agentic workflows using relevant business information, meaningful context, appropriate permissions, and authorized operational capabilities.",
    sections: [
      { title: "Bring intelligence into your existing environment.", body: "Use relevant goals, business entities, source evidence and history to ground contextual assistants in real responsibilities. Discover supported connections before authorizing access." },
      { title: "AI with business accountability.", body: "Twin can assemble evidence and propose work. Spine Platform enforces authorization and required review. A proposal or approval is not proof that an action executed." },
    ],
    contact: { label: "Discuss your enterprise AI requirements", href: "/contact?topic=workflow" },
    related: { label: "Explore Twin", href: "/platform/twin" },
  },
  "data-context": {
    name: "Data & Context Management",
    headline: "Make business information meaningful, reusable, and governed.",
    intro: "Establish a contextual data foundation that supports operational applications, analytics, intelligence, and continuity without rebuilding data logic for each new solution.",
    sections: [
      { title: "Build a stronger foundation.", body: "Connect ingestion, transformation and schema management with business entity modeling, relationship mapping, knowledge organization, quality checks and source lineage." },
      { title: "Make context available to authorized consumers.", body: "Spine Fabric provides a shared foundation for an account, project or business objective. Spine Workspace shows authorized views; external applications consume relevant projections through supported contracts." },
    ],
    contact: { label: "Discuss your data requirements", href: "/contact?topic=architecture" },
    related: { label: "Explore Spine Fabric", href: "/platform/spine-fabric" },
  },
  "business-automation": {
    name: "Business Automation",
    headline: "Automate the process. Preserve the context. Retain control.",
    intro: "Connect business events, operational rules, tasks, capabilities, and approvals into workflows that respect the context and authority behind each action.",
    sections: [
      { title: "Build around actual business operations.", body: "Connect source events to objectives and entities. Identify what information the action requires, which capability is permitted and which approvals apply." },
      { title: "Manage automation without fragmenting governance.", body: "The runtime and policy controls belong to Spine Platform, including when an external application starts the work. Preserve the outcome for subsequent work only after supported readback." },
    ],
    contact: { label: "Discuss your automation requirements", href: "/contact?topic=workflow" },
    related: { label: "Explore governed execution", href: "/platform/runtime" },
  },
  continuity: {
    name: "Continuity",
    headline: "Business knowledge should survive changes in people, tools, and teams.",
    intro: "Keep the context required to continue work available to authorized people and intelligence, even when a meeting ends, a responsibility changes, or an AI session closes.",
    sections: [
      { title: "Reduce the cost of starting over.", body: "Carry forward relevant decisions, commitments, work history and outcomes when account ownership changes or a project moves between teams." },
      { title: "Continue work with its context intact.", body: "Use Spine Workspace to inspect authorized history, checkpoints and processing decisions, or continue from supported tools. Organizational memory and canonical business records retain their separate lifecycles." },
    ],
    contact: { label: "Discuss continuity solutions", href: "/contact?topic=workflow" },
    related: { label: "See a continuity handoff", href: "/insights/continuity-handoff" },
  },
} satisfies Record<string, SolutionTopic>;

export type SolutionTopicSlug = keyof typeof SOLUTION_TOPICS;
export const SOLUTION_TOPIC_SLUGS = Object.keys(SOLUTION_TOPICS) as SolutionTopicSlug[];

export function readSolutionTopic(slug: string): SolutionTopic | undefined {
  return Object.hasOwn(SOLUTION_TOPICS, slug) ? SOLUTION_TOPICS[slug as SolutionTopicSlug] : undefined;
}
