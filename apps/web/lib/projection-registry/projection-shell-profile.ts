import type { ProjectionId } from "./types";

export interface ProjectionShellProfile {
  primaryObject: string;
  primaryObjects: string;
  kpis: Array<{ label: string; value: string; delta: string }>;
  stages: string[];
  quickActions: string[];
  signals: Array<{ title: string; detail: string; tone: "attention" | "positive" | "neutral" }>;
  sampleNames: string[];
  canvasPrompts: string[];
}

const shared = {
  stages: ["New", "In Progress", "Review", "Done"],
  quickActions: ["Create", "Analyze", "Ask your Twin", "Export"],
  signals: [
    {
      title: "Requires attention",
      detail: "A high-priority item crossed its operating threshold.",
      tone: "attention" as const,
    },
    {
      title: "Twin recommendation",
      detail: "New context is available for the next best action.",
      tone: "positive" as const,
    },
    {
      title: "Context refreshed",
      detail: "Connected systems have contributed fresh Spine context.",
      tone: "neutral" as const,
    },
  ],
  canvasPrompts: [
    "Current context",
    "Known constraints",
    "Open decisions",
    "Recommended next actions",
  ],
  sampleNames: ["Primary item", "Secondary item", "Review item", "Follow-up item"],
};

export const PROJECTION_SHELL_PROFILES: Partial<Record<ProjectionId, ProjectionShellProfile>> = {
  founder: {
    primaryObject: "initiative",
    primaryObjects: "initiatives",
    kpis: [
      { label: "ARR", value: "$4.2M", delta: "+8.4%" },
      { label: "NRR", value: "118%", delta: "+2.1%" },
      { label: "Runway", value: "18 mo", delta: "+1 mo" },
      { label: "Open decisions", value: "6", delta: "-2" },
    ],
    stages: ["Proposed", "Committed", "Executing", "Realized"],
    quickActions: ["Review company", "Make decision", "Ask Founder Twin", "Open cockpit"],
    signals: [
      {
        title: "Board-level decision due",
        detail: "Two cross-functional decisions are blocking execution.",
        tone: "attention",
      },
      {
        title: "Growth signal",
        detail: "Expansion pipeline increased across three strategic accounts.",
        tone: "positive",
      },
      {
        title: "Operating context refreshed",
        detail: "Finance, Sales and CS projections have new data.",
        tone: "neutral",
      },
    ],
    sampleNames: [
      "AI-native GTM motion",
      "Customer Zero activation",
      "Enterprise readiness",
      "Continuity launch",
    ],
    canvasPrompts: [
      "Strategic context",
      "Assumptions",
      "Decisions required",
      "Company-level consequences",
    ],
  },
  sales: {
    primaryObject: "deal",
    primaryObjects: "deals",
    kpis: [
      { label: "Pipeline", value: "$2.8M", delta: "+12%" },
      { label: "Commit", value: "$840K", delta: "+6%" },
      { label: "Win rate", value: "31%", delta: "+3.4%" },
      { label: "At risk", value: "7", delta: "-2" },
    ],
    stages: ["Discovery", "Evaluation", "Proposal", "Commit"],
    quickActions: ["Add deal", "Research account", "Draft outreach", "Run pipeline review"],
    signals: [
      {
        title: "Deal stalled",
        detail: "Northstar has had no buyer activity for 9 days.",
        tone: "attention",
      },
      {
        title: "Champion engaged",
        detail: "Acme added a VP-level stakeholder to the thread.",
        tone: "positive",
      },
      {
        title: "Forecast changed",
        detail: "Two deals moved from Best Case to Commit.",
        tone: "neutral",
      },
    ],
    sampleNames: [
      "Northstar expansion",
      "Acme platform rollout",
      "Vertex renewal",
      "Globex new logo",
    ],
    canvasPrompts: ["Buying context", "Stakeholders", "Objections", "Next best actions"],
  },
  cs: {
    primaryObject: "account",
    primaryObjects: "accounts",
    kpis: [
      { label: "NRR", value: "118%", delta: "+2%" },
      { label: "Healthy", value: "82%", delta: "+4%" },
      { label: "Renewals 90d", value: "14", delta: "+3" },
      { label: "Escalations", value: "3", delta: "-1" },
    ],
    stages: ["Onboarding", "Adoption", "Value", "Renewal"],
    quickActions: ["Open account", "Prepare QBR", "Review renewal", "Ask CS Twin"],
    signals: [
      {
        title: "Health dropping",
        detail: "Usage and stakeholder engagement fell for one strategic account.",
        tone: "attention",
      },
      {
        title: "Expansion readiness",
        detail: "Two accounts crossed the adoption threshold.",
        tone: "positive",
      },
      {
        title: "Renewal context",
        detail: "Commercial and support history has been refreshed.",
        tone: "neutral",
      },
    ],
    sampleNames: ["Acme", "Northstar", "Vertex", "Globex"],
    canvasPrompts: ["Customer outcomes", "Adoption context", "Risks", "Success plan"],
  },
  marketing: {
    primaryObject: "campaign",
    primaryObjects: "campaigns",
    kpis: [
      { label: "Pipeline sourced", value: "$620K", delta: "+18%" },
      { label: "MQLs", value: "1,284", delta: "+11%" },
      { label: "CPL", value: "$42", delta: "-7%" },
      { label: "ROAS", value: "4.6x", delta: "+0.4x" },
    ],
    stages: ["Brief", "Build", "Live", "Optimize"],
    quickActions: ["Create campaign", "Draft content", "Analyze audience", "Ask Marketing Twin"],
    signals: [
      {
        title: "Creative fatigue",
        detail: "Paid social CTR declined for the third consecutive day.",
        tone: "attention",
      },
      {
        title: "Audience signal",
        detail: "Developer segment conversion is above benchmark.",
        tone: "positive",
      },
      {
        title: "Attribution refreshed",
        detail: "CRM opportunity influence has been recalculated.",
        tone: "neutral",
      },
    ],
    sampleNames: [
      "Continuity Launch",
      "Customer Zero ABM",
      "Founder Narrative",
      "Developer Motion",
    ],
    canvasPrompts: ["Campaign objective", "Audience", "Message", "Experiment plan"],
  },
  finance: {
    primaryObject: "financial item",
    primaryObjects: "financial items",
    kpis: [
      { label: "Revenue", value: "$1.4M", delta: "+9%" },
      { label: "Burn", value: "$112K", delta: "-4%" },
      { label: "Runway", value: "18 mo", delta: "+1 mo" },
      { label: "Pending approvals", value: "9", delta: "+2" },
    ],
    stages: ["Draft", "Review", "Approved", "Posted"],
    quickActions: ["Review forecast", "Approve invoice", "Analyze spend", "Ask Finance Twin"],
    signals: [
      {
        title: "Budget variance",
        detail: "Cloud spend is 12% above the monthly plan.",
        tone: "attention",
      },
      { title: "Collection improved", detail: "DSO moved down by five days.", tone: "positive" },
      {
        title: "Forecast refreshed",
        detail: "Sales commit and renewal data are reflected.",
        tone: "neutral",
      },
    ],
    sampleNames: [
      "Cloud infrastructure",
      "Enterprise contract",
      "Payroll cycle",
      "Annual SaaS renewals",
    ],
    canvasPrompts: ["Financial context", "Assumptions", "Variance drivers", "Decision options"],
  },
  operations: {
    primaryObject: "operation",
    primaryObjects: "operations",
    kpis: [
      { label: "SLA met", value: "96.4%", delta: "+1.1%" },
      { label: "Open work", value: "42", delta: "-8" },
      { label: "Automation", value: "71%", delta: "+6%" },
      { label: "Blocked", value: "5", delta: "-2" },
    ],
    stages: ["Queued", "Running", "Blocked", "Complete"],
    quickActions: ["Create work item", "Run workflow", "Review capacity", "Ask Ops Twin"],
    signals: [
      {
        title: "Capacity risk",
        detail: "One team is above planned workload for the week.",
        tone: "attention",
      },
      {
        title: "Automation gain",
        detail: "Three recurring tasks are now eligible for automation.",
        tone: "positive",
      },
      {
        title: "Vendor context",
        detail: "Procurement and contract status has refreshed.",
        tone: "neutral",
      },
    ],
    sampleNames: [
      "Vendor onboarding",
      "Security review",
      "Quarterly planning",
      "Workspace rollout",
    ],
    canvasPrompts: ["Operating context", "Dependencies", "Constraints", "Execution plan"],
  },
  product: {
    primaryObject: "feature",
    primaryObjects: "features",
    kpis: [
      { label: "Roadmap confidence", value: "84%", delta: "+3%" },
      { label: "Discovery items", value: "17", delta: "+4" },
      { label: "Adoption", value: "62%", delta: "+8%" },
      { label: "Blocked", value: "4", delta: "-1" },
    ],
    stages: ["Discover", "Validate", "Build", "Released"],
    quickActions: ["Add insight", "Prioritize feature", "Review roadmap", "Ask Product Twin"],
    signals: [
      {
        title: "Roadmap conflict",
        detail: "Two initiatives compete for the same engineering dependency.",
        tone: "attention",
      },
      {
        title: "Adoption signal",
        detail: "New workflow adoption exceeded the launch target.",
        tone: "positive",
      },
      {
        title: "Feedback clustered",
        detail: "Twin grouped 23 related customer requests.",
        tone: "neutral",
      },
    ],
    sampleNames: [
      "Projection manifests",
      "Campaign runtime",
      "Approval center",
      "Continuity memory",
    ],
    canvasPrompts: ["Problem", "Evidence", "Hypothesis", "Product decision"],
  },
  engineering: {
    primaryObject: "engineering item",
    primaryObjects: "engineering items",
    kpis: [
      { label: "Deploy success", value: "98.2%", delta: "+0.7%" },
      { label: "Lead time", value: "1.8d", delta: "-0.4d" },
      { label: "Open incidents", value: "2", delta: "-1" },
      { label: "PRs waiting", value: "11", delta: "+2" },
    ],
    stages: ["Backlog", "In Progress", "Review", "Shipped"],
    quickActions: ["Open project", "Review incident", "Inspect deployment", "Ask Engineering Twin"],
    signals: [
      {
        title: "Deployment regression",
        detail: "One service shows elevated error rate after the latest release.",
        tone: "attention",
      },
      {
        title: "Cycle time improved",
        detail: "Median PR review time fell by 18%.",
        tone: "positive",
      },
      {
        title: "Architecture context",
        detail: "Service dependency graph was refreshed.",
        tone: "neutral",
      },
    ],
    sampleNames: ["Gateway routing", "Projection runtime", "Memory service", "Connector health"],
    canvasPrompts: ["System context", "Failure modes", "Trade-offs", "Implementation decision"],
  },
  "account-success": {
    primaryObject: "strategic account",
    primaryObjects: "strategic accounts",
    kpis: [
      { label: "Portfolio ARR", value: "$3.1M", delta: "+7%" },
      { label: "Healthy", value: "79%", delta: "+5%" },
      { label: "Renewal risk", value: "$180K", delta: "-12%" },
      { label: "Expansion", value: "$420K", delta: "+16%" },
    ],
    stages: ["Align", "Adopt", "Realize", "Expand"],
    quickActions: ["Open account master", "Build success plan", "Review risk", "Ask Account Twin"],
    signals: [
      {
        title: "Executive sponsor changed",
        detail: "A strategic account has a new VP stakeholder.",
        tone: "attention",
      },
      {
        title: "Value milestone reached",
        detail: "Customer achieved the agreed automation target.",
        tone: "positive",
      },
      {
        title: "Account memory promoted",
        detail: "Three meeting decisions were added to continuity.",
        tone: "neutral",
      },
    ],
    sampleNames: ["Acme Global", "Northstar Systems", "Vertex Labs", "Globex Corp"],
    canvasPrompts: ["Business outcomes", "Relationship map", "Risk & value", "Strategic plan"],
  },
  "technical-account-success": {
    primaryObject: "technical account",
    primaryObjects: "technical accounts",
    kpis: [
      { label: "Integration health", value: "94%", delta: "+2%" },
      { label: "Open escalations", value: "4", delta: "-1" },
      { label: "Implementations", value: "12", delta: "+3" },
      { label: "SLA met", value: "97.1%", delta: "+0.6%" },
    ],
    stages: ["Discover", "Implement", "Validate", "Operate"],
    quickActions: [
      "Open command center",
      "Review integration",
      "Prepare technical review",
      "Ask Technical Twin",
    ],
    signals: [
      {
        title: "Integration degradation",
        detail: "API error rate crossed the account threshold.",
        tone: "attention",
      },
      {
        title: "Implementation milestone",
        detail: "Production validation completed for one account.",
        tone: "positive",
      },
      {
        title: "Architecture context",
        detail: "Connector and dependency context has refreshed.",
        tone: "neutral",
      },
    ],
    sampleNames: ["Acme API rollout", "Northstar SSO", "Vertex data sync", "Globex migration"],
    canvasPrompts: ["Technical context", "Architecture", "Risks", "Recommended remediation"],
  },
  "business-intelligence": {
    primaryObject: "insight",
    primaryObjects: "insights",
    kpis: [
      { label: "Fresh datasets", value: "92%", delta: "+3%" },
      { label: "Trusted metrics", value: "148", delta: "+12" },
      { label: "Active reports", value: "37", delta: "+4" },
      { label: "Data issues", value: "6", delta: "-3" },
    ],
    stages: ["Observed", "Analyzed", "Validated", "Actioned"],
    quickActions: ["Explore data", "Build report", "Investigate metric", "Ask BI Twin"],
    signals: [
      {
        title: "Metric anomaly",
        detail: "Revenue conversion diverged from the trailing baseline.",
        tone: "attention",
      },
      {
        title: "Prediction confidence up",
        detail: "Renewal model confidence improved after new usage data.",
        tone: "positive",
      },
      {
        title: "Source freshness",
        detail: "CRM and finance sources completed normalization.",
        tone: "neutral",
      },
    ],
    sampleNames: ["Revenue conversion", "NRR movement", "Campaign efficiency", "Support SLA"],
    canvasPrompts: ["Business question", "Evidence", "Interpretation", "Recommended action"],
  },
  campaigns: {
    primaryObject: "campaign",
    primaryObjects: "campaigns",
    kpis: [
      { label: "Active campaigns", value: "12", delta: "+2" },
      { label: "Spend", value: "$84K", delta: "+6%" },
      { label: "Conversions", value: "1,092", delta: "+14%" },
      { label: "ROAS", value: "4.8x", delta: "+0.5x" },
    ],
    stages: ["Brief", "Create", "Approve", "Live"],
    quickActions: ["New campaign", "Create brief", "Request approval", "Optimize campaign"],
    signals: [
      {
        title: "Pacing below target",
        detail: "One campaign is 18% behind planned delivery.",
        tone: "attention",
      },
      {
        title: "Creative winner",
        detail: "Variant B is outperforming control by 22%.",
        tone: "positive",
      },
      {
        title: "Audience refreshed",
        detail: "CRM segments were synchronized into campaign context.",
        tone: "neutral",
      },
    ],
    sampleNames: [
      "Customer Zero launch",
      "Enterprise ABM",
      "Continuity category",
      "Developer awareness",
    ],
    canvasPrompts: ["Objective", "Audience", "Creative hypothesis", "Launch checklist"],
  },
  "knowledge-management": {
    primaryObject: "knowledge item",
    primaryObjects: "knowledge items",
    kpis: [
      { label: "Trusted knowledge", value: "1,842", delta: "+38" },
      { label: "Decisions", value: "126", delta: "+7" },
      { label: "Open triage", value: "19", delta: "-4" },
      { label: "Freshness", value: "91%", delta: "+2%" },
    ],
    stages: ["Captured", "Triaged", "Governed", "Promoted"],
    quickActions: ["Capture knowledge", "Triage item", "Promote memory", "Ask Knowledge Twin"],
    signals: [
      {
        title: "Stale policy",
        detail: "One high-use policy has not been reviewed in 120 days.",
        tone: "attention",
      },
      {
        title: "Knowledge promoted",
        detail: "Five decisions were promoted from project memory.",
        tone: "positive",
      },
      {
        title: "Context linked",
        detail: "New entity relationships were added to the knowledge graph.",
        tone: "neutral",
      },
    ],
    sampleNames: [
      "Architecture decision",
      "Customer learning",
      "Launch commitment",
      "Operating fact",
    ],
    canvasPrompts: ["Source context", "Knowledge claim", "Evidence", "Promotion decision"],
  },
  revops: {
    primaryObject: "revenue operation",
    primaryObjects: "revenue operations",
    kpis: [
      { label: "Pipeline coverage", value: "3.4x", delta: "+0.2x" },
      { label: "Forecast accuracy", value: "91%", delta: "+4%" },
      { label: "Routing SLA", value: "96%", delta: "+1%" },
      { label: "Data issues", value: "8", delta: "-5" },
    ],
    stages: ["Detected", "Review", "Decision", "Applied"],
    quickActions: ["Review funnel", "Fix routing", "Audit data", "Ask RevOps Twin"],
    signals: [
      {
        title: "Funnel leakage",
        detail: "SQL-to-opportunity conversion fell in one segment.",
        tone: "attention",
      },
      {
        title: "Routing improved",
        detail: "Median lead assignment time fell below target.",
        tone: "positive",
      },
      {
        title: "Decision ready",
        detail: "Territory change proposal has complete impact context.",
        tone: "neutral",
      },
    ],
    sampleNames: ["Enterprise funnel", "India territory", "Inbound routing", "CRM hygiene"],
    canvasPrompts: ["Revenue context", "Constraint", "Options", "Operating decision"],
  },
  support: {
    primaryObject: "case",
    primaryObjects: "cases",
    kpis: [
      { label: "Open cases", value: "84", delta: "-9" },
      { label: "SLA met", value: "95.8%", delta: "+1.6%" },
      { label: "CSAT", value: "4.7/5", delta: "+0.2" },
      { label: "Escalations", value: "5", delta: "-2" },
    ],
    stages: ["New", "Investigating", "Waiting", "Resolved"],
    quickActions: ["Open queue", "Create case", "Escalate", "Ask Support Twin"],
    signals: [
      {
        title: "SLA risk",
        detail: "Three priority cases are approaching response threshold.",
        tone: "attention",
      },
      {
        title: "Resolution pattern",
        detail: "Twin identified a reusable fix across five cases.",
        tone: "positive",
      },
      {
        title: "Customer context",
        detail: "Account and renewal context is attached to escalations.",
        tone: "neutral",
      },
    ],
    sampleNames: [
      "OAuth callback failure",
      "Data sync delay",
      "Permission issue",
      "Billing mismatch",
    ],
    canvasPrompts: ["Case context", "Evidence", "Root cause", "Resolution plan"],
  },
  brandstore: {
    primaryObject: "brand asset",
    primaryObjects: "brand assets",
    kpis: [
      { label: "Approved assets", value: "426", delta: "+18" },
      { label: "Templates", value: "64", delta: "+4" },
      { label: "Open requests", value: "17", delta: "-3" },
      { label: "Compliance", value: "96%", delta: "+2%" },
    ],
    stages: ["Requested", "Creating", "Review", "Approved"],
    quickActions: ["Upload asset", "Create template", "Request review", "Ask Brand Twin"],
    signals: [
      {
        title: "Off-brand usage",
        detail: "Two campaign assets use deprecated typography.",
        tone: "attention",
      },
      {
        title: "Template adoption",
        detail: "New sales template usage increased this week.",
        tone: "positive",
      },
      {
        title: "Brand context",
        detail: "Latest messaging and visual guidance has been indexed.",
        tone: "neutral",
      },
    ],
    sampleNames: ["Continuity hero", "Sales deck", "Launch social kit", "Customer story template"],
    canvasPrompts: ["Brand objective", "Visual system", "Usage rules", "Approval notes"],
  },
  "book-of-records": {
    primaryObject: "record",
    primaryObjects: "records",
    kpis: [
      { label: "Records", value: "2,416", delta: "+41" },
      { label: "Decisions", value: "182", delta: "+9" },
      { label: "Commitments", value: "94", delta: "+5" },
      { label: "Unreconciled", value: "7", delta: "-2" },
    ],
    stages: ["Captured", "Linked", "Reconciled", "Governed"],
    quickActions: ["Add record", "Reconcile entity", "Review decision", "Ask Record Twin"],
    signals: [
      {
        title: "Conflicting fact",
        detail: "Two sources disagree on a canonical account attribute.",
        tone: "attention",
      },
      {
        title: "Decision linked",
        detail: "A project decision was connected to its resulting deployment.",
        tone: "positive",
      },
      {
        title: "Record evolved",
        detail: "Entity history gained a new governed version.",
        tone: "neutral",
      },
    ],
    sampleNames: [
      "Customer Zero decision",
      "Platform commitment",
      "Account fact",
      "Launch learning",
    ],
    canvasPrompts: [
      "Record context",
      "Source evidence",
      "Canonical interpretation",
      "Governance state",
    ],
  },
  ops: {
    primaryObject: "service operation",
    primaryObjects: "service operations",
    kpis: [
      { label: "Healthy services", value: "97%", delta: "+1%" },
      { label: "Incidents", value: "3", delta: "-2" },
      { label: "Deployments", value: "28", delta: "+6" },
      { label: "Automation", value: "74%", delta: "+4%" },
    ],
    stages: ["Detected", "Triaged", "Executing", "Stable"],
    quickActions: ["Open command center", "Run playbook", "Inspect service", "Ask Ops Twin"],
    signals: [
      {
        title: "Service degradation",
        detail: "One worker has elevated latency and retry volume.",
        tone: "attention",
      },
      {
        title: "Automation candidate",
        detail: "Recurring recovery action is ready for a governed workflow.",
        tone: "positive",
      },
      {
        title: "Dependency context",
        detail: "Service and connector topology refreshed.",
        tone: "neutral",
      },
    ],
    sampleNames: [
      "Gateway latency",
      "Connector retry storm",
      "Pipeline backlog",
      "Memory service deploy",
    ],
    canvasPrompts: ["Operational context", "Dependencies", "Runbook", "Recovery decision"],
  },
};

export function getProjectionShellProfile(id: ProjectionId): ProjectionShellProfile {
  return (
    PROJECTION_SHELL_PROFILES[id] ?? {
      primaryObject: "work item",
      primaryObjects: "work items",
      kpis: [
        { label: "Active", value: "24", delta: "+3" },
        { label: "Completed", value: "82%", delta: "+4%" },
        { label: "Attention", value: "5", delta: "-1" },
        { label: "Freshness", value: "94%", delta: "+2%" },
      ],
      ...shared,
    }
  );
}
