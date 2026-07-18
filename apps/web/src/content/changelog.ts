export type ChangelogCategory = "feature" | "improvement" | "fix" | "security";

export type ChangelogEntry = {
  date: string;
  title: string;
  category: ChangelogCategory;
  items: string[];
};

export const CATEGORY_LABELS: Record<ChangelogCategory, string> = {
  feature: "Features",
  improvement: "Improvements",
  fix: "Fixes",
  security: "Security",
};

export const changelog: ChangelogEntry[] = [
  {
    date: "2026-07-18",
    title: "Public docs, marketing surfaces, and hardening",
    category: "feature",
    items: [
      "Docs are live at /docs, serving the curated developer and partner documentation set.",
      "Marketing surfaces unified: platform, workbenches, ecosystem, solutions, pricing, blog, developers, and resources under one navigation.",
      "Platform section in the Workbench converged on seven shared modules: Continuity, Governance, Integrations, Configuration, Activation, Spine Explorer, and Settings.",
    ],
  },
  {
    date: "2026-07-18",
    title: "Gateway and service reliability",
    category: "fix",
    items: [
      "Security middleware now evaluates the full validation stack on every request.",
      "Capability routing honors the resolved execution target, restoring the MCP execution path.",
      "Human-in-the-loop rejections resolve cleanly without requiring a proposal lookup.",
      "Role-gated projections show viewers reduced content instead of denying access.",
    ],
  },
  {
    date: "2026-07-17",
    title: "Scheduled tasks become a platform capability",
    category: "feature",
    items: [
      "Task Management registry with 18 task capabilities: create, schedule, pause, resume, retry, and execution history.",
      "Task templates for workspace briefs, connector health, renewal risk, deployment checks, and more.",
      "Registered in the MCP Pool so Hermes plans and governs every scheduled execution.",
    ],
  },
  {
    date: "2026-07-18",
    title: "Universal Capability Fabric",
    category: "feature",
    items: [
      "Plane-aware capability fabric routes human intent to native provider capabilities.",
      "AI plugin marketplace registry with provider definitions for connected models.",
      "Contextual capabilities surface connected actions beside the work they concern.",
    ],
  },
  {
    date: "2026-07-18",
    title: "Connector loading and onboarding",
    category: "fix",
    items: [
      "API client now carries authenticated tenant context on every gateway call, fixing connector loading.",
      "Connector catalog is reachable during onboarding before a session exists.",
      "AI providers (Claude, ChatGPT, Grok, Perplexity, and more) join the connector catalog.",
    ],
  },
  {
    date: "2026-07-14",
    title: "Governed Twin interaction",
    category: "feature",
    items: [
      "Four canonical controls on every work surface: Store in Spine, Ask Your Twin, Assign Your Twin, Approve Twin's Action.",
      "Approval appears only when a reviewable execution plan exists — the Twin never executes without one.",
      "Every approval flows through governance before any connected capability runs.",
    ],
  },
];
