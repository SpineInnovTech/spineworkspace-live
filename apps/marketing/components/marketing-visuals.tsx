import {
  AppWindow,
  ArrowRight,
  Bot,
  Database,
  Network,
  ShieldCheck,
  Users,
  Workflow,
} from "lucide-react";

type VisualConfig = {
  eyebrow: string;
  sources: string[];
  core: string;
  outputs: string[];
  policy: string;
  description: string;
};

const VISUALS: Record<string, VisualConfig> = {
  home: {
    eyebrow: "Shared business context",
    sources: ["CRM", "Support", "Documents", "Work"],
    core: "Spine Fabric",
    outputs: ["Workbench", "Twin", "Actions"],
    policy: "Identity · scope · human control",
    description:
      "Authorized business sources flow into Spine Fabric, then into Workbench, Twin, and governed actions.",
  },
  fabric: {
    eyebrow: "Context and continuity",
    sources: ["Entities", "Signals", "Decisions"],
    core: "Spine Fabric",
    outputs: ["Context", "Evidence", "Continuity"],
    policy: "Source lineage stays visible",
    description:
      "Entities, signals, and decisions become linked context, evidence, and continuity through Spine Fabric.",
  },
  twin: {
    eyebrow: "Evidence before cognition",
    sources: ["Current work", "Evidence", "History"],
    core: "Spine Twin",
    outputs: ["Explain", "Prepare", "Propose"],
    policy: "The human decides",
    description:
      "Current work, evidence, and history help Spine Twin explain, prepare, and propose while the human decides.",
  },
  runtime: {
    eyebrow: "Governed execution",
    sources: ["Intent", "Scope", "Evidence"],
    core: "Governance",
    outputs: ["Plan", "Dispatch", "Observe"],
    policy: "Approval binds the action",
    description:
      "Intent, scope, and evidence pass through governance before planning, dispatch, and observation.",
  },
  network: {
    eyebrow: "Host connection",
    sources: ["AI host", "Tools", "MCP"],
    core: "Spine Network",
    outputs: ["Context", "Capabilities", "Results"],
    policy: "Bound, scoped access",
    description:
      "Compatible AI hosts reach governed context and capabilities through the scoped Spine Network.",
  },
  platform: {
    eyebrow: "Operating control plane",
    sources: ["Tenant", "Workspace", "Role"],
    core: "Spine Platform",
    outputs: ["Connections", "Policy", "Status"],
    policy: "Operator authority required",
    description:
      "Tenant, workspace, and role context govern connections, policy, and operating status in Spine Platform.",
  },
  workbench: {
    eyebrow: "Role-aware projection",
    sources: ["Signals", "Work", "Evidence"],
    core: "Workbench",
    outputs: ["My Work", "Approvals", "Next step"],
    policy: "Only permitted context",
    description:
      "Signals, work, and evidence become a role-aware Workbench view with approvals and next steps.",
  },
  default: {
    eyebrow: "Connected work",
    sources: ["People", "Tools", "Work"],
    core: "Business context",
    outputs: ["Role view", "Next work", "Continuity"],
    policy: "Identity · scope · policy",
    description:
      "People, tools, and work become role-aware context, next work, and continuity within policy.",
  },
};

function visualKey(slug: string): keyof typeof VISUALS {
  const value = slug.toLowerCase();

  if (value.includes("workbench") || value.includes("canvas")) return "workbench";
  if (value.includes("fabric") || value.includes("memory") || value.includes("record")) return "fabric";
  if (value.includes("twin") || value.includes("agent")) return "twin";
  if (value.includes("runtime") || value.includes("approval") || value.includes("security")) return "runtime";
  if (value.includes("mcp") || value.includes("host") || value.includes("connect") || value.includes("integration")) {
    return "network";
  }
  if (value.includes("platform") || value.includes("access") || value.includes("activation")) return "platform";
  if (value === "home" || value === "product") return "home";
  return "default";
}

export function PageHeroVisual({ slug }: { slug: string }) {
  const config = VISUALS[visualKey(slug)] ?? VISUALS.default;

  return (
    <div className="ws-flow-board" role="img" aria-label={config.description}>
      <div className="ws-flow-board-top" aria-hidden="true">
        <span>{config.eyebrow}</span>
        <span className="ws-flow-state">
          <span className="ws-flow-state-dot" /> Governed
        </span>
      </div>
      <div className="ws-flow-board-body" aria-hidden="true">
        <div className="ws-flow-stack ws-flow-sources">
          <span className="ws-flow-label">Authorized inputs</span>
          {config.sources.map((source) => (
            <span className="ws-flow-chip" key={source}>
              {source}
            </span>
          ))}
        </div>
        <div className="ws-flow-connector">
          <span className="ws-flow-pulse" />
          <ArrowRight size={18} />
        </div>
        <div className="ws-flow-core">
          <Database size={24} />
          <strong>{config.core}</strong>
          <span>linked meaning</span>
        </div>
        <div className="ws-flow-connector">
          <span className="ws-flow-pulse ws-flow-pulse-late" />
          <ArrowRight size={18} />
        </div>
        <div className="ws-flow-stack ws-flow-outputs">
          <span className="ws-flow-label">Permitted outputs</span>
          {config.outputs.map((output) => (
            <span className="ws-flow-chip" key={output}>
              {output}
            </span>
          ))}
        </div>
      </div>
      <div className="ws-flow-policy" aria-hidden="true">
        <ShieldCheck size={16} />
        <span>{config.policy}</span>
      </div>
    </div>
  );
}

export function FeatureGlyph({ label }: { label: string }) {
  const value = label.toLowerCase();
  const Icon = value.includes("twin") || value.includes("ai") || value.includes("agent")
    ? Bot
    : value.includes("work") || value.includes("view") || value.includes("canvas")
      ? AppWindow
      : value.includes("fabric") || value.includes("context") || value.includes("memory") || value.includes("record")
        ? Database
        : value.includes("network") || value.includes("mcp") || value.includes("connect") || value.includes("integration")
          ? Network
          : value.includes("approval") || value.includes("govern") || value.includes("security") || value.includes("policy")
            ? ShieldCheck
            : value.includes("people") || value.includes("team") || value.includes("role") || value.includes("identity")
              ? Users
              : Workflow;

  return (
    <span className="ws-feature-glyph" aria-hidden="true">
      <Icon size={19} strokeWidth={1.8} />
    </span>
  );
}
