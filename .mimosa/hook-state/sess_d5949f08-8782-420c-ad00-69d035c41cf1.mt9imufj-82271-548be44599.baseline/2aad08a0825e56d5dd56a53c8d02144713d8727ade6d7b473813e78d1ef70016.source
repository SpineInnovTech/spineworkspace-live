import type { RoutingProfile } from "@/lib/ai/catalog";

export type BusinessDomain =
  | "sales"
  | "customer-success"
  | "marketing"
  | "finance"
  | "operations"
  | "engineering";
export type AgentTemplate = {
  id: string;
  name: string;
  domain: BusinessDomain;
  summary: string;
  purpose: string;
  profile: RoutingProfile;
  capabilities: string[];
  integrations: string[];
  inputs: string[];
  outputs: string[];
  autonomy: "assistive" | "propose" | "governed";
  approval: string;
};

export const businessDomains: { id: BusinessDomain; label: string; description: string }[] = [
  { id: "sales", label: "Sales", description: "Turn pipeline signals into focused next steps." },
  {
    id: "customer-success",
    label: "Customer Success",
    description: "Protect adoption, health, and renewal outcomes.",
  },
  {
    id: "marketing",
    label: "Marketing",
    description: "Plan campaigns from audience and performance context.",
  },
  {
    id: "finance",
    label: "Finance",
    description: "Explain variance and surface decision-ready insight.",
  },
  {
    id: "operations",
    label: "Operations",
    description: "Coordinate work across systems and owners.",
  },
  {
    id: "engineering",
    label: "Engineering",
    description: "Improve delivery quality without bypassing controls.",
  },
];

export const agentTemplates: AgentTemplate[] = [
  {
    id: "sales-pipeline-intelligence",
    name: "Pipeline Intelligence",
    domain: "sales",
    summary: "Prioritize opportunities with evidence-backed next actions.",
    purpose:
      "Review pipeline movement, account context, and recent activity to create a focused rep brief.",
    profile: "reasoning",
    capabilities: ["Account research", "Opportunity scoring", "Next-best action"],
    integrations: ["CRM", "Calendar", "Email"],
    inputs: ["Pipeline stage", "Activity history", "Rep notes"],
    outputs: ["Deal brief", "Risk signals", "Suggested next steps"],
    autonomy: "propose",
    approval: "Rep approval before CRM updates or outbound communication.",
  },
  {
    id: "customer-success-account-risk",
    name: "Account Risk Brief",
    domain: "customer-success",
    summary: "Spot churn signals before they become escalations.",
    purpose:
      "Synthesize product usage, support history, and stakeholder sentiment into an account health brief.",
    profile: "long-context",
    capabilities: ["Health scoring", "Sentiment analysis", "Renewal planning"],
    integrations: ["CRM", "Support desk", "Product analytics"],
    inputs: ["Usage trends", "Tickets", "Renewal date"],
    outputs: ["Risk summary", "Recommended intervention", "Executive brief"],
    autonomy: "assistive",
    approval: "Human review required before customer-facing actions.",
  },
  {
    id: "marketing-campaign-planner",
    name: "Campaign Planner",
    domain: "marketing",
    summary: "Shape campaigns around audience, goals, and evidence.",
    purpose:
      "Draft a campaign plan with audience segments, messaging angles, channel mix, and measurement.",
    profile: "balanced",
    capabilities: ["Audience planning", "Content briefs", "Experiment design"],
    integrations: ["CRM", "Analytics", "Content workspace"],
    inputs: ["Campaign goal", "Audience", "Budget range"],
    outputs: ["Campaign brief", "Content plan", "Measurement plan"],
    autonomy: "propose",
    approval: "Marketing lead approval before publishing or spend.",
  },
  {
    id: "finance-variance-analyst",
    name: "Variance Analyst",
    domain: "finance",
    summary: "Explain what changed and where attention is needed.",
    purpose:
      "Compare actuals against plan, identify drivers, and prepare a review-ready narrative.",
    profile: "reasoning",
    capabilities: ["Variance analysis", "Narrative reporting", "Scenario framing"],
    integrations: ["ERP", "Spreadsheets", "BI"],
    inputs: ["Period", "Plan version", "Materiality threshold"],
    outputs: ["Variance report", "Driver tree", "Questions for review"],
    autonomy: "assistive",
    approval: "Finance owner approval before reports enter the official record.",
  },
  {
    id: "operations-incident-coordinator",
    name: "Incident Coordinator",
    domain: "operations",
    summary: "Keep operational incidents moving with clear ownership.",
    purpose: "Collect signals, coordinate owners, and maintain a concise incident timeline.",
    profile: "tool-execution",
    capabilities: ["Signal triage", "Owner coordination", "Timeline capture"],
    integrations: ["Ticketing", "Chat", "Monitoring"],
    inputs: ["Incident signal", "Severity", "Service owner"],
    outputs: ["Incident brief", "Action queue", "Status update draft"],
    autonomy: "governed",
    approval: "Approval required before notifications, escalations, or state changes.",
  },
  {
    id: "engineering-release-assistant",
    name: "Release Assistant",
    domain: "engineering",
    summary: "Make releases safer with context-aware readiness checks.",
    purpose:
      "Review changes, tests, incidents, and dependencies to prepare a release readiness brief.",
    profile: "long-context",
    capabilities: ["Change review", "Readiness checks", "Rollback planning"],
    integrations: ["Git provider", "CI/CD", "Issue tracker"],
    inputs: ["Release scope", "Test results", "Known risks"],
    outputs: ["Readiness brief", "Risk register", "Rollback checklist"],
    autonomy: "propose",
    approval: "Release owner approval before deployment or rollback actions.",
  },
];

export function templatesForDomain(domain?: BusinessDomain) {
  return domain ? agentTemplates.filter((template) => template.domain === domain) : agentTemplates;
}
export function buildActivationPayload(
  template: AgentTemplate,
  modelId: string,
  profile: RoutingProfile,
  context: string
) {
  return {
    templateId: template.id,
    domain: template.domain,
    modelId,
    routingProfile: profile,
    context,
    capabilities: template.capabilities,
    approvalPolicy: template.approval,
    provenance: { source: "agent-template-catalog", version: "1.0" },
    status: "pending-approval" as const,
  };
}
