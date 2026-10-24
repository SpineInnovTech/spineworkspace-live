import {
  AppWindow,
  Bot,
  Check,
  Database,
  FileCheck2,
  Network,
  ShieldCheck,
  Users,
  Workflow,
} from "lucide-react";

import { BorderBeam } from "@/components/ui/border-beam";

type VisualConfig = {
  eyebrow: string;
  inputs: string[];
  core: string;
  outputs: string[];
  policy: string;
  description: string;
  icon: typeof Database;
};

const VISUALS: Record<string, VisualConfig> = {
  home: {
    eyebrow: "Shared business context",
    inputs: ["CRM", "Support", "Finance", "Documents"],
    core: "SpineWorkspace",
    outputs: ["Role-aware view", "Twin preparation", "Human review"],
    policy: "Identity · scope · human authority",
    description:
      "Authorized records become shared business context for role-aware work, Twin preparation, and human review.",
    icon: AppWindow,
  },
  fabric: {
    eyebrow: "Context with evidence",
    inputs: ["Records", "Goals", "Decisions", "Outcomes"],
    core: "Fabric",
    outputs: ["Relationships", "Evidence", "Continuity"],
    policy: "Source lineage remains visible",
    description:
      "Fabric relates authorized records, goals, decisions, and outcomes while preserving evidence and source lineage.",
    icon: Database,
  },
  twin: {
    eyebrow: "Preparation in context",
    inputs: ["Current work", "Evidence", "History", "Open questions"],
    core: "Twin",
    outputs: ["Investigate", "Summarize", "Propose"],
    policy: "The responsible person decides",
    description:
      "The Twin investigates permitted work, evidence, history, and open questions to prepare a reviewable next step.",
    icon: Bot,
  },
  runtime: {
    eyebrow: "Governed follow-through",
    inputs: ["Intent", "Target", "Scope", "Rationale"],
    core: "Runtime",
    outputs: ["Allowed", "Approval required", "Blocked"],
    policy: "Outcome remains distinct from request",
    description:
      "Runtime evaluates a defined request against authority and policy, then keeps its observable outcome connected.",
    icon: ShieldCheck,
  },
  network: {
    eyebrow: "Compatible environments",
    inputs: ["AI host", "Developer tools", "MCP", "Connected systems"],
    core: "Spine Network",
    outputs: ["Permitted context", "Capabilities", "Checkpoint"],
    policy: "Both environments retain controls",
    description:
      "Spine Network carries permitted context, capabilities, and checkpoints across compatible environments.",
    icon: Network,
  },
  platform: {
    eyebrow: "Workspace foundation",
    inputs: ["Identity", "Workspace", "Role", "Policy"],
    core: "Platform",
    outputs: ["Fabric", "Workbench", "Twin · Runtime"],
    policy: "Consistent context · appropriate access",
    description:
      "Identity, workspace, role, and policy shape the platform context available to Fabric, Workbench, Twin, and Runtime.",
    icon: Workflow,
  },
  workbench: {
    eyebrow: "The main working place",
    inputs: ["Accounts", "Commitments", "Evidence", "Decisions"],
    core: "Workbench",
    outputs: ["My work", "Canvas", "Approvals"],
    policy: "Views follow role and permission",
    description:
      "The Workbench presents accounts, commitments, evidence, and decisions through role-aware work surfaces.",
    icon: AppWindow,
  },
  default: {
    eyebrow: "Governed business story",
    inputs: ["People", "Records", "Evidence", "Work"],
    core: "Shared context",
    outputs: ["Understand", "Prepare", "Continue"],
    policy: "Authority stays with people",
    description:
      "People, records, evidence, and work become shared context for understanding, preparation, and continuity.",
    icon: Users,
  },
};

function visualKey(slug: string): keyof typeof VISUALS {
  const value = slug.toLowerCase();

  if (value.includes("workbench") || value.includes("canvas")) return "workbench";
  if (value.includes("fabric") || value.includes("memory") || value.includes("record")) return "fabric";
  if (value.includes("twin") || value.includes("agent")) return "twin";
  if (value.includes("runtime") || value.includes("approval") || value.includes("security")) return "runtime";
  if (
    value.includes("mcp") ||
    value.includes("host") ||
    value.includes("connect") ||
    value.includes("integration") ||
    value.includes("network")
  ) {
    return "network";
  }
  if (value.includes("platform") || value.includes("access") || value.includes("activation")) {
    return "platform";
  }
  if (value === "home" || value === "product") return "home";
  return "default";
}

export function PageHeroVisual({ slug }: { slug: string }) {
  const config = VISUALS[visualKey(slug)] ?? VISUALS.default;
  const CoreIcon = config.icon;

  return (
    <div className="ws-system-visual" role="img" aria-label={config.description}>
      <BorderBeam size={260} duration={16} borderWidth={1.2} />
      <div className="ws-system-visual-top" aria-hidden="true">
        <span>{config.eyebrow}</span>
        <span className="ws-system-scope">
          <ShieldCheck size={13} /> Role-scoped
        </span>
      </div>

      <div className="ws-system-canvas" aria-hidden="true">
        <div className="ws-system-column ws-system-inputs">
          <span className="ws-system-label">Authorized context</span>
          {config.inputs.map((item, index) => (
            <span className="ws-system-chip" key={item}>
              <i>{String(index + 1).padStart(2, "0")}</i>
              {item}
            </span>
          ))}
        </div>

        <div className="ws-system-beam" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>

        <div className="ws-system-core">
          <span className="ws-system-core-icon">
            <CoreIcon size={24} />
          </span>
          <small>Governed workspace</small>
          <strong>{config.core}</strong>
          <div className="ws-system-core-tags">
            <span>Evidence</span>
            <span>Authority</span>
          </div>
        </div>

        <div className="ws-system-beam ws-system-beam-out" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>

        <div className="ws-system-column ws-system-outputs">
          <span className="ws-system-label">Permitted next step</span>
          {config.outputs.map((item) => (
            <span className="ws-system-chip" key={item}>
              <Check size={13} />
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="ws-system-visual-footer" aria-hidden="true">
        <span>
          <ShieldCheck size={15} /> {config.policy}
        </span>
        <span>
          <FileCheck2 size={15} /> Evidence stays attached
        </span>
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
      : value.includes("fabric") ||
          value.includes("context") ||
          value.includes("memory") ||
          value.includes("record")
        ? Database
        : value.includes("network") ||
            value.includes("mcp") ||
            value.includes("connect") ||
            value.includes("integration")
          ? Network
          : value.includes("approval") ||
              value.includes("govern") ||
              value.includes("security") ||
              value.includes("policy")
            ? ShieldCheck
            : value.includes("people") ||
                value.includes("team") ||
                value.includes("role") ||
                value.includes("identity")
              ? Users
              : Workflow;

  return (
    <span className="ws-feature-glyph" aria-hidden="true">
      <Icon size={19} strokeWidth={1.8} />
    </span>
  );
}
