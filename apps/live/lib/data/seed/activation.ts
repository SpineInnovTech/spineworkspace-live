import type { ActivationStage } from "../types";

export const seedActivationStages: ActivationStage[] = [
  {
    id: "foundation",
    label: "Foundation",
    description: "Workspace basics",
    status: "complete",
    guidance: "Your workspace identity, profile, and workspace name are set from onboarding.",
    focusAreas: ["Workspace profile", "Role & priorities"],
    tasks: [
      { id: "f1", title: "Create workspace", description: "Workspace name and plan selected.", status: "complete" },
      { id: "f2", title: "Confirm profile", description: "Name, role, and goals captured.", status: "complete" },
    ],
  },
  {
    id: "connect",
    label: "Connect",
    description: "Connect systems",
    status: "complete",
    guidance: "At least one provider must be authorized before data can hydrate.",
    focusAreas: ["Authorize a provider", "Grant scopes"],
    tasks: [
      { id: "c1", title: "Connect first provider", description: "Authorize at least one system.", status: "complete", href: "/integrations" },
    ],
  },
  {
    id: "data_flow",
    label: "Data Flow",
    description: "Pipeline & sync",
    status: "complete",
    guidance: "Discovered records flow through ingest, normalize, resolve, and promote.",
    focusAreas: ["Pipeline hydration", "Initial sync"],
    tasks: [
      { id: "d1", title: "Run initial hydration", description: "Pipeline stages complete for first connection.", status: "complete", href: "/pipeline" },
    ],
  },
  {
    id: "configure",
    label: "Configure",
    description: "Policies & settings",
    status: "in_progress",
    guidance: "You're in the configuration stage. This is where you define how your workspace behaves.",
    focusAreas: ["Authentication & Access", "Data & Memory Preferences", "Governance Policies", "AI & Automation Settings", "Workspace Finalization"],
    tasks: [
      { id: "cf1", title: "Configure Authentication & Access", description: "Define how users authenticate and access the platform.", status: "complete", href: "/configuration" },
      { id: "cf2", title: "Set Data & Memory Preferences", description: "Choose data retention, memory scope, and hydration settings.", status: "complete", href: "/configuration" },
      { id: "cf3", title: "Configure Governance Policies", description: "Define approval workflows, risk rules, and data boundaries.", status: "in_progress", href: "/governance" },
      { id: "cf4", title: "Review AI & Automation Settings", description: "Configure AI providers, models, and automation guardrails.", status: "pending", href: "/twin" },
      { id: "cf5", title: "Finalize Workspace Settings", description: "Review and save your workspace configuration.", status: "pending", href: "/settings" },
    ],
  },
  {
    id: "govern",
    label: "Govern",
    description: "Approvals & rules",
    status: "pending",
    guidance: "Choose which actions require human approval before they execute.",
    focusAreas: ["Approval routing", "Risk thresholds"],
    tasks: [
      { id: "g1", title: "Set approval routing", description: "Decide who approves high-risk actions.", status: "pending", href: "/governance" },
    ],
  },
  {
    id: "ai_enable",
    label: "AI Enable",
    description: "AI Twin setup",
    status: "pending",
    guidance: "The Twin starts learning from connected context and Workbench activity.",
    focusAreas: ["Twin initialization", "Insight preferences"],
    tasks: [
      { id: "a1", title: "Initialize AI Twin", description: "Turn on proactive insights.", status: "pending", href: "/twin" },
    ],
  },
  {
    id: "activate",
    label: "Activate",
    description: "Go live",
    status: "pending",
    guidance: "Once every stage is complete, activate to unlock the full Workbench.",
    focusAreas: ["Final review", "Go live"],
    tasks: [
      { id: "ac1", title: "Activate workspace", description: "Unlock the full Workbench experience.", status: "pending", href: "/workbench" },
    ],
  },
];
